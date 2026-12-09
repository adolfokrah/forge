---
name: forge-sign-in
description: Use when the site needs accounts - sign up, sign in, sign out, "my account", members-only pages, or data that belongs to each user - in a project with the Sign-in connector (Neon Auth, managed Better Auth).
---

# Sign-in with Neon Auth (managed Better Auth)

Sign-in runs on the project's Neon database (see forge-neon). Users are stored in the `neon_auth.user` table, and each signed-in user's requests reach the database with a token, so row-level security can use `auth.user_id()`.

## Setup (once per project)

1. Make sure the database is set up (forge-neon). Enable Neon Auth on the project's branch with the Neon tools, and make it the Data API's JWT provider.
2. `VITE_NEON_DATABASE_URL` in `.env.local` is all the SDK needs; `createClient` derives the Auth URL. If you only have the Auth URL, use `createAuthClient(import.meta.env.VITE_NEON_AUTH_URL)` from `@neon/neon-js/auth`.
3. Use the shared client from `src/lib/neon.ts`:

```ts
import { neon } from '@/lib/neon'

await neon.auth.signUp.email({ name, email, password })
await neon.auth.signIn.email({ email, password })
const { data } = await neon.auth.getSession() // data?.user, data?.session
await neon.auth.signOut()
```

4. Wrap the app in a small `AuthProvider` (React context) that loads the session once, exposes `user`, `loading`, `signIn`, `signUp`, `signOut`, and refreshes after each of them. Add `useAuth()`.
5. Add a `RequireAuth` wrapper for members-only routes: while loading show a skeleton; when signed out, send people to `/sign-in?next=<path>` and come back after.

## Screens to build (match the site's design, per forge-design)

- `/sign-in` and `/sign-up` with email + password, clear labels, inline errors in plain words ("That email and password don't match"), a show-password toggle, and a link between the two.
- Account menu in the header when signed in (name or initials, "My account", "Sign out"); "Sign in" button when signed out.
- `/account` with the person's name and email, and sign out.
- Password reset only if asked (it needs email sending set up in Neon Auth).

## Data that belongs to a user

Tables get `user_id text DEFAULT (auth.user_id()) NOT NULL` and RLS policies on `auth.user_id()` (forge-neon). Never filter by user only in the browser: the database rule is what keeps data private.

## Rules

- Never store passwords or tokens yourself, never log them, never put them in `localStorage` code you write.
- Social sign-in (Google, GitHub) needs OAuth set up in Neon Auth; offer it in your summary rather than half-building it.
- In your summary say who can do what ("Anyone can sign up; members see their saved recipes"), without technical words.

Reference: https://neon.com/docs/auth/overview and https://neon.com/docs/reference/javascript-sdk
