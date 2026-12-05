# Migration Guide

## Database Schema Changes

### Version 1.1.0 - Security Updates

This version introduces session tracking and enhanced password validation.

#### New Fields Added to User Model

1. **activeSessions** (Array)
   - Tracks active user sessions across devices
   - Contains: sessionId, createdAt, lastActivity, userAgent, ipAddress
   - Maximum 5 active sessions per user

2. **Enhanced Password Validation**
   - Passwords now require:
     - Minimum 8 characters
     - At least one uppercase letter
     - At least one lowercase letter
     - At least one number
     - At least one special character

#### Migration Steps

##### 1. No Database Migration Required

The new `activeSessions` field has a default value of `[]`, so existing users will work without modification.

##### 2. Existing Users with Weak Passwords

**Important**: Existing users with weak passwords (e.g., "password123") can still login, but they will be prompted to update their password on the next password change.

The password validation is only enforced on:
- New user registration
- Password reset
- Password change

**Recommended Actions**:
- Send email notification to all users about new password requirements
- Optionally force password reset for users with weak passwords

##### 3. Force Password Reset for All Users (Optional)

If you want to enforce strong passwords for all existing users immediately:

```javascript
// Run this script once to force password reset for all users
// Save as: scripts/force-password-reset.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

async function forcePasswordReset() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear all active sessions
    // Set passwordChangedAt to now (invalidates all tokens)
    const result = await User.updateMany(
      {},
      {
        $set: {
          activeSessions: [],
          passwordChangedAt: new Date(),
        }
      }
    );
    
    console.log(`✅ Force password reset for ${result.modifiedCount} users`);
    console.log('All users will need to use "Forgot Password" to regain access');
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

forcePasswordReset();
```

Run with:
```bash
node scripts/force-password-reset.js
```

##### 4. Email Template for Users

Send this notification to all users:

```
Subject: Important Security Update - Stronger Password Requirements

Dear [User Name],

We've enhanced the security of your GUD STUFF account with stronger password requirements.

New password requirements:
✓ At least 8 characters
✓ One uppercase letter (A-Z)
✓ One lowercase letter (a-z)
✓ One number (0-9)
✓ One special character (!@#$%^&*...)

What you need to do:
- If your current password meets these requirements, no action needed
- Otherwise, you'll be prompted to update your password next time you change it

For immediate security, we recommend:
1. Visit your account settings
2. Change your password to meet new requirements
3. Review your active devices/sessions

Thank you for helping us keep your account secure!

— The GUD STUFF Team
```

#### Rollback Instructions

If you need to rollback these changes:

1. Revert code to previous version
2. Remove new fields from database (optional):

```javascript
// Optional: Clean up new fields
await User.updateMany(
  {},
  {
    $unset: { activeSessions: "" }
  }
);
```

Note: `passwordChangedAt` field existed before, so don't remove it.

#### Testing Checklist

After deployment:

- [ ] New users can register with strong passwords
- [ ] New users cannot register with weak passwords
- [ ] Existing users can still login
- [ ] Password change validates new password strength
- [ ] Password reset validates new password strength
- [ ] Session tracking works (login from multiple devices)
- [ ] Password change logs out other devices
- [ ] Maximum 5 sessions enforced
- [ ] Old JWT tokens invalidated after password change

#### Monitoring

Watch for these metrics after deployment:

1. **Failed Registrations**: Users unable to register due to password requirements
2. **Password Change Failures**: Users trying weak passwords
3. **Session Counts**: Average active sessions per user
4. **Login Failures**: Increase might indicate confusion with new requirements

#### Support Queries

Prepare support team for these common questions:

**Q: Why can't I use my old password?**  
A: We've strengthened security requirements. Passwords must now contain uppercase, lowercase, numbers, and special characters.

**Q: Why was I logged out everywhere?**  
A: When you change your password, we log you out of all other devices for security.

**Q: How many devices can I use?**  
A: You can be logged in on up to 5 devices. Older sessions are automatically removed.

**Q: I forgot my password and it won't let me reset it.**  
A: Make sure your new password contains at least 8 characters with uppercase, lowercase, a number, and a special character like !@#$%

#### Emergency Contacts

If issues arise:
- Backend errors: Check server logs for validation errors
- Database issues: Contact DBA team
- User lockouts: Manually reset passwords via admin panel
- Mass failures: Consider rollback procedure

## Version History

### v1.1.0 (2026-12-05)
- Added session tracking
- Enhanced password validation
- Security improvements

### v1.0.0
- Initial release
