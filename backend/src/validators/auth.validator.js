import Joi from "joi";

// ==============================
// REGISTER VALIDATOR
// ==============================
export const registerSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(50)
    .required()
    .messages({
      "string.min": "Name must contain at least 2 characters",
      "string.max": "Name must not exceed 50 characters",
      "string.empty": "Name is required",
    }),

  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required()
    .messages({
      "string.email": "Please enter a valid email address",
      "string.empty": "Email is required",
    }),

  password: Joi.string()
    .min(6)
    .max(128)
    .required()
    .messages({
      "string.min": "Password must be at least 6 characters",
      "string.max": "Password is too long",
      "string.empty": "Password is required",
    }),
});

// ==============================
// LOGIN VALIDATOR
// ==============================
export const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required()
    .messages({
      "string.email": "Please enter a valid email address",
      "string.empty": "Email is required",
    }),

  password: Joi.string()
    .min(6)
    .max(128)
    .required()
    .messages({
      "string.min": "Password must be at least 6 characters",
      "string.max": "Password is too long",
      "string.empty": "Password is required",
    }),
});

// ==============================
// FORGOT PASSWORD VALIDATOR
// ==============================
export const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required()
    .messages({
      "string.email": "Please enter a valid email address",
      "string.empty": "Email is required",
    }),
});

// ==============================
// RESET PASSWORD VALIDATOR
// ==============================
export const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      "string.empty": "Reset token is required",
    }),

  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).+$/)
    .required()
    .messages({
      "string.min": "Password must be at least 8 characters",
      "string.max": "Password cannot exceed 128 characters",
      "string.empty": "Password is required",
      "string.pattern.base": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    }),
});

// ==============================
// EMAIL VERIFICATION VALIDATOR
// ==============================
export const verifyEmailSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      "string.empty": "Verification token is required",
    }),
});

// ==============================
// RESEND VERIFICATION VALIDATOR
// ==============================
export const resendVerificationSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required()
    .messages({
      "string.email": "Please enter a valid email address",
      "string.empty": "Email is required",
    }),
});

// ==============================
// CHANGE PASSWORD VALIDATOR
// ==============================
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      "string.empty": "Current password is required",
    }),

  newPassword: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).+$/)
    .required()
    .messages({
      "string.min": "New password must be at least 8 characters",
      "string.max": "New password cannot exceed 128 characters",
      "string.empty": "New password is required",
      "string.pattern.base": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref("newPassword"))
    .required()
    .messages({
      "any.only": "Passwords do not match",
      "string.empty": "Confirm password is required",
    }),
});