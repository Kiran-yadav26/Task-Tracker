# Task Tracker Authentication

## Overview

The app uses MongoDB for user and task records, Node.js scrypt for password hashing, and a signed, HTTP-only cookie for sessions. No access token is stored in browser localStorage.

## Environment

Copy `.env.example` to `.env.local` and set:

- `MONGODB_URI`: MongoDB Atlas or local MongoDB connection string.
- `MONGODB_DB`: database name (defaults to the database in the URI if omitted).
- `AUTH_SECRET`: random secret of at least 32 characters.

Never commit `.env.local`.

## Components

- `lib/mongodb.js`: reuses a MongoDB client connection.
- `lib/auth.js`: hashes/verifies passwords, signs and verifies session tokens, and resolves the current user.
- `components/AuthProvider.jsx`: loads the current user and exposes login state to client components.
- `components/AuthForm.jsx`: registration and login forms.
- `components/ProtectedPage.jsx`: redirects unauthenticated visitors to login.
- `app/api/auth/*`: register, login, current-session and logout endpoints.
- `app/api/tasks/*`: authenticated task endpoints, scoped to the current user.

## Request flow

1. Registration validates name, email and password, hashes the password with scrypt plus a random salt, and stores only the hash.
2. Login looks up the normalized email and compares the submitted password against the stored hash.
3. Successful registration/login creates a signed session token. The token is placed in an HTTP-only, SameSite=Lax cookie; it is Secure in production.
4. The browser sends the cookie automatically on same-origin requests.
5. The server verifies the signature and expiry, then loads the user from MongoDB. The user ID is never accepted from task API request bodies.
6. Task queries include both the task ID and the authenticated user's ID, preventing one user from reading, editing or deleting another user's task.
7. Logout expires the session cookie.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account and start session |
| POST | `/api/auth/login` | Verify credentials and start session |
| GET | `/api/auth/me` | Return current user |
| POST | `/api/auth/logout` | Clear session cookie |
| GET | `/api/tasks` | List the current user's tasks |
| POST | `/api/tasks` | Create a task for the current user |
| PATCH | `/api/tasks/:id` | Update an owned task |
| DELETE | `/api/tasks/:id` | Delete an owned task |

## Notes before production

- Use HTTPS in production and keep `AUTH_SECRET` private.
- Add rate limiting to login and registration endpoints.
- Consider email verification and password reset.
- For cookie-authenticated write endpoints, add explicit CSRF protection/origin validation before exposing the app to untrusted origins.
- Configure MongoDB Atlas network access and a least-privilege database user.
- This implementation uses a 7-day signed session cookie and checks the user record on each authenticated API request.
