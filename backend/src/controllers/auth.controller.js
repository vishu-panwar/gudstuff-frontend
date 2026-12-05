import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { generateResetToken } from "../utils/passwordReset.js";
import { sendEmail } from "../services/email.service.js";
import crypto from "crypto";
import { generateEmailVerificationToken } from "../utils/emailVerification.js";
import cookieOptions from "../utils/cookieOptions.js";

// ==============================
// REGISTER USER
// ==============================
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // If user exists but not verified/active, allow re-registration with new OTP
      if (!existingUser.isActive || !existingUser.isEmailVerified) {
        // Generate new OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        // Update existing user with new OTP and details
        existingUser.name = name;
        existingUser.password = password; // This will be hashed by pre-save hook
        existingUser.emailVerificationOTP = otp;
        existingUser.emailVerificationOTPExpires = otpExpires;
        
        await existingUser.save();

        // Sanitize name
        const sanitizedName = existingUser.name.replace(/[<>'"&]/g, (char) => {
          const entities = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
            '&': '&amp;'
          };
          return entities[char] || char;
        });

        // Send OTP email
        try {
          await sendEmail({
            to: existingUser.email,
            subject: "Verify Your Email - New OTP | GUD STUFF",
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #faf7f2; border-radius: 12px; color: #333;">
                
                <h1 style="color: #6b3e26; text-align: center;">GUD STUFF</h1>

                <h2 style="text-align: center;">Complete Your Registration</h2>

                <p>Hello ${sanitizedName},</p>

                <p>
                  We noticed you tried to register again. Here's your new OTP:
                </p>

                <div style="text-align: center; margin: 30px 0;">
                  <div style="display: inline-block; background: #fff; padding: 20px 40px; border-radius: 8px; border: 2px dashed #6b3e26;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #6b3e26;">${otp}</span>
                  </div>
                </div>

                <p style="text-align: center; color: #666; font-size: 14px;">
                  OTP expires in <strong>10 minutes</strong>
                </p>

                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

                <p style="text-align: center; font-size: 13px; color: #777;">
                  © ${new Date().getFullYear()} GUD STUFF — पुरानी मिठास। नयी सोच।
                </p>

              </div>
            `,
          });
        } catch (emailError) {
          throw new ApiError(
            500,
            "Could not send verification email. Please try again."
          );
        }

        const safeUser = {
          id: existingUser._id,
          name: sanitizedName,
          email: existingUser.email,
          isEmailVerified: existingUser.isEmailVerified,
        };

        return res.status(200).json(
          new ApiResponse(
            200,
            safeUser,
            "Account already exists but not verified. New OTP sent to your email."
          )
        );
      } else {
        // User is already verified and active
        throw new ApiError(409, "User with this email already exists and is active. Please login.");
      }
    }

    // Generate Email Verification Token
    const { verificationToken, hashedToken } =
      generateEmailVerificationToken();

    const verificationExpires = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create User with isActive: false (will be activated after OTP verification)
    const user = await User.create({
      name,
      email,
      password,
      isEmailVerified: false,
      isActive: false, // User is inactive until OTP verification
      emailVerificationToken: hashedToken,
      emailVerificationExpires: verificationExpires,
      emailVerificationOTP: otp,
      emailVerificationOTPExpires: otpExpires,
    });

    // Debug: verify stored fields (temporary)
    const verificationData = await User.findById(user._id).select(
      "+emailVerificationToken +emailVerificationExpires"
    );

    console.log("Verification token stored:", !!verificationData?.emailVerificationToken);
    console.log("Verification expiry stored:", verificationData?.emailVerificationExpires);

    // Generate Verification Link
    const verificationLink = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    // Send Verification Email (XSS-safe HTML)
    // Sanitize name for XSS protection in emails and response
    const sanitizedName = user.name.replace(/[<>'"&]/g, (char) => {
      const entities = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '&': '&amp;'
      };
      return entities[char] || char;
    });
    
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify Your Email | GUD STUFF",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #faf7f2; border-radius: 12px; color: #333;">
            
            <h1 style="color: #6b3e26; text-align: center;">GUD STUFF</h1>

            <h2 style="text-align: center;">Welcome to GUD STUFF!</h2>

            <p>Hello ${sanitizedName},</p>

            <p>
              Thank you for joining <strong>GUD STUFF</strong>.
              We're excited to have you with us.
            </p>

            <p>
              You can verify your email in two ways:
            </p>

            <h3 style="color: #6b3e26;">Option 1: Use OTP (Recommended)</h3>
            <p>Enter this 6-digit OTP on the verification page:</p>

            <div style="text-align: center; margin: 20px 0;">
              <div style="display: inline-block; background: #fff; padding: 20px 40px; border-radius: 8px; border: 2px dashed #6b3e26;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #6b3e26;">${otp}</span>
              </div>
            </div>
            <p style="text-align: center; color: #666; font-size: 14px;">OTP expires in <strong>10 minutes</strong></p>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

            <h3 style="color: #6b3e26;">Option 2: Click the link</h3>
            <p>Or click the button below to verify your account:</p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationLink}"
                style="background: #6b3e26; color: #fff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                VERIFY MY EMAIL
              </a>
            </div>

            <p style="text-align: center; color: #666; font-size: 14px;">
              This link expires in <strong>24 hours</strong>.
            </p>

            <p>
              If you did not create an account, you can ignore this email.
            </p>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

            <p style="text-align: center; font-size: 13px; color: #777;">
              © ${new Date().getFullYear()} GUD STUFF — पुरानी मिठास। नयी सोच।
            </p>

          </div>
        `,
      });
    } catch (emailError) {
      // Remove user if verification email could not be sent
      await User.findByIdAndDelete(user._id);

      throw new ApiError(
        500,
        "Account registration failed because verification email could not be sent. Please try again."
      );
    }

    // Safe User Response (use already sanitized name)
    const safeUser = {
      id: user._id,
      name: sanitizedName,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };

    return res.status(201).json(
      new ApiResponse(
        201,
        safeUser,
        "Account created successfully. Please verify your email with OTP to activate your account."
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// LOGIN USER
// ==============================
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // Check if credentials exist
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    // SECURITY: Validate email is a string to prevent NoSQL injection
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new ApiError(400, "Invalid credentials format");
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select("+password");

    // SECURITY: Always perform bcrypt comparison to prevent timing attacks
    // Use a dummy hash if user doesn't exist
    const dummyHash = '$2a$12$' + 'X'.repeat(53); // Valid bcrypt format
    const compareHash = user?.password || dummyHash;
    const isPasswordValid = await bcrypt.compare(password, compareHash);

    if (!user || !isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    // Check account status
    if (!user.isActive) {
      throw new ApiError(403, "Your account is not activated. Please verify your email with OTP first.");
    }

    // Check email verification
    if (!user.isEmailVerified) {
      throw new ApiError(
        403,
        "Please verify your email with OTP before logging in."
      )
    }

    // Generate JWT with explicit session ID
    const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
    
    // Create unique session identifier
    const sessionId = crypto.randomBytes(16).toString('hex');

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        sessionId, // Track individual sessions
      },
      process.env.JWT_SECRET,
      {
        expiresIn,
        algorithm: "HS256",
      }
    );
    
    // SECURITY: Track active session in database
    await User.findByIdAndUpdate(user._id, {
      $push: {
        activeSessions: {
          sessionId,
          createdAt: new Date(),
          lastActivity: new Date(),
          userAgent: req.headers['user-agent'] || 'Unknown',
          ipAddress: req.ip || req.connection.remoteAddress || 'Unknown',
        }
      }
    });
    
    // SECURITY: Limit number of active sessions (prevent session hijacking)
    const updatedUser = await User.findById(user._id).select('+activeSessions');
    if (updatedUser.activeSessions && updatedUser.activeSessions.length > 5) {
      // Keep only the 5 most recent sessions
      updatedUser.activeSessions = updatedUser.activeSessions
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 5);
      await updatedUser.save();
    }

    // Fetch safe user data
    const loggedInUser = await User.findById(user._id).select(
      "-password -__v"
    );

    // Set cookie and send response
    return res
      .status(200)
      .cookie("token", token, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json(
        new ApiResponse(
          200,
          {
            user: loggedInUser,
          },
          "Login successful"
        )
      );

  } catch (error) {
    next(error);
  }
};

