import crypto from "crypto";

// Generate a secure password reset token
export const generateResetToken = () => {
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Hash token before storing in database
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  return {
    resetToken,
    hashedToken,
  };
};