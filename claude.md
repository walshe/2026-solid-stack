> **This is the project's canonical, continuously-updated architecture decision log.** Read it before starting any new task. When a new architectural decision is made, append it here (What / Why / How) — this file should never fall behind the actual architecture.
>
> **OpenSpec changes**: a new change's `design.md` should reference this file for existing context rather than re-describing it, and should only capture decisions new to that change. `design.md` files are point-in-time snapshots scoped to their change (see `openspec/changes/*/design.md`) — they are not updated after implementation and are not a substitute for this file. Once a change lands, port any new decision from its `design.md` into this file as a new numbered entry below. OpenSpec itself has no built-in awareness of this file; the convention only holds if it's followed deliberately.

## Context

Greenfield project. No code or git history exists yet. The goal is a SOLID, end-to-end type-safe, edge-fast, AI-ready web + mobile template, decided deliberately up front rather than discovered ad hoc during feature work. A second, empty `tweaked-stack/` folder is reserved for a future variant that swaps the authorization model (see Decision 3) — it is out of scope for this change beyond a placeholder.

## Goals / Non-Goals

**Goals:**
- A monorepo that gives web, API, and mobile a single shared source of truth for types (`packages/contracts`).
- Authorization that is correct by default even on paths that bypass the backend entirely (direct-to-Supabase Realtime).
- A backend layering convention (Controller/Service/Repository) that's SOLID without being ceremonial.
- Every non-obvious architectural choice recorded here, with special attention to decisions that trade away a common default (e.g., dropping Prisma) so a future contributor understands what was given up and why.

**Non-Goals:**
- Full feature implementation — this change is scaffolding only.
- Building out `tweaked-stack/` — placeholder only.
- Production-grade deployment/infra configuration — CI skeleton only.
- Solving Sentry/PostHog PII scrubbing now — flagged as an open question, not resolved here.

## Decisions

### 1. Monorepo with a shared contracts package
**What:** Turborepo + pnpm workspaces with `apps/web`, `apps/api`, `apps/mobile`, and `packages/contracts`.
**Why:** "End-to-end type safety" across three independently-running processes (Next.js, NestJS, Expo) is only real if all three import the same generated types and validation schemas instead of hand-syncing them. A monorepo with a shared package is the only structure that makes that true.
**How:** `packages/contracts` holds Zod schemas (request/response validation, shared across web/api/mobile) and the Supabase-generated `Database` type (from `supabase gen types typescript`). Turborepo pipelines (`dev`, `build`, `lint`, `test`) run across all workspaces; `turbo dev` runs web + api + mobile concurrently in local development.

### 2. Clerk as the sole identity provider
**What:** Clerk handles all authentication (sessions, MFA, social login, orgs) across all three apps. Supabase Auth is not used at all.
**Why:** Clerk is a standalone identity provider, not a layer on top of Supabase Auth — using both would mean two competing user stores. Clerk was the explicit choice for auth; Supabase's role is reduced to database + realtime.
**How:** `apps/web` uses `@clerk/nextjs` edge middleware for route protection. `apps/api` uses a `ClerkAuthGuard` (via `@clerk/backend`, JWKS verification) that attaches `userId` to the Nest request context. `apps/mobile` uses `@clerk/clerk-expo`. All three obtain a Clerk session token and send it as a Bearer token to the Nest API.