// ==============================
// LOGOUT USER
// ==============================
export const logoutUser = async (req, res, next) => {
  try {
    return res
      .status(200)
      .clearCookie("token", cookieOptions)
      .json(
        new ApiResponse(
          200,
          null,
          "Logout successful"
        )
      );
  } catch (error) {
    next(error);
  }
};

// ==============================
// FORGOT PASSWORD
// ==============================
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    // Security: Don't reveal whether an account exists
    if (!user) {
      return res.status(200).json(
        new ApiResponse(
          200,
          null,
          "If an account exists, a reset link will be sent."
        )
      );
    }

    const { resetToken, hashedToken } = generateResetToken();

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #eee;border-radius:12px;">
        <h2 style="color:#8B4513;">GUD STUFF</h2>
        <h3>Password Reset Request</h3>
        <p>We received a request to reset your password.</p>
        <p>Click the button below to reset your password:</p>

        <a href="${resetURL}"
           style="display:inline-block;padding:12px 24px;background:#8B4513;color:white;text-decoration:none;border-radius:6px;">
          Reset Password
        </a>

        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, you can safely ignore this email.</p>

        <hr />
        <p style="color:#777;font-size:12px;">GUD STUFF — पुरानी मिठास। नयी सोच।</p>
      </div>
    `;

    await sendEmail({
      to: user.email,
      subject: "Reset Your GUD STUFF Password",
      html,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "If an account exists, a reset link will be sent."
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// RESET PASSWORD
// ==============================
export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    // 1. Hash incoming token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 2. Find user with valid token
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
      throw new ApiError(400, "Invalid or expired password reset token");
    }

    // 3. Set new password
    user.password = password;

    // 4. Update password change timestamp
    user.passwordChangedAt = new Date(Date.now() - 1000);

    // 5. SECURITY: Clear all active sessions on password reset
    user.activeSessions = [];

    // 6. Remove reset token
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    // 7. Save changes
    await user.save();

    // 7. Send response
    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Password reset successfully. All devices have been logged out. Please login with your new password."
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// VERIFY EMAIL
// ==============================
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;

    // Hash incoming token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user using hashed token
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
    }).select("+emailVerificationToken +emailVerificationExpires");

    if (!user) {
      throw new ApiError(400, "Invalid verification token");
    }

    // Check if token is expired
    if (user.emailVerificationExpires && user.emailVerificationExpires < new Date()) {
      throw new ApiError(400, "Verification token has expired. Please request a new one.");
    }

    // Verify user and activate account
    user.isEmailVerified = true;
    user.isActive = true; // Activate user after email verification
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Email verified successfully! Your account is now active."
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// RESEND EMAIL VERIFICATION
// ==============================
export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });

    // Generic response to prevent account enumeration
    const genericResponse = new ApiResponse(
      200,
      null,
      "If an unverified account exists, a verification email will be sent."
    );

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Check whether email is already verified
    if (user.isEmailVerified) {
      return res.status(200).json(genericResponse);
    }

    // Generate new verification token
    const { verificationToken, hashedToken } =
      generateEmailVerificationToken();

    // Set new token and expiry
    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    // Generate verification link
    const verificationLink = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    // SECURITY: Sanitize name for XSS protection in emails
    const sanitizedName = user.name.replace(/[<>'"&]/g, (char) => {
      const entities = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '&': '&amp;'
      };
      return entities[char] || char;
    });

    // Send verification email
    await sendEmail({
      to: user.email,
      subject: "Verify Your Email | GUD STUFF",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #faf7f2; border-radius: 12px; color: #333;">
          
          <h1 style="color: #6b3e26; text-align: center;">GUD STUFF</h1>

          <h2 style="text-align: center;">Verify Your Email</h2>

          <p>Hello ${sanitizedName},</p>

          <p>
            We received a request to verify your email address.
          </p>

          <p>
            Click the button below to verify your account.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}"
              style="background: #6b3e26; color: #fff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              VERIFY MY EMAIL
            </a>
          </div>

          <p>
            This link expires in <strong>24 hours</strong>.
          </p>

          <p>
            If you did not request this email, you can ignore it.
          </p>

          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

          <p style="text-align: center; font-size: 13px; color: #777;">
            © ${new Date().getFullYear()} GUD STUFF — पुरानी मिठास। नयी सोच।
          </p>

        </div>
      `,
    });

    return res.status(200).json(genericResponse);

  } catch (error) {
    next(error);
  }
};

