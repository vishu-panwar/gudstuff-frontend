import nodemailer from "nodemailer";

// SECURITY: Never log credentials or connection details
// Use proper monitoring/alerting systems instead

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,

  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  
  // SECURITY: Connection pooling and timeout settings
  pool: true,
  maxConnections: 5,
  maxMessages: 100,
  rateDelta: 1000,
  rateLimit: 5,
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 60000,
});

// Reusable email sending function
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"GUD STUFF" <${process.env.SMTP_EMAIL}>`,
      to,
      subject,
      html,
    });

    // SECURITY: Only log message ID, not content or recipients
    console.log("Email queued successfully:", info.messageId);

    return info;
  } catch (error) {
    // SECURITY: Don't expose SMTP details in error messages
    console.error("Email sending failed:", error.code || "UNKNOWN_ERROR");
    throw new Error("Failed to send email. Please try again later.");
  }
};

// Verify SMTP connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP Verification Failed. Email functionality disabled.");
    // SECURITY: Don't log the actual error details
  } else {
    console.log("SMTP Server is ready to send emails!");
  }
});