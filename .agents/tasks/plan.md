# Implementation Plan

## Frontend-Backend Auth Integration for Jaggery D2C Website

This plan integrates the React frontend (running on http://localhost:8443) with the Express backend auth API (running on http://localhost:5000) for the GUD STUFF e-commerce website.

---

## Implementation Steps

- [ ] 1. **Update backend CORS configuration to accept frontend origin**
      
      Modify `backend/.env` to change `CLIENT_URL` from `http://localhost:5173` to `http://localhost:8443` so the backend accepts requests from the Figma Make development server.
      
      **Files:** `backend/.env`
      
      **Verify:** Restart the backend server (if running) and check that CORS allows the new origin. No specific test command needed; will verify during integration testing in later steps.

- [ ] 2. **Create TypeScript type definitions for auth API responses and user data**
      
      Create `frontend/src/types/auth.types.ts` with interfaces for: User (matches backend user shape with _id, name, email, isEmailVerified, role), LoginResponse, RegisterResponse, ErrorResponse, and ChangePasswordRequest. These types match the backend response shapes documented in the key facts.
      
      **Files:** `frontend/src/types/auth.types.ts` (create new)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds with no errors.

- [ ] 3. **Create base API service with fetch wrapper and credentials handling**
      
      Create `frontend/src/services/api.ts` with a configured fetch wrapper that: sets base URL to `http://localhost:5000/api`, includes `credentials: 'include'` for cookie-based auth, sets Content-Type headers, handles JSON parsing, and throws errors with backend error messages extracted from the response. This service uses native fetch (no axios dependency).
      
      **Files:** `frontend/src/services/api.ts` (create new)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds.

- [ ] 4. **Create auth service with login, register, logout, and session restore methods**
      
      Create `frontend/src/services/auth.service.ts` that implements: `login(email, password)` calling POST /auth/login, `register(name, email, password)` calling POST /auth/register, `logout()` calling POST /auth/logout, and `getCurrentUser()` calling GET /users/me. All methods use the api.ts fetch wrapper and return properly typed responses. Include error handling for network failures, 429 rate limits, and 403 unverified email responses.
      
      **Files:** `frontend/src/services/auth.service.ts` (create new)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds.

- [ ] 5. **Create AuthContext provider with user state and auth methods**
      
      Create `frontend/src/context/AuthContext.tsx` with: User state (User | null), loading state (boolean), error state (string | null), and methods for login, register, logout. On mount, call `getCurrentUser()` to restore session from httpOnly cookie. The context provides these values to all children components. Include proper error state management and loading indicators during async operations.
      
      **Files:** `frontend/src/context/AuthContext.tsx` (create new)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds.

- [ ] 6. **Wrap App with AuthProvider in main.tsx**
      
      Modify `frontend/src/main.tsx` to import AuthProvider and wrap `<App />` with `<AuthProvider>`. This makes auth context available throughout the application.
      
      **Files:** `frontend/src/main.tsx` (modify existing)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds.

- [ ] 7. **Integrate AuthContext into App.tsx and wire AuthPage to real API**
      
      Modify `frontend/src/App.tsx` to:
      - Import and use AuthContext via `useAuth()` hook
      - Remove hardcoded `userName` state; use `user` from context instead
      - Update AuthPage component to add: email and password state variables, error message display area, success message display for registration, loading state on submit button
      - Remove the "Demo mode" text from AuthPage
      - Wire the form submit to call context.register() for signup mode (show success message, do NOT auto-login) or context.login() for login mode (redirects to dashboard on success)
      - Add error handling to display backend error messages in the form
      - Remove the Google sign-in button's mock functionality; wire it properly or disable it temporarily
      - Update onSuccess callback to use real user data from context
      
      **Files:** `frontend/src/App.tsx` (modify existing)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds. Visual inspection in browser that form UI includes email/password inputs and error display area.

- [ ] 8. **Update Dashboard component to show real user data from AuthContext**
      
      Modify the Dashboard component in `frontend/src/App.tsx` to:
      - Accept user object from context instead of just userName prop
      - Display real user email from `user.email` instead of hardcoded 'aarav@example.com'
      - Show user initials from `user.name` in avatar
      - Use user name throughout the dashboard UI
      - Wire logout button to call context.logout() which clears session and redirects to home
      
      **Files:** `frontend/src/App.tsx` (modify existing)
      
      **Verify:** `cd frontend && npx tsc --noEmit` — TypeScript compilation succeeds.

- [ ] 9. **End-to-end integration testing of auth flows**
      
      Test the complete auth integration:
      - **Registration flow:** Fill signup form → submit → verify success message appears → check that user is NOT auto-logged in → verify "Please verify your email" messaging
      - **Login flow:** Use test credentials → submit → verify redirect to dashboard → check real user name and email display in dashboard
      - **Session restore:** Refresh page while logged in → verify user stays logged in (cookie-based session restored)
      - **Logout flow:** Click logout in dashboard → verify redirect to home → verify user state cleared
      - **Error handling:** Try login with wrong password → verify backend error message displays in form; try registering with existing email → verify error displays
      
      **Files:** No files to modify; manual testing in browser
      
      **Verify:** Open browser to http://localhost:8443, complete all test scenarios above. Check browser DevTools Network tab to confirm: requests go to http://localhost:5000/api with credentials included, responses include Set-Cookie headers, and subsequent requests include Cookie headers. Check browser Console for no JavaScript errors.

---

## Technical Notes

- **Fetch API:** This implementation uses native `fetch()` with `credentials: 'include'` instead of axios to avoid adding new dependencies
- **Cookie-based auth:** The backend sets httpOnly cookies named 'token'; the frontend includes credentials on all API requests
- **CORS:** Backend already has CORS configured; we only need to update CLIENT_URL to the new port (8443)
- **TypeScript:** All new files use proper TypeScript types matching the backend API contract
- **Error handling:** Network errors, rate limits (429), validation errors, and unverified email (403) are all handled with user-friendly messages
- **No auto-login after registration:** Per backend design, registration sends verification email and does NOT create an authenticated session; user must verify email before logging in
- **State management:** Auth state lives in React Context, no additional state management library needed

## Backend API Reference (for implementer)

**Base URL:** http://localhost:5000/api

**Auth Endpoints:**
- POST /auth/register - body: { name, email, password }
- POST /auth/login - body: { email, password }
- POST /auth/logout - requires auth cookie
- GET /users/me - requires auth cookie, returns current user

**Response shapes:**
- Success: `{ success: true, data: {...}, message: "..." }`
- Error: `{ success: false, message: "...", errors?: [...] }`
- Login/Register data includes: `{ user: { _id, name, email, isEmailVerified, role, ... } }`

**Cookie:** Backend sets httpOnly cookie named `token` with JWT; frontend must send `credentials: 'include'` on all requests
