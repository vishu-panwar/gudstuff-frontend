import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // ==============================
    // BASIC USER INFORMATION
    // ==============================
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // ==============================
    // PASSWORD
    // ==============================
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      minlength: [6, 'Password must be at least 6 characters'],
      maxlength: 128,
      select: false,
    },

    // ==============================
    // GOOGLE AUTHENTICATION
    // ==============================
    googleId: {
      type: String,
      sparse: true,
    },

    // ==============================
    // USER ROLE
    // ==============================
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    // ==============================
    // EMAIL VERIFICATION
    // ==============================
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationToken: {
      type: String,
      select: false,
    },

    emailVerificationExpires: {
      type: Date,
      select: false,
    },

    // OTP for email verification
    emailVerificationOTP: {
      type: String,
      select: false,
    },

    emailVerificationOTPExpires: {
      type: Date,
      select: false,
    },

    // ==============================
    // ACCOUNT STATUS
    // ==============================
    isActive: {
      type: Boolean,
      default: true,
    },

    // ==============================
    // PASSWORD CHANGE TRACKING
    // ==============================
    passwordChangedAt: {
      type: Date,
      select: false,
    },

    // ==============================
    // PASSWORD RESET
    // ==============================
    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },

    // ==============================
    // SESSION MANAGEMENT
    // ==============================
    activeSessions: {
      type: [{
        sessionId: String,
        createdAt: Date,
        lastActivity: Date,
        userAgent: String,
        ipAddress: String,
      }],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// ==============================
// PASSWORD HASHING
// ==============================
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// ==============================
// PASSWORD COMPARISON
// ==============================
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ==============================
// USER MODEL
// ==============================
const User = mongoose.model("User", userSchema);

export default User;