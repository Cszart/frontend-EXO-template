# Authentication and access

EXO uses email and password to sign in. The NextAuth Credentials provider calls Nest from the server and validates the response before issuing an encrypted session cookie. The signup form sends the password the user chose and attempts sign-in after registration succeeds. Google, Facebook, wallet sign-in, and password recovery require working backend contracts before they can be enabled.

## Frontend and API contract

- `POST /auth/signup` accepts `email`, `password`, `name`, `username`, and optional `image`. New accounts have no privileged grants. The server hashes passwords and applies the length limits.
- `POST /auth/login` returns HTTP 200 with `{ status: 200, data }`. The data contains `id` (a positive number), `email`, `name`, `image` (which may be empty), `roles`, `permissions`, `accessToken`, and `accessTokenExpiresAt` (Unix milliseconds).
- `GET /auth/me` returns the same identity fields from current database assignments. Its response omits the token and expiry fields.
- The browser session contains the account fields, effective grants, and expiry. The bearer stays inside the encrypted cookie and is read by the Next.js server when calling Nest through the allowlisted `/api/backend` routes.

## Access rules

Add application page rules in `auth/accessPolicy.ts`. `withPageAccess` reads the session with `getServerSession`, passes it to the app, and redirects before rendering a protected page. Sidebar links use the same rule. `<AuthGuard>` checks current claims when the page is mounted, and `<Can>` uses those claims to show an individual control. Pass only allowed actions into `SimpleTable`.

The shared predicate accepts role and permission conditions. Set `match: 'all'` when every condition is required, as with viewing and editing an existing email template.

The email templates list requires view access. Opening an existing template in the editor and saving changes both require view and edit access. The new template editor requires only create access.

| Account | Default access |
| --- | --- |
| Admin | All settings and email template operations, including role assignments and catalog changes |
| Moderator | Read users, roles, permissions, and email templates |
| User or newly registered account | Dashboard, with additional access only through assigned grants |
| Account with `user:management:view` alone | Users link and page, with read-only controls |

Direct grants are scoped to the resource and action. Catalog edits and role changes require an administrator. Delegated user editors and deleters cannot modify administrator profiles. Profile updates preserve assigned roles and direct grants. Role changes use numeric role IDs and add or remove one assignment per request.

Nest reads current assignments for each protected request. The frontend refreshes grants on server page loads, tab focus, and every 30 seconds while signed in. A 401 ends the session and returns the user to sign-in with a safe internal destination. A 403 shows the denied page and keeps the session. The NextAuth session expires at the backend token deadline. Users sign in again after expiry.

## Rollout

1. Configure the frontend's server-only `API_BASE_URL` in place of `NEXT_PUBLIC_API`, set `NEXTAUTH_URL` to the frontend's public URL, and use a unique `NEXTAUTH_SECRET`. Set a separate `JWT_SECRET` in Nest. Rotate any in-use secrets that previously appeared in a tracked environment example.
2. Release matching frontend and backend revisions together. The frontend depends on the login response's expiry and the `GET /auth/me` endpoint.
3. In the target environment, verify sign-in with an authorized account, a signed-in denial that preserves the session, and sign-out. Local verification is complete. These checks are pending in the deployed environment.

## Verification

`npm run test:auth` starts Next.js on loopback port 3100 and an isolated HTTP fixture, then runs the credentials and access specs in Cypress. Install the Cypress binary with `npx cypress install` if needed. The fixture serves admin, moderator, user, and direct-grant accounts and covers successful sign-in, signup, signed-out failures, live UI changes, email editor grants, and the 401/403 distinction. The backend's `npm run test:e2e` covers live grants, profile protection, write validation, assignment changes, and expiry against a local PostgreSQL database.
