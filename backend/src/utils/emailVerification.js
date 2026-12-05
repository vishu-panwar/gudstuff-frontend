import crypto from "crypto";

// ==============================
// GENERATE EMAIL VERIFICATION TOKEN
// ==============================
export const generateEmailVerificationToken = () => {
  const verificationToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  return {
    verificationToken,
    hashedToken,
  };
};