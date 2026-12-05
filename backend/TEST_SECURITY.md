# Security Testing Guide

## Manual Security Tests

Run these tests to verify all security fixes are working correctly.

### Prerequisites

```bash
# Install httpie or use curl
pip install httpie

# Or use curl (examples show httpie, curl alternatives provided)
```

### Test Environment Setup

```bash
# Start the backend
cd backend
node src/server.js

# Start the frontend
cd frontend
npm run dev
```

---

## 1. Password Complexity Validation

### Test 1.1: Weak Password Rejected
```bash
# Should FAIL with password complexity error
http POST :5000/api/auth/register \
  name="Test User" \
  email="test1@example.com" \
  password="password"

# Expected: 400 Bad Request
# Message: "Password must contain at least one uppercase letter..."
```

### Test 1.2: Strong Password Accepted
```bash
# Should SUCCEED
http POST :5000/api/auth/register \
  name="Test User" \
  email="test2@example.com" \
  password="SecurePass123!"

# Expected: 201 Created
# Message: "Account created successfully"
```

---

## 2. Timing Attack Prevention

### Test 2.1: Measure Login Times
```bash
# Time login with valid email, wrong password
time http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="WrongPass123!"

# Time login with invalid email
time http POST :5000/api/auth/login \
  email="nonexistent@example.com" \
  password="WrongPass123!"

# Times should be similar (within 100ms)
# Both should return 401
```

---

## 3. NoSQL Injection Prevention

### Test 3.1: Malicious Email Object
```bash
# Should FAIL with format error
http POST :5000/api/auth/login \
  email:='{"$ne": null}' \
  password="test"

# Expected: 400 Bad Request
# Message: "Invalid credentials format"
```

### Test 3.2: Normal Login Still Works
```bash
# Should work normally
http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="SecurePass123!"

# Expected: 200 OK
```

---

## 4. Session Management

### Test 4.1: Create Multiple Sessions
```bash
# Login from "device 1"
http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="SecurePass123!" \
  --session=device1

# Login from "device 2"
http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="SecurePass123!" \
  --session=device2

# Both should succeed and create separate sessions
```

### Test 4.2: Session Tracking
```bash
# Check user endpoint from both devices
http :5000/api/users/me --session=device1
http :5000/api/users/me --session=device2

# Both should work
```

### Test 4.3: Password Change Invalidates Other Sessions
```bash
# Change password from device1
http POST :5000/api/auth/change-password \
  --session=device1 \
  currentPassword="SecurePass123!" \
  newPassword="NewSecurePass123!" \
  confirmPassword="NewSecurePass123!"

# Try accessing from device2 (should fail)
http :5000/api/users/me --session=device2

# Expected: 401 Unauthorized
# Message: "Session expired or invalidated"

# Device1 should still work
http :5000/api/users/me --session=device1
# Expected: 200 OK
```

### Test 4.4: Maximum 5 Sessions
```bash
# Login 6 times
for i in {1..6}; do
  http POST :5000/api/auth/login \
    email="test2@example.com" \
    password="NewSecurePass123!" \
    --session=device$i
done

# First session should be invalidated
http :5000/api/users/me --session=device1
# Expected: 401 Unauthorized

# 6th session should work
http :5000/api/users/me --session=device6
# Expected: 200 OK
```

---

## 5. XSS Protection in Emails

### Test 5.1: Register with XSS in Name
```bash
# Register with malicious name
http POST :5000/api/auth/register \
  name='<script>alert("xss")</script>' \
  email="xss@example.com" \
  password="SecurePass123!"

# Check email (you need email access)
# Name should be HTML-encoded: &lt;script&gt;alert("xss")&lt;/script&gt;
```

---

## 6. Rate Limiting

### Test 6.1: Registration Rate Limit
```bash
# Try registering 6 times in 1 hour
for i in {1..6}; do
  http POST :5000/api/auth/register \
    name="User $i" \
    email="user$i@example.com" \
    password="SecurePass123!"
  sleep 1
done

# 6th request should fail
# Expected: 429 Too Many Requests
```

### Test 6.2: Login Rate Limit
```bash
# Try logging in 10+ times quickly
for i in {1..15}; do
  http POST :5000/api/auth/login \
    email="test2@example.com" \
    password="WrongPass123!"
  sleep 1
done

# Should eventually return 429
```

---

## 7. JWT Security

### Test 7.1: Expired Token
```bash
# Login and get token
TOKEN=$(http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="NewSecurePass123!" \
  | jq -r '.data.token')

# Wait for token to expire (or manually set JWT_EXPIRES_IN=10s)
# Then try to use it
http :5000/api/users/me "Authorization:Bearer $TOKEN"

# Expected: 401 Unauthorized
# Message: "Invalid or expired authentication token"
```

### Test 7.2: Tampered Token
```bash
# Try using a modified token
http :5000/api/users/me "Authorization:Bearer fake.token.here"

# Expected: 401 Unauthorized
```

---

## 8. CORS Protection

### Test 8.1: Blocked Origin
```bash
# Try from unauthorized origin
curl -H "Origin: http://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"email":"test2@example.com","password":"NewSecurePass123!"}' \
  http://localhost:5000/api/auth/login

# Should fail or not include CORS headers
```

### Test 8.2: Allowed Origin
```bash
# Try from allowed origin
curl -H "Origin: http://localhost:8443" \
  -H "Content-Type: application/json" \
  -d '{"email":"test2@example.com","password":"NewSecurePass123!"}' \
  http://localhost:5000/api/auth/login

# Should succeed with CORS headers
```

---

## 9. Cookie Security

### Test 9.1: HttpOnly Cookie
```bash
# Login and check cookies
http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="NewSecurePass123!" \
  --print=hH

# Check response headers for:
# Set-Cookie: token=...; HttpOnly; Secure; SameSite=Strict
```

