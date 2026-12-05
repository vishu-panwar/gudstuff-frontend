// SECURITY: Always use secure cookies, even in development
// Use HTTPS proxy in development (e.g., ngrok, Caddy)
const cookieOptions = {
  httpOnly: true,
  secure: true, // Always require HTTPS
  sameSite: "strict",
  path: "/",
  domain: process.env.COOKIE_DOMAIN || undefined, // Allow subdomain cookies in production
};

export default cookieOptions;