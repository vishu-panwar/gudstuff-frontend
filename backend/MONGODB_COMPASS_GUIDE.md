# MongoDB Compass Guide for GUD STUFF

## Quick Reference for Database Management

### 1. Viewing Collections

In MongoDB Compass, you should see these collections in the `gudstuff` database:

```
gudstuff/
├── users          (Main user collection)
└── orders         (If exists - order collection)
```

### 2. Users Collection Structure

After the security updates, each user document has:

```javascript
{
  _id: ObjectId("..."),
  name: "User Name",
  email: "user@example.com",
  password: "$2a$12$...",  // bcrypt hash (select: false)
  role: "customer",        // or "admin"
  
  // Email Verification
  isEmailVerified: true,
  emailVerificationToken: "...",      // (select: false)
  emailVerificationExpires: ISODate("..."),  // (select: false)
  
  // Account Status
  isActive: true,
  
  // Password Management
  passwordChangedAt: ISODate("..."),  // (select: false)
  passwordResetToken: "...",          // (select: false)
  passwordResetExpires: ISODate("..."), // (select: false)
  
  // NEW: Session Tracking
  activeSessions: [
    {
      sessionId: "abc123...",
      createdAt: ISODate("..."),
      lastActivity: ISODate("..."),
      userAgent: "Mozilla/5.0 ...",
      ipAddress: "192.168.1.1"
    }
    // Max 5 sessions per user
  ],
  
  // Timestamps
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### 3. Important Indexes to Create

Run `node scripts/setup-database.js` to create these automatically, or create manually in Compass:

#### Index 1: Email (Unique)
```javascript
Field: { email: 1 }
Options: { unique: true }
```

#### Index 2: Session Lookup
```javascript
Field: { "activeSessions.sessionId": 1 }
Options: { sparse: true }
Name: "idx_active_sessions_sessionId"
```

#### Index 3: Password Reset
```javascript
Field: { passwordResetToken: 1, passwordResetExpires: 1 }
Options: { sparse: true }
Name: "idx_password_reset"
```

#### Index 4: Email Verification
```javascript
Field: { emailVerificationToken: 1, emailVerificationExpires: 1 }
Options: { sparse: true }
Name: "idx_email_verification"
```

#### Index 5: Account Status
```javascript
Field: { isActive: 1, isEmailVerified: 1 }
Name: "idx_account_status"
```

### 4. Useful Queries in Compass

#### Find Active Users
```javascript
{ isActive: true, isEmailVerified: true }
```

#### Find Users with Active Sessions
```javascript
{ "activeSessions.0": { $exists: true } }
```

#### Find Users with Multiple Sessions
```javascript
{ $expr: { $gt: [{ $size: { $ifNull: ["$activeSessions", []] } }, 1] } }
```

#### Find Admin Users
```javascript
{ role: "admin" }
```

#### Find Unverified Accounts
```javascript
{ isEmailVerified: false }
```

#### Find Recent Registrations (Last 7 Days)
```javascript
{ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
```

#### Find Users Who Changed Password Recently
```javascript
{ passwordChangedAt: { $exists: true, $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
```

### 5. Aggregation Pipelines

#### Count Active Sessions Per User
```javascript
[
  {
    $project: {
      email: 1,
      sessionCount: { $size: { $ifNull: ["$activeSessions", []] } }
    }
  },
  {
    $match: { sessionCount: { $gt: 0 } }
  },
  {
    $sort: { sessionCount: -1 }
  }
]
```

#### User Registration Trend (Last 30 Days)
```javascript
[
  {
    $match: {
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  {
    $group: {
      _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
      count: { $sum: 1 }
    }
  },
  {
    $sort: { _id: 1 }
  }
]
```

#### Email Verification Rate
```javascript
[
  {
    $group: {
      _id: null,
      total: { $sum: 1 },
      verified: { $sum: { $cond: ["$isEmailVerified", 1, 0] } }
    }
  },
  {
    $project: {
      total: 1,
      verified: 1,
      verificationRate: { $multiply: [{ $divide: ["$verified", "$total"] }, 100] }
    }
  }
]
```

### 6. Data Maintenance Tasks

#### Remove Expired Password Reset Tokens
```javascript
// Update query
{ passwordResetExpires: { $lt: new Date() } }

// Set fields
{
  $unset: {
    passwordResetToken: "",
    passwordResetExpires: ""
  }
}
```

#### Remove Expired Email Verification Tokens
```javascript
// Update query
{ emailVerificationExpires: { $lt: new Date() } }

// Set fields
{
  $unset: {
    emailVerificationToken: "",
    emailVerificationExpires: ""
  }
}
```

#### Clear All Sessions (Force Logout Everyone)
```javascript
// Update query
{}

// Set fields
{
  $set: { activeSessions: [] }
}
```

#### Clear Old Sessions (Inactive > 30 Days)
```javascript
// This requires application-level logic
// Cannot be done easily with update query
// Use scripts/cleanup-sessions.js instead
```

### 7. Performance Monitoring

#### Check Index Usage
In Compass:
1. Click "Indexes" tab
2. View "Usage" column
3. Unused indexes can be dropped

#### Check Query Performance
In Compass:
1. Run query
2. Click "Explain" button
3. Check if query uses index (executionStats)
4. Look for IXSCAN (good) vs COLLSCAN (slow)

### 8. Security Checks

#### Find Users Without activeSessions Field
```javascript
{ activeSessions: { $exists: false } }
```
If found, run: `node scripts/setup-database.js`

#### Find Weak Passwords (Note: Can't check directly)
Passwords are hashed. To enforce strong passwords:
1. Update password policy in code ✓ (already done)
2. Users will be validated on next password change
3. Consider forcing password reset for all users

#### Find Inactive Admin Accounts
```javascript
{ role: "admin", isActive: false }
```

#### Find Old Unverified Accounts (> 30 days)
```javascript
{
  isEmailVerified: false,
  createdAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
}
```
Consider deleting these accounts.

### 9. Backup and Export

#### Export Users (Compass)
1. Select collection
2. Click "Export Collection"
3. Choose JSON or CSV
4. Select fields to export
5. **Never export password field!**

#### Safe Export Query
```javascript
{ }  // All users

// Project (exclude sensitive fields)
{
  password: 0,
  passwordResetToken: 0,
  emailVerificationToken: 0,
  activeSessions: 0
}
```

### 10. Common Issues and Solutions

#### Issue: Can't see password field
**Solution**: Password has `select: false`. This is correct for security.

#### Issue: activeSessions field missing
**Solution**: Run `node scripts/setup-database.js` to add default values.

#### Issue: Slow queries
**Solution**: 
1. Run `node scripts/setup-database.js` to create indexes
2. Check index usage in Compass
3. Use explain plan to verify IXSCAN

#### Issue: Too many sessions per user
**Solution**: Application automatically limits to 5. If more exist:
```javascript
// Find
{ $expr: { $gt: [{ $size: "$activeSessions" }, 5] } }

// Can fix by logging in again (will auto-trim)
```

### 11. Compass Features to Use

#### Schema Tab
- View field types and distributions
- Identify data inconsistencies
- See field usage statistics

#### Validation Tab
- Add schema validation rules
- Enforce data integrity at DB level
- Example validation for strong password requirement (optional)

#### Aggregation Builder
- Visual pipeline builder
- Test complex queries
- Export to code

#### Performance Tab
- Real-time performance metrics
- Slow query identification
- Index recommendations

### 12. Regular Maintenance Checklist

**Daily:**
- [ ] Check server is running
- [ ] Monitor active connections
- [ ] Review slow queries

**Weekly:**
- [ ] Run inspection script: `node scripts/inspect-database.js`
- [ ] Clean expired tokens
- [ ] Review new user registrations

**Monthly:**
- [ ] Verify backup system working
- [ ] Review and optimize indexes
- [ ] Clean old unverified accounts
- [ ] Audit admin accounts
- [ ] Update dependencies

### 13. Emergency Procedures

#### User Locked Out
1. Find user: `{ email: "user@example.com" }`
2. Clear sessions: `$set: { activeSessions: [] }`
3. Clear password reset: `$unset: { passwordResetToken: "", passwordResetExpires: "" }`
4. User can now request password reset

#### Mass Session Clear (Security Breach)
```javascript
// Update all users
db.users.updateMany(
  {},
  {
    $set: {
      activeSessions: [],
      passwordChangedAt: new Date()
    }
  }
)
```
Everyone must login again.

#### Rollback Security Fields
```javascript
// Only if absolutely necessary
db.users.updateMany(
  {},
  {
    $unset: { activeSessions: "" }
  }
)
```
Then update code to remove session validation.

---

## Quick Scripts

### Inspect Database
```bash
cd backend
node scripts/inspect-database.js
```

### Setup Indexes
```bash
cd backend
node scripts/setup-database.js
```

### View Sample User
```bash
cd backend
node -e "require('dotenv').config(); const mongoose = require('mongoose'); const User = require('./src/models/User.js').default; mongoose.connect(process.env.MONGODB_URI).then(() => User.findOne().select('+activeSessions +passwordChangedAt')).then(u => { console.log(JSON.stringify(u, null, 2)); process.exit(); });"
```

---

## Resources

- [MongoDB Compass Documentation](https://docs.mongodb.com/compass/)
- [MongoDB Query Documentation](https://docs.mongodb.com/manual/tutorial/query-documents/)
- [MongoDB Aggregation](https://docs.mongodb.com/manual/aggregation/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)

---

## Support

For database issues:
1. Check MongoDB Atlas status
2. Verify connection string
3. Check IP whitelist
4. Review application logs
5. Use inspection scripts

For security questions:
- Refer to SECURITY.md
- Run TEST_SECURITY.md tests
- Contact: security@gudstuff.in