---

## 10. Error Information Disclosure

### Test 10.1: Generic Error Messages
```bash
# Wrong password
http POST :5000/api/auth/login \
  email="test2@example.com" \
  password="WrongPass123!"

# Should NOT reveal: "Password is incorrect"
# Should say: "Invalid email or password"
```

### Test 10.2: No Stack Traces
```bash
# Trigger error (invalid email format)
http POST :5000/api/auth/login \
  email="notanemail" \
  password="test"

# Response should NOT contain:
# - File paths
# - Line numbers
# - Stack traces
```

---

## 11. Request ID Tracking

### Test 11.1: Request ID in Response
```bash
# Any request should return X-Request-ID
http :5000/api/health --print=hH

# Check for header:
# X-Request-ID: <uuid>
```

### Test 11.2: Request ID in Logs
```bash
# Make request and check server logs
http :5000/api/auth/login \
  email="test2@example.com" \
  password="NewSecurePass123!"

# Server logs should show:
# [<uuid>] POST /api/auth/login
# [<uuid>] 200 123ms
```

---

## 12. Database Injection Tests

### Test 12.1: Mongoose Sanitization
```bash
# Try operator injection in email
http POST :5000/api/auth/login \
  email='{"$gt":""}' \
  password="test"

# Should fail with type error
```

---

## Automated Security Test Script

Save as `test-security.sh`:

```bash
#!/bin/bash

API_URL="http://localhost:5000/api"
FRONTEND_URL="http://localhost:8443"

echo "🔒 Starting Security Tests..."
echo ""

# Test 1: Password Complexity
echo "Test 1: Password Complexity"
RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null \
  -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"weak"}')

if [ "$RESPONSE" -eq 400 ]; then
  echo "✅ Weak password rejected"
else
  echo "❌ Weak password accepted (should be rejected)"
fi

# Test 2: NoSQL Injection
echo "Test 2: NoSQL Injection Prevention"
RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null \
  -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":{"$ne":null},"password":"test"}')

if [ "$RESPONSE" -eq 400 ]; then
  echo "✅ NoSQL injection blocked"
else
  echo "❌ NoSQL injection not blocked"
fi

# Test 3: CORS
echo "Test 3: CORS Protection"
RESPONSE=$(curl -s -H "Origin: http://evil.com" \
  -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Pass123!"}' \
  -w "%{http_code}" -o /dev/null)

echo "   Response code with evil origin: $RESPONSE"

# Test 4: Security Headers
echo "Test 4: Security Headers"
HEADERS=$(curl -s -I "$API_URL/health")

if echo "$HEADERS" | grep -q "X-Frame-Options"; then
  echo "✅ X-Frame-Options present"
else
  echo "❌ X-Frame-Options missing"
fi

if echo "$HEADERS" | grep -q "X-Request-ID"; then
  echo "✅ X-Request-ID present"
else
  echo "❌ X-Request-ID missing"
fi

echo ""
echo "🎉 Security tests complete!"
```

Run with:
```bash
chmod +x test-security.sh
./test-security.sh
```

---

## Browser-Based Tests

### Test Frontend API Timeout

1. Open browser console
2. Run:
```javascript
// Should timeout after 30 seconds
fetch('http://localhost:5000/api/slow-endpoint', {
  method: 'POST',
  credentials: 'include'
}).catch(err => console.log(err.message))
// Expected: "Request timed out. Please try again."
```

### Test Frontend Error Handling

```javascript
// Test 401
fetch('http://localhost:5000/api/users/me', {
  credentials: 'include'
}).then(r => r.json()).catch(err => console.log(err))
// Should show: "Your session has expired. Please login again."

// Test 429
for(let i = 0; i < 20; i++) {
  fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email:'x@x.com',password:'x'}),
    credentials: 'include'
  })
}
// Should eventually show: "Too many requests. Please try again later."
```

---

## Performance Tests

### Test Session Query Performance

```javascript
// In MongoDB shell or Compass
// Add index for session queries
db.users.createIndex({ "activeSessions.sessionId": 1 })

// Query should be fast
db.users.find({ "activeSessions.sessionId": "abc123" }).explain("executionStats")
// Should use index, not collection scan
```

---

## Checklist

After running all tests, verify:

- [ ] Weak passwords rejected
- [ ] Strong passwords accepted
- [ ] Timing attacks prevented (similar response times)
- [ ] NoSQL injection blocked
- [ ] Multiple sessions tracked
- [ ] Password change invalidates other sessions
- [ ] Maximum 5 sessions enforced
- [ ] XSS in emails prevented (HTML encoded)
- [ ] Rate limiting works (429 responses)
- [ ] JWT expiration enforced
- [ ] Tampered tokens rejected
- [ ] CORS blocks unauthorized origins
- [ ] Cookies have HttpOnly, Secure, SameSite
- [ ] Error messages don't leak information
- [ ] No stack traces in responses
- [ ] Request IDs in responses and logs
- [ ] Database injection prevented
- [ ] Frontend timeout works (30s)
- [ ] Frontend error messages user-friendly
- [ ] Security headers present

---

## Troubleshooting

### "Connection refused"
- Ensure backend is running on port 5000
- Check firewall settings

### "CORS error"
- Verify CLIENT_URL in .env matches frontend URL
- Check CORS origins in app.js

### "JWT_SECRET too short"
- Generate new secret: `openssl rand -base64 32`
- Update .env file

### "MongoDB connection failed"
- Check MONGODB_URI in .env
- Verify IP is whitelisted in MongoDB Atlas
- Ensure MongoDB service is running

### Tests fail unexpectedly
- Clear cookies: `rm -rf ~/.httpie/sessions`
- Restart backend server
- Check .env file has all required variables