// ==============================
// CHANGE PASSWORD
// ==============================
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. Fetch authenticated user with password
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    // 2. Verify current password
    const isPasswordCorrect = await user.comparePassword(currentPassword);

    if (!isPasswordCorrect) {
      throw new ApiError(400, "Current password is incorrect");
    }

    // 3. Prevent using the same password
    const isSamePassword = await user.comparePassword(newPassword);

    if (isSamePassword) {
      throw new ApiError(
        400,
        "New password must be different from current password"
      );
    }

    // 4. Update password
    user.password = newPassword;

    // 5. Update password-change timestamp
    user.passwordChangedAt = new Date(Date.now() - 1000);
    
    // 6. SECURITY: Clear all sessions except current one
    if (req.sessionId && user.activeSessions) {
      user.activeSessions = user.activeSessions.filter(
        s => s.sessionId === req.sessionId
      );
    } else {
      // If no session tracking, clear all
      user.activeSessions = [];
    }

    // 7. Save user
    await user.save();

    // 8. Send response (keep current session active)
    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Password changed successfully. All other devices have been logged out."
      )
    );
  } catch (error) {
    next(error);
  }
};


// ==============================
// VERIFY EMAIL WITH OTP
// ==============================
export const verifyEmailWithOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new ApiError(400, "Email and OTP are required");
    }

    // Find user
    const user = await User.findOne({ email }).select(
      "+emailVerificationOTP +emailVerificationOTPExpires"
    );

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (!user.emailVerificationOTP) {
      throw new ApiError(400, "No OTP found. Please request a new one.");
    }

    // Check if OTP is expired (10 minutes)
    if (user.emailVerificationOTPExpires && user.emailVerificationOTPExpires < new Date()) {
      throw new ApiError(400, "OTP has expired. Please request a new one.");
    }

    // Verify OTP
    if (user.emailVerificationOTP !== otp) {
      throw new ApiError(400, "Invalid OTP");
    }

    // Mark user as verified and active
    user.isEmailVerified = true;
    user.isActive = true; // Activate user after OTP verification
    user.emailVerificationOTP = undefined;
    user.emailVerificationOTPExpires = undefined;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Email verified successfully! Your account is now active. You can now login."
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// RESEND OTP
// ==============================
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ApiError(400, "Email is required");
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      // Generic response to prevent account enumeration
      return res.status(200).json(
        new ApiResponse(
          200,
          null,
          "If an account exists, a new OTP will be sent."
        )
      );
    }

    // Check if already verified
    if (user.isEmailVerified) {
      return res.status(200).json(
        new ApiResponse(
          200,
          null,
          "Email is already verified. You can login."
        )
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set OTP and expiry (10 minutes)
    user.emailVerificationOTP = otp;
    user.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save({ validateBeforeSave: false });

    // Sanitize name for XSS protection
    const sanitizedName = user.name.replace(/[<>'"&]/g, (char) => {
      const entities = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '&': '&amp;'
      };
      return entities[char] || char;
    });

    // Send OTP email
    await sendEmail({
      to: user.email,
      subject: "Verify Your Email - OTP | GUD STUFF",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #faf7f2; border-radius: 12px; color: #333;">
          
          <h1 style="color: #6b3e26; text-align: center;">GUD STUFF</h1>

          <h2 style="text-align: center;">Email Verification</h2>

          <p>Hello ${sanitizedName},</p>

          <p>
            Your OTP for email verification is:
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; background: #fff; padding: 20px 40px; border-radius: 8px; border: 2px dashed #6b3e26;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #6b3e26;">${otp}</span>
            </div>
          </div>

          <p>
            This OTP will expire in <strong>10 minutes</strong>.
          </p>

          <p>
            If you did not request this email, you can ignore it.
          </p>

          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

          <p style="text-align: center; font-size: 13px; color: #777;">
            © ${new Date().getFullYear()} GUD STUFF — पुरानी मिठास। नयी सोच।
          </p>

        </div>
      `,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "If an account exists, a new OTP will be sent."
      )
    );
  } catch (error) {
    next(error);
  }
};
