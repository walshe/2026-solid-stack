## ADDED Requirements

### Requirement: Clerk as sole identity provider
The system SHALL use Clerk as the only identity provider across `apps/web`, `apps/api`, and `apps/mobile`. Supabase Auth SHALL NOT be used for authentication.

#### Scenario: No Supabase Auth usage
- **WHEN** the codebase is searched for Supabase Auth client usage (`supabase.auth.*` sign-in/sign-up flows)
- **THEN** no such usage exists outside of the Clerk-issued-JWT verification path

### Requirement: Web route protection via edge middleware
`apps/web` SHALL protect routes using Clerk middleware running at the edge, redirecting unauthenticated requests before they reach page rendering.

#### Scenario: Unauthenticated request to a protected route
- **WHEN** an unauthenticated browser requests a protected route in `apps/web`
- **THEN** Clerk edge middleware redirects the request to the sign-in flow before any page or server component renders

### Requirement: API route protection via Clerk guard
`apps/api` SHALL verify incoming Clerk JWTs via a guard using JWKS verification (`@clerk/backend`), and SHALL attach the authenticated `userId` to the request context for downstream handlers.

#### Scenario: Request with a valid Clerk JWT
- **WHEN** a request to a protected `apps/api` endpoint includes a valid Clerk JWT as a Bearer token
- **THEN** the guard verifies the token, allows the request, and the resolved `userId` is available to the controller/service handling it

#### Scenario: Request with a missing or invalid JWT
- **WHEN** a request to a protected `apps/api` endpoint has a missing or invalid Bearer token
- **THEN** the guard rejects the request before it reaches the controller's business logic

### Requirement: Mobile authentication
`apps/mobile` SHALL use `@clerk/clerk-expo` to obtain a Clerk session and SHALL send the session token as a Bearer token when calling `apps/api`.

#### Scenario: Mobile app calls the API while authenticated
- **WHEN** the mobile app makes a request to `apps/api` after a successful Clerk sign-in
- **THEN** the request includes the Clerk session token as a Bearer token in the Authorization header

### Requirement: Clerk-to-Supabase JWT compatibility
Clerk SHALL be configured with a JWT template shaped for Supabase's third-party-auth integration, so tokens issued by Clerk are accepted by Supabase Postgres for Row Level Security evaluation.

#### Scenario: Clerk JWT accepted by Supabase for RLS
- **WHEN** a Clerk-issued JWT (using the Supabase-compatible template) is presented to Supabase Postgres
- **THEN** Postgres accepts the token as a trusted issuer and RLS policies can read its claims (e.g. `auth.jwt()->>'sub'`)