### 3. Supabase Postgres with RLS enforced via Clerk JWTs (not app-code-only authorization)
**What:** Supabase Postgres is the database. Row Level Security policies are enforced using Clerk-issued JWTs, via Clerk's official Supabase third-party-auth integration (a Clerk JWT template shaped for Supabase, registered as a trusted issuer in the Supabase project).
**Why:** The deciding factor was the optional direct-to-Supabase Realtime path for browser/mobile (see Decision 5). On that path, NestJS is bypassed entirely — there is no service layer to enforce authorization. RLS is the *only* gate on that path, which makes it load-bearing, not just defense-in-depth. An app-only authorization model (checked in Nest) was considered and rejected for the *default* stack — it's exactly the model reserved for the `tweaked-stack/` placeholder instead, so it isn't lost, just deferred to a separate variant.
**How:** Example RLS policy shape: `user_id = auth.jwt()->>'sub'` (Clerk's user ID is the JWT `sub` claim). Policies are written per-table in SQL migrations (see Decision 4).

### 4. No Prisma — `supabase-js` for all database access
**What:** Prisma is deliberately excluded from this stack. All database access — server-side (NestJS repositories) and optional client-side (browser/mobile Realtime) — goes through `supabase-js`. Schema and migrations live as plain SQL files under `supabase/migrations/`, not a `schema.prisma` file. TypeScript types are generated from the live schema via `supabase gen types typescript` and land in `packages/contracts`.
**Why — this is the decision most likely to surprise someone expecting Prisma, so the reasoning is spelled out in full:**
- Prisma has no native concept of "the current request's user." Its client opens a connection with one fixed connection string. To make RLS apply through Prisma, every query would need to be wrapped in a transaction that manually runs `SET LOCAL request.jwt.claims = '...'` and `SET LOCAL role = 'authenticated'` before the query, faking per-request JWT context. This is real, workable, documented (Supabase publishes this exact pattern) — but it's hand-built infrastructure that has to be correct on every single query path, with no automatic enforcement if someone forgets it on a new repository method.
- `supabase-js` solves this natively: it attaches the caller's JWT to every request automatically (via its `accessToken` option / auth header), so Postgres RLS sees the right user with zero extra plumbing. Given Decision 3 already made RLS load-bearing for the Realtime path, removing the "easy to get wrong" version of RLS-through-an-ORM for the *rest* of the app was a deliberate consistency choice, not just a simplification for its own sake.
- Prisma's query engine does not run at the edge without Prisma Accelerate/Data Proxy (an added paid dependency). `supabase-js` is edge-compatible natively, which matters since "edge-fast" is a stated goal.
**What's given up by dropping Prisma (the "what's at stake" the user asked to have documented):**
- No `schema.prisma` as a single declarative source of truth for the data model, and no Prisma Migrate workflow (`prisma migrate dev`, auto-generated migration diffs). Schema changes are hand-written SQL migrations applied via the Supabase CLI — more manual, more error-prone for complex schema changes, no compile-time model relations the way Prisma's generated client provides.
- `supabase-js`'s query builder (PostgREST-based) is less expressive than Prisma for complex joins, nested writes, and transactions. Complex reporting/aggregation queries may need raw SQL via Supabase's `rpc()` (calling a Postgres function) rather than a fluent query builder.
- Losing Prisma's generated client means type safety for queries now depends entirely on keeping the generated `Database` type in `packages/contracts` in sync with the live schema — if someone changes the schema and forgets to regenerate types, drift is silent until runtime.
**How:** Two trust levels of `supabase-js` client (see Decision 5).

### 5. Two trust levels of Supabase client
**What:**
1. **Server-side** (inside NestJS repositories): `supabase-js` configured with a service-role or scoped key. Repositories still explicitly filter by `userId` in code even though RLS also applies — defense in depth, not reliance on a single layer.
2. **Browser/mobile-side** (optional, only where a feature needs it): `supabase-js` configured with the public anon key, with the user's Clerk JWT injected via the `accessToken` callback. Used *only* for direct Supabase Realtime subscriptions (e.g., live notifications) — never for general CRUD, which always goes through Nest.
**Why:** Server-side code is trusted and already sits behind the Clerk guard, so it can use a privileged key with RLS as a backstop. Client-side code is untrusted by definition, so it only ever gets the anon key plus the user's own JWT, and RLS is the sole authorization mechanism for whatever that key can see.
**How — hard security rule:** The service-role key must never be exposed to the web or mobile client bundle. It is a server-only environment variable, never prefixed `NEXT_PUBLIC_` or bundled into the Expo app.

### 6. NestJS layering: thin Controller → Service → Repository, one repository per aggregate
**What:** Each feature module has a Controller (routing + DTO validation via shared Zod schemas), a Service (business logic), and a Repository (data access, wraps `supabase-js`). Repositories are one per module/aggregate (e.g., `UsersRepository`, `NotificationsRepository`) — not one per database table, and not a generic repository-factory abstraction.
**Why:** Services depending on a repository interface (rather than importing `supabase-js` directly) satisfies Dependency Inversion and keeps services testable without a real database. But the brief was explicit: don't over-engineer this. A generic repository-per-table abstraction adds files without adding real flexibility given there's exactly one data store.
**How:** Repository interfaces defined per module, injected via Nest's DI container; concrete implementations wrap `supabase-js` calls.

### 7. OpenRouter module for LLM orchestration
**What:** A dedicated `OpenRouterModule` in `apps/api`, called only from Services, never exposed directly to a controller route that passes through arbitrary client input unchecked.
**Why:** Centralizes LLM calls and the OpenRouter API key server-side only — the key must never reach web or mobile bundles.
**How:** A skeleton module + service wrapping OpenRouter's chat completion API, ready for feature-specific services to call.

### 8. Next.js (App Router, React 19) for the web frontend
**What:** Next.js 15 with App Router, React 19, Tailwind CSS.
**Why:**
- Clerk's edge middleware runs route protection at the edge — this is the actual "edge-fast" piece of the stack, not a general claim about all requests being edge-fast (data access still runs on Node, per Decision 4/5).
- React Server Components keep secrets and API-calling logic out of the client bundle — smaller attack surface, smaller JS payload, since server components can call Nest server-side without shipping that code to the browser.
- Clerk, Sentry, and PostHog all ship App-Router-specific first-party integrations, more mature than their support for other meta-frameworks.
- **Honest cost:** the RSC server/client component boundary (`"use client"` discipline) is genuine added complexity — a deliberate trade for the above, not free simplicity.
**How:** Server Components / Route Handlers call the Nest API server-side, forwarding the Clerk session token as a Bearer token.

### 9. React Native via Expo for mobile
**What:** A simple Expo-bootstrapped app (not bare React Native CLI).
**Why:** Fastest path to a running app, first-class Clerk support (`@clerk/clerk-expo`), and EAS build/deploy available later without hand-editing native iOS/Android project files.
**How:** Mobile shares `packages/contracts` (types + Zod schemas) and the same Clerk-JWT-to-Nest Bearer-token calling pattern as web. **What is not shared:** UI components — React Native doesn't render Next.js's DOM-based components, so mobile has its own screens. Stated explicitly so no one expects component-level code sharing that doesn't exist.

### 10. Tooling: Sentry, PostHog, Jest, GitHub Actions
**What:** Sentry for error tracking, PostHog for analytics, Jest for testing, GitHub Actions for CI/CD — configuration stubs in this change, not full instrumentation.
**Why:** Named as required tooling in the original brief.
**How:** Minimal config files wired into the workspace; actual event instrumentation is feature work, out of scope here.
**Flag:** Clerk user data will flow through both Sentry (error context) and PostHog (analytics events). PII scrubbing/config is not solved in this change — see Open Questions.

### 11. `tweaked-stack/` placeholder
**What:** An empty top-level folder with a short README stating its future purpose: a variant that drops Supabase RLS (Decision 3) in favor of authorization enforced entirely in application code.
**Why:** Keeps the future experiment from colliding with or complicating this stack's decisions, without losing the intent to eventually build it.
**How:** Folder + README only, no code, in this change.

### 12. Code commenting convention
**What:** Every file across `apps/web`, `apps/api`, `apps/mobile`, and `packages/contracts` SHALL carry concise, non-verbose comments sufficient for a developer unfamiliar with that part of the stack (frontend or backend) to understand what a file/module/function is doing without reading implementation line-by-line.
**Why:** The stack deliberately spans several unfamiliar-to-each-other worlds (RSC vs. Nest DI vs. Expo vs. RLS-bearing SQL). A backend developer skimming `apps/web` or a frontend developer skimming `apps/api` shouldn't need to reverse-engineer intent from scratch. This is a project-specific convention that overrides a general "avoid comments" default — it's deliberately chosen for this codebase's cross-discipline audience, not a universal rule.
**How:**
- One short purpose comment per file/module (what it's for, not a restatement of its filename).
- Inline comments only where intent isn't obvious from naming (e.g. why a repository wraps a query in a specific way, why a middleware order matters, why an RLS-dependent code path exists).
- No comment blocks that just narrate what the next line of code already says.
- Applies to boilerplate generated in this change too — scaffolded files should model the convention from the start, not have it retrofitted later.

## Risks / Trade-offs

- **[Risk] RLS policy bug silently exposes data on the Realtime path, where Nest can't catch it.** → Mitigation: RLS policies get the same review rigor as backend authorization code; the server-side repository layer's own `userId` filtering (Decision 5) means the Nest-mediated path fails closed even if a policy is wrong — only the direct-Realtime path is fully exposed to RLS correctness.
- **[Risk] Service-role key leaks into a client bundle.** → Mitigation: hard convention (Decision 5) — never `NEXT_PUBLIC_`-prefixed, never referenced in `apps/web`/`apps/mobile` source, enforced by code review / eventually a lint rule.
- **[Risk] Schema/type drift since there's no Prisma-generated client tying schema to types automatically.** → Mitigation: `supabase gen types typescript` should run as part of the migration workflow (documented as a task), not as an afterthought.
- **[Risk] Two backend processes (Next.js + Nest) add local-dev and deployment overhead.** → Mitigation: Turborepo's `dev` pipeline runs both with one command; this is an accepted, deliberate cost of choosing Nest for SOLID structure over folding everything into Next.js Route Handlers.
- **[Trade-off] Complex queries are harder without Prisma's query builder.** → Accepted; use Postgres functions via `supabase-js`'s `rpc()` for anything beyond straightforward CRUD.

## Migration Plan

No existing system to migrate from — this is the initial scaffold. Rollout order:
1. `git init` the repository.
2. Scaffold the Turborepo/pnpm workspace and empty app/package directories.
3. Add `tweaked-stack/README.md` placeholder.
4. Bootstrap each app (`apps/web`, `apps/api`, `apps/mobile`) with minimal boilerplate and the config files listed in tasks.md.
5. Wire `packages/contracts` and have all three apps import from it.
6. Add CI skeleton (GitHub Actions) running lint/typecheck/test across the workspace.

Rollback: since no prior state exists, "rollback" is simply not merging/reverting the initial commits — there is no production system at risk.

## Open Questions

- PII scrubbing configuration for Sentry and PostHog given Clerk user data flows through both — needs a deliberate pass, not solved in this change.
- Connection pooling strategy for the server-side `supabase-js` client under concurrent load (Supabase's connection pooler / PgBouncer) — not addressed in this scaffold.
- Whether/when `tweaked-stack/` moves from placeholder to actual implementation.
- EAS build credentials and app-store-specific mobile configuration are not set up in this change.
- **Future direction, deliberately deferred**: `apps/web` and `apps/mobile` currently duplicate feature logic (see `notifications`) because each app's own data-fetching/token-forwarding code was written independently. The intended fix, once a second real feature exists, is a shared logic/hooks package (e.g. `packages/features`) exporting data hooks + the Zod schemas already in `packages/contracts` — shared data/validation/auth-contract logic only, never screens, navigation, or presentation, so web and mobile stay free to diverge in flow/UX. Not building this yet: with only one example (`notifications`), the right shape of a shared hook (loading/error state, optimistic updates, Realtime or not) isn't known — one data point is premature-abstraction risk, not evidence. Revisit when a second feature lands.
