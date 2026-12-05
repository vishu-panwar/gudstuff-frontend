import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import { resendVerificationLimiter } from "../middleware/rateLimit.middleware.js";
import { loginLimiter } from "../middleware/loginRateLimit.middleware.js";
import { forgotPasswordLimiter } from "../middleware/forgotPasswordRateLimit.middleware.js";
import { resetPasswordLimiter } from "../middleware/resetPasswordRateLimit.middleware.js";
import { verifyEmailLimiter } from "../middleware/verifyEmailRateLimit.middleware.js";

import {
  registerUser,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
  changePassword,
  verifyEmailWithOTP,
  resendOTP,
} from "../controllers/auth.controller.js";

import validate from "../middleware/validate.middleware.js";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";

// SECURITY: Register rate limiter to prevent mass account creation
import { rateLimit } from "express-rate-limit";

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 5, // Maximum 5 registrations per IP per hour
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many accounts created. Please try again after 1 hour.",
  },
});

const router = express.Router();

// ==============================
// AUTH ROUTES
// ==============================

// Register
router.post(
  "/register",
  registerLimiter, // SECURITY: Prevent mass registration
  validate(registerSchema),
  registerUser
);

// Login
router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  loginUser
);

// Logout
router.post(
  "/logout",
  verifyJWT,
  logoutUser
);

// Forgot Password
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPassword
);

// Reset Password
router.post(
  "/reset-password",
  resetPasswordLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

// Verify Email
router.post(
  "/verify-email",
  verifyEmailLimiter,
  validate(verifyEmailSchema),
  verifyEmail
);

// Resend Verification Email
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  validate(resendVerificationSchema),
  resendVerificationEmail
);

// Change Password
router.post(
  "/change-password",
  verifyJWT,
  validate(changePasswordSchema),
  changePassword
);

// Verify Email with OTP
router.post(
  "/verify-email-otp",
  verifyEmailLimiter,
  verifyEmailWithOTP
);

// Resend OTP
router.post(
  "/resend-otp",
  resendVerificationLimiter,
  resendOTP
);

export default router;