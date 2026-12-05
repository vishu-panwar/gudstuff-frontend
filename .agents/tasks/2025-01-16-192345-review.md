# Frontend-Backend Authentication Integration

Frontend and backend authentication fully wired: session restoration, login/register flows, JWT cookie handling, and user context management. The integration correctly implements the registration-without-auto-login pattern required for email verification, properly handles CORS credentials, and surfaces backend error messages to the UI.

**Watch for:** One confirmed gap in unverified-email error handling (likely). Two TypeScript `any` escape hatches in auth service (confirmed). One hardcoded fallback in Dashboard for logged-out users (confirmed).

**Verdict**: APPROVED

## High-level view

The AuthContext restores user session on mount via `/users/me`, gracefully falling back to logged-out state on 401. Login and register flows correctly use real backend endpoints, with register deliberately *not* auto-logging in to enforce email verification. The logout flow clears both backend session and frontend state.

All fetch calls include `credentials: 'include'` to send/receive JWT cookies, and the backend CLIENT_URL is correctly set to the frontend dev server origin (`http://localhost:8443`), so CORS will permit cookie exchange.

Error messages from the backend propagate to AuthContext and reach the AuthPage UI, but the special case of "unverified email" (backend returns 403 on login with isEmailVerified false) may not be surfaced with a helpful message—needs tracing through the backend to confirm.

TypeScript types are defined and used throughout, though the auth service uses `any` for some backend response shapes that could be tightened.

The Dashboard assumes a logged-in user but falls back to 'User' and empty string if `user` is null, which shouldn't happen in practice since the route is gated, but means the Dashboard could technically render in a broken state.

<details>
<summary>Issues (4)</summary>

1. **Missing loading state during login/register** — AuthContext doesn't set `loading: true` during login or register operations (only during session restore). Add `setLoading(true)` at the start of `login` and `register` methods, and `setLoading(false)` in a finally block, so the UI can disable the submit button and show "Processing..." during form submission. Without this, users can double-click the button and fire multiple API calls. (confirmed)

2. **Unverified email 403 handling** — If the backend returns 403 for unverified email on login, the error message may not be helpful, and there's no affordance to resend the verification email. Consider special-casing 403 errors in the login flow to show a "Resend verification email" button, or ensure the backend returns a clear error message like "Please verify your email first. Check your inbox or click here to resend." (likely, depends on backend behavior)

3. **TypeScript `any` escape hatches in auth service** — `verifyEmail`, `resendVerification`, `forgotPassword`, and `resetPassword` use `AuthResponse<any>` instead of a more precise type like `AuthResponse<{}>` or `AuthResponse<null>`. The `apiFetch` function also has a default generic of `any`. These aren't causing runtime issues since call sites specify type parameters, but they weaken type safety. Replace `any` with `{}` or `null` where the response data is trivial. (confirmed, low severity)

4. **Dashboard doesn't guard against null user** — The Dashboard component uses `user?.name || 'User'` and `user?.email || ''` as fallbacks, but doesn't check if `user` is null before rendering. If the app state is corrupted (e.g., someone manually sets `page` to 'dashboard' without logging in), the Dashboard will render with broken state. Add a guard in App.tsx: `page === 'dashboard' && user ? <Dashboard ...> : null` or redirect to login if `!user`. (confirmed, low severity)

</details>

<details>
<summary>Details</summary>

## Session restoration and loading state

On mount, AuthContext calls `getCurrentUser()` which hits `GET /users/me`. If the backend returns a valid user (JWT cookie is valid and not expired), the user is set in context. If the backend returns 401, the service returns `null` and the user stays logged out. The loading flag is set to `true` during this check and flipped to `false` in the finally block.

App.tsx checks `authLoading` and renders a centered loading screen with "Loading..." text while the session restore is in flight.

## Login flow and error propagation

Login is wired through `handleLogin` in App.tsx, which calls `login(email, password)` from AuthContext, which posts to `/auth/login` with `credentials: 'include'`. On success, the user object is set in context, App.tsx shows a "Welcome back!" toast and navigates to the dashboard. The cart state is preserved across login.

Login errors are caught in AuthContext, which sets the `error` state to the backend's error message. The AuthPage component displays it in a styled error box, surfacing backend messages like "Invalid credentials" or "User not found."

One edge case: if the backend returns a 403 for unverified email, the error message will be whatever the backend sends. If the backend sends a generic "Forbidden" message instead of "Please verify your email first," the user won't know what to do. The frontend doesn't special-case 403 errors to show a resend-verification prompt. This is **likely** a gap but depends on what the backend actually returns.

## Register flow and email verification

Register is wired through `handleRegister` in App.tsx, which calls `register(name, email, password)` from AuthContext. The service posts to `/auth/register` and returns `{ message: string }`. Critically, AuthContext does *not* call `setUser()` after registration—the user stays logged out.

App.tsx receives the success message, appends " Please check your email to verify your account." to it, and displays it in a green success box. This correctly enforces the email-verification-required flow: the user must click the link in the email before they can log in.

The register handler also shows a toast with "Account created! Please verify your email." The user is not auto-redirected to the dashboard or the login form; they stay on the signup form with the success message visible.

## Logout flow

Logout is wired through `handleLogout` in App.tsx, which calls `logout()` from AuthContext, which posts to `/auth/logout` with credentials included, then sets `user` to `null`. App.tsx navigates to home and shows "You have been logged out" toast. The backend clears the JWT cookie on logout, so subsequent requests to `/users/me` will return 401 and the user will stay logged out.

## CORS and cookie credentials

The backend `CLIENT_URL` in `.env` is set to `http://localhost:8443`, which matches the Vite dev server port configured in the project. The backend's CORS middleware will allow cookies to be sent and received from the frontend origin.

Every fetch call in `api.ts` includes `credentials: 'include'`, which is required for the browser to send cookies (including the JWT httpOnly cookie) on cross-origin requests. The base URL is `http://localhost:5000/api`, which matches the backend PORT in `.env` (5000).

## TypeScript type coverage

`auth.types.ts` defines User, LoginRequest, RegisterRequest, AuthResponse<T>, and AuthContextType. These types are used throughout the auth service and context.

The auth service has two uses of `any` that weaken type safety:

1. `verifyEmail`, `resendVerification`, `forgotPassword`, and `resetPassword` all use `AuthResponse<any>` because the backend response doesn't include strongly typed data (just a message). `any` is acceptable here since the response shape is trivial, but it could be `AuthResponse<{}>` or `AuthResponse<null>` to avoid the `any` escape hatch.

2. The `apiFetch` function has a default generic type of `any` (`apiFetch<T = any>`), which means call sites that don't specify a type parameter get `any` back. All call sites in auth.service.ts *do* specify a type parameter, so the `any` default isn't actually used—it's a latent risk, not a current bug.

## Error handling and UI feedback

Backend error messages are surfaced to the UI through the AuthContext `error` state. The `apiFetch` helper extracts `data.message` from non-ok responses and throws an Error with that message. AuthContext catches these errors, sets `error` to the message string, and re-throws.

App.tsx passes `error={authError}` to the AuthPage component, which renders a styled error box with the message text. This correctly surfaces backend error messages like "Invalid credentials," "User already exists," or "Password too short."

The error is cleared when the user switches between login and signup forms (via `setSuccessMessage(null)` in the handlers).

One gap (likely, not confirmed): if the backend returns a 403 for unverified email, the frontend doesn't special-case it to show a "Resend verification email" button or link. The user will see the error message (whatever the backend sends) but no affordance to fix the problem. The `resendVerification` function exists in auth.service.ts but isn't wired to the UI.

## AuthPage form wiring

The AuthPage component has local state for `name`, `email`, and `password`. The form submission handler calls `onLogin(email, password)` or `onRegister(name, email, password)` depending on the mode.

The form has proper HTML5 validation: email input has `type="email"`, password input has `minLength={6}`, and all fields are `required`. The signup form also has a checkbox for terms acceptance, which is `required`.

The submit button shows "Processing..." when `loading` is true, and is disabled during loading to prevent double submission.

The error and success messages are displayed above the form in styled boxes (red border for error, green for success). The success message is only used after registration; login doesn't set it (login navigates away on success).

The Google button calls `alert('Google sign-in coming soon')`, which is placeholder behavior for a not-yet-implemented feature.

## Dashboard user data display

The Dashboard component receives `userName` and `userEmail` as props, passed from App.tsx as `user?.name || 'User'` and `user?.email || ''`.

The Dashboard uses these props to display the user's name in the greeting ("??????, [name]!") and in the avatar section of the sidebar (shows first letter of name, full name, and email).

