# 🔒 Security Documentation

## Overview

This document outlines the security measures implemented in the Jaggery D2C Website and provides guidelines for maintaining security.

## ✅ Security Features Implemented

### Authentication & Authorization

1. **JWT-Based Authentication**
   - HS256 algorithm with explicit validation
   - Algorithm confusion attack prevention
   - Session tracking with unique session IDs
   - Maximum 5 concurrent sessions per user
   - Automatic session cleanup on password change

2. **Password Security**
   - Minimum 8 characters with complexity requirements:
     - At least one uppercase letter
     - At least one lowercase letter
     - At least one number
     - At least one special character
   - bcrypt hashing with cost factor 12
   - Timing attack prevention in login flow
   - Password change invalidates all other sessions

3. **Session Management**
   - Individual session tracking with metadata:
     - Session ID
     - Creation timestamp
     - Last activity
     - User agent
     - IP address
   - Session invalidation on password reset
   - Selective session termination on password change

### Input Validation & Sanitization

1. **NoSQL Injection Prevention**
   - Mongoose strict query mode enabled
   - Filter sanitization enabled
   - Type validation on all user inputs
   - Email type checking before database queries

2. **XSS Protection**
   - HTML entity encoding in email templates
   - User input sanitization before display
   - Content-Security-Policy headers

3. **Request Validation**
   - Input validation middleware on all routes
   - Request size limits (10kb)
   - Type checking on critical fields

### Rate Limiting

Implemented on all sensitive endpoints:

| Endpoint | Limit | Window |
|----------|-------|--------|
| Registration | 5 requests | 1 hour |
| Login | As configured | 15 minutes |
| Forgot Password | As configured | 15 minutes |
| Reset Password | As configured | 15 minutes |
| Verify Email | As configured | 15 minutes |
| Resend Verification | 3 requests | 15 minutes |

### Network Security

1. **CORS Configuration**
   - Whitelist-based origin validation
   - Multiple environment support (dev, staging, prod)
   - Credentials enabled with strict origin checking
   - Preflight caching for performance

2. **Security Headers**
   - Helmet.js with enhanced configuration:
     - Content-Security-Policy
     - Strict-Transport-Security with preload
     - X-Frame-Options: DENY
     - Referrer-Policy: strict-origin-when-cross-origin
     - X-Content-Type-Options: nosniff
     - X-XSS-Protection

3. **Cookie Security**
   - HttpOnly flag (prevents XSS access)
   - Secure flag (HTTPS only)
   - SameSite=Strict (CSRF protection)
   - Domain scoping for production

### Data Protection

1. **Sensitive Data Handling**
   - Password fields marked as `select: false`
   - Token fields excluded from default queries
   - No sensitive data in logs
   - Request ID tracking without exposing internals

2. **Email Security**
   - Connection pooling with rate limits
   - Timeout configurations
   - Error messages don't expose SMTP details
   - No credential logging

3. **Database Security**
   - Connection string not logged
   - Query sanitization enabled
   - Connection pooling configured
   - Automatic reconnection handling

### Error Handling

1. **Information Disclosure Prevention**
   - Stack traces never sent to client
   - Generic error messages for auth failures
   - Request ID for debugging without exposing internals
   - Detailed logging server-side only

2. **Account Enumeration Protection**
   - Timing attack prevention in login
   - Generic responses for password reset
   - Consistent error messages
   - Always perform bcrypt comparison

### API Security

1. **Request Tracking**
   - Unique request ID (UUID)
   - X-Request-ID response header
   - Response time logging
   - Correlation across logs

2. **Timeout Protection**
   - 30-second request timeout on frontend
   - Database connection timeouts
   - SMTP connection timeouts
   - Socket timeout configurations

## 🚨 Known Limitations

### Current Gaps

1. **CSRF Protection**
   - Relying on SameSite=Strict cookies
   - Consider implementing CSRF tokens for added security
   - Recommended for state-changing operations

2. **API Authorization**
   - Need to implement IDOR protection in user routes
   - Add ownership checks before data access
   - Validate user IDs match authenticated user

3. **Rate Limiter Persistence**
   - Currently in-memory (resets on server restart)
   - Consider Redis-based rate limiting for production
   - Implement distributed rate limiting

4. **Session Storage**
   - Sessions stored in MongoDB (potential performance impact)
   - Consider Redis for session management
   - Implement session cleanup job

## 🔧 Setup Instructions

### Environment Variables

#### Backend (.env)

```env
# Required variables
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET=<32+ character random string>
CLIENT_URL=http://localhost:8443
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Optional security settings
CLIENT_URL_STAGING=
CLIENT_URL_PREVIEW=
COOKIE_DOMAIN=
EXPOSE_ERROR_STACK=false
```

#### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

### Security Checklist for Production

- [ ] Generate strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS everywhere
- [ ] Configure proper CORS origins
- [ ] Set up SSL certificates
- [ ] Enable HSTS with preload
- [ ] Configure cookie domain for subdomains
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Implement Redis for rate limiting
- [ ] Set up database backups
- [ ] Configure firewall rules
- [ ] Enable MongoDB authentication
- [ ] Whitelist IP addresses in MongoDB Atlas
- [ ] Set up monitoring and alerting
- [ ] Implement automated security scanning
- [ ] Review and test all endpoints
- [ ] Set up DDoS protection (Cloudflare, etc.)
- [ ] Enable audit logging
- [ ] Implement CSRF tokens
- [ ] Add API request signing
- [ ] Set up intrusion detection

## 📋 Security Best Practices

### For Developers

1. **Never commit secrets**
   - Use .env files (gitignored)
   - Rotate credentials regularly
   - Use different credentials per environment

2. **Input validation**
   - Validate all user inputs
   - Use schema validation
   - Sanitize before database operations

3. **Error handling**
   - Never expose stack traces
   - Use generic error messages
   - Log detailed errors server-side only

4. **Dependencies**
   - Keep dependencies updated
   - Audit regularly with `npm audit`
   - Review security advisories

5. **Code review**
   - Security review for auth changes
   - Test auth flows thoroughly
   - Validate rate limiting works

### For Operations

1. **Monitoring**
   - Set up alerts for failed auth attempts
   - Monitor rate limit hits
   - Track unusual patterns

2. **Backups**
   - Regular database backups
   - Test restore procedures
   - Encrypt backup data

3. **Access control**
   - Principle of least privilege
   - Regular access audits
   - MFA for admin accounts

4. **Incident response**
   - Have a security incident plan
   - Document procedures
   - Regular drills

## 🐛 Reporting Security Issues

If you discover a security vulnerability, please email: security@gudstuff.in

**Do not** open public issues for security vulnerabilities.

## 📚 References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)

## 📝 Changelog

### 2026-12-05
- Initial security implementation
- JWT session tracking
- Timing attack prevention
- NoSQL injection protection
- XSS prevention in emails
- Enhanced security headers
- Rate limiting on registration
- Request ID tracking
- Password complexity validation
- Session management system
- CORS multi-origin support
- Error handling improvements