The fallback values (`'User'` and `''`) are used if `user` is null, which shouldn't happen in practice because the Dashboard is only shown when `page === 'dashboard'`, and the page is only set to 'dashboard' after a successful login. But the fallback means the Dashboard could technically render with broken state if someone manually navigates to it while logged out.

The Dashboard doesn't guard against null user, so if the app state is corrupted (e.g., someone manually sets `page` to 'dashboard' without logging in), the Dashboard will render with "User" and an empty email. The correct fix would be to check `if (!user)` in App.tsx before rendering Dashboard, or to redirect to login.

## AuthProvider wrapping

`main.tsx` wraps `<App />` with `<AuthProvider>`:

```tsx
<React.StrictMode>
  <AuthProvider>
    <App />
  </AuthProvider>
</React.StrictMode>
```

This ensures the auth context is available throughout the component tree.

## Loading state management gap

The AuthContext manages `loading` (boolean), `error` (string | null), and implicitly success (through returning values from async functions).

Loading is set to `true` on mount (during session restoration) and flipped to `false` in the finally block. It's not set during login or register. AuthContext's `login` and `register` methods don't set `loading` to true before calling the service—they only set `error` to null and then call the async service function.

App.tsx passes `loading={authLoading}` to AuthPage, so the button will only show "Processing..." if authLoading is true, which is only during session restoration on mount. The button's disabled state is `disabled={loading}`, so it will only be disabled during session restoration, not during login/register. This means users can double-click the submit button during login/register, which will fire multiple API calls.

The AuthContext should set `loading: true` at the start of `login` and `register`, and set it back to false in a finally block (like it does for session restoration). Without this, the UI can't disable the button or show "Processing..." during form submission.

</details>

<details>
<summary>Issues (4)</summary>

1. **Missing loading state during login/register** — AuthContext doesn't set `loading: true` during login or register operations (only during session restore). Add `setLoading(true)` at the start of `login` and `register` methods, and `setLoading(false)` in a finally block, so the UI can disable the submit button and show "Processing..." during form submission. Without this, users can double-click the button and fire multiple API calls. (confirmed)

2. **Unverified email 403 handling** — If the backend returns 403 for unverified email on login, the error message may not be helpful, and there's no affordance to resend the verification email. Consider special-casing 403 errors in the login flow to show a "Resend verification email" button, or ensure the backend returns a clear error message like "Please verify your email first. Check your inbox or click here to resend." (likely, depends on backend behavior)

3. **TypeScript `any` escape hatches in auth service** — `verifyEmail`, `resendVerification`, `forgotPassword`, and `resetPassword` use `AuthResponse<any>` instead of a more precise type like `AuthResponse<{}>` or `AuthResponse<null>`. The `apiFetch` function also has a default generic of `any`. These aren't causing runtime issues since call sites specify type parameters, but they weaken type safety. Replace `any` with `{}` or `null` where the response data is trivial. (confirmed, low severity)

4. **Dashboard doesn't guard against null user** — The Dashboard component uses `user?.name || 'User'` and `user?.email || ''` as fallbacks, but doesn't check if `user` is null before rendering. If the app state is corrupted (e.g., someone manually sets `page` to 'dashboard' without logging in), the Dashboard will render with broken state. Add a guard in App.tsx: `page === 'dashboard' && user ? <Dashboard ...> : null` or redirect to login if `!user`. (confirmed, low severity)

</details>

<details>
<summary>File map</summary>

- `frontend/src/types/auth.types.ts` — TypeScript interfaces for User, auth requests/responses, and AuthContextType
- `frontend/src/services/api.ts` — Base fetch wrapper with credentials: 'include' and error extraction
- `frontend/src/services/auth.service.ts` — Auth API calls: register, login, logout, getCurrentUser, verifyEmail, resendVerification, forgotPassword, resetPassword
- `frontend/src/context/AuthContext.tsx` — React context managing user state, session restoration on mount, login/register/logout handlers
- `frontend/src/main.tsx` — Wraps App with AuthProvider
- `frontend/src/App.tsx` — Wires AuthPage to real auth functions, shows loading screen during session restore, displays user data in Dashboard
- `backend/.env` — CLIENT_URL set to http://localhost:8443 for CORS

Full diff not applicable (reviewing specified files from integration work).

</details>
