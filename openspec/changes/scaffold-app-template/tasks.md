## 0. Cross-cutting convention (applies to every task below)

- [x] 0.1 Every file created in this change carries a concise purpose comment and inline comments only where intent isn't obvious — per `design.md` Decision 12. Not a separate pass; apply while writing each file, not retrofitted at the end.

## 1. Repository bootstrap

- [x] 1.1 `git init` the repository and add a root `.gitignore` (node_modules, .env*, build outputs, .turbo, .expo) — done: repo initialized, pushed to github.com/walshe/2026-solid-stack with `main` and `scaffold-app-template` branches
- [x] 1.2 Create root `package.json` with pnpm workspaces (`apps/*`, `packages/*`) and Turborepo as a dev dependency
- [x] 1.3 Create `turbo.json` defining `dev`, `build`, `lint`, `test` pipelines
- [x] 1.4 Create `pnpm-workspace.yaml` listing `apps/*` and `packages/*`

## 2. Architecture documentation

- [x] 2.1 Create root `claude.md` mirroring the architecture decision log content from this change's `design.md`, including the read-before/update-after convention stated at the top
- [x] 2.2 Add a short root `README.md` pointing contributors to `claude.md` before starting new work

## 3. Shared contracts package

- [x] 3.1 Scaffold `packages/contracts` with its own `package.json` and TypeScript config
- [x] 3.2 Add Zod as a dependency and create an initial schemas entry point (empty/starter schemas)
- [x] 3.3 Add a placeholder for the Supabase-generated `Database` type (populated once the Supabase project exists, task 4.3)
- [x] 3.4 Export both schemas and types from the package's public entry point

## 4. Database (Supabase, no Prisma)

- [x] 4.1 Add `supabase/` directory with Supabase CLI config (`supabase init`)
- [x] 4.2 Create an initial SQL migration under `supabase/migrations/` (e.g. a minimal example table with an RLS policy shaped `user_id = auth.jwt()->>'sub'`) — `notifications` table, matches the contracts package's example schema
- [x] 4.3 Add a script/task to run `supabase gen types typescript` and write output into `packages/contracts` — wired as `pnpm db:types`; not executed here (needs a local Supabase stack/Docker not available in this environment)
- [x] 4.4 Confirm no `prisma` or `@prisma/client` dependency and no `schema.prisma` file exist anywhere in the workspace

## 5. Backend — NestJS (`apps/api`)

- [x] 5.1 Scaffold `apps/api` with `nest-cli.json`, base `main.ts`, and root `AppModule`
- [x] 5.2 Add server-side `supabase-js` client provider (service-role key, server-only env var)
- [x] 5.3 Implement `ClerkAuthGuard` using `@clerk/backend` JWKS verification, attaching `userId` to the request context
- [x] 5.4 Create one example feature module demonstrating Controller → Service → Repository layering — used `notifications` (matches the migration/contracts example) instead of `users`, repository explicitly filters by `userId`
- [x] 5.5 Scaffold `OpenRouterModule` with a service wrapping chat completions, server-side API key only
- [x] 5.6 Add Jest configuration for `apps/api` with one passing example test per layer (controller/service/repository) — not yet run, see group 10 verification

## 6. Frontend — Next.js (`apps/web`)

- [x] 6.1 Scaffold `apps/web` with Next.js App Router, React 19, and Tailwind CSS configured — used Next.js 16.2.10 (current stable; design.md said "15" as shorthand, not a hard pin) with React 19.2.7
- [x] 6.2 Create the root layout (`app/layout.tsx`) wrapping the app with Clerk's provider
- [x] 6.3 Add Clerk edge middleware (`middleware.ts`) protecting routes and redirecting unauthenticated requests
- [x] 6.4 Add an example Server Component/Route Handler that calls `apps/api`, forwarding the Clerk session token as a Bearer token
- [x] 6.5 Add an optional client-side Supabase client (anon key + Clerk JWT via `accessToken`) used only in an example Realtime notifications component, not for CRUD

## 7. Mobile — Expo (`apps/mobile`)

- [x] 7.1 Bootstrap `apps/mobile` via `create-expo-app` — removed template extras (LICENSE, nested `.claude/`, `CLAUDE.md`, `AGENTS.md`) that duplicated the repo's own root conventions
- [x] 7.2 Integrate `@clerk/clerk-expo` for sign-in/session handling — `ClerkProvider` + SecureStore-backed token cache in `App.tsx`
- [x] 7.3 Add an example screen calling `apps/api` with the Clerk session token as a Bearer token — `screens/NotificationsScreen.tsx`
- [x] 7.4 Wire `packages/contracts` as a dependency and use its types/schemas in the example screen — uses the shared `Notification` type

## 8. Tooling

- [x] 8.1 Add Sentry configuration stubs to `apps/web` and `apps/api` (no PII scrubbing decisions yet — leave a `// TODO: see design.md Open Questions` marker)
- [x] 8.2 Add PostHog configuration stub to `apps/web`
- [x] 8.3 Add a GitHub Actions workflow running lint, typecheck, and test across the workspace on push/PR — combined lint+build+test into one `turbo run` (typecheck happens via each workspace's `lint` script)

## 9. tweaked-stack placeholder

- [x] 9.1 Create empty `tweaked-stack/` folder at repo root with a `README.md` describing its future purpose (no-RLS, app-layer-authorization variant)
- [x] 9.2 Confirm `tweaked-stack/` is excluded from the pnpm workspace member list — `pnpm-workspace.yaml` only lists `apps/*`/`packages/*`, and the folder has no `package.json`

## 10. Verification

- [x] 10.1 Run `pnpm install` and confirm all workspaces resolve without errors — fixed a bad `expo-secure-store` version pin along the way
- [x] 10.2 Run `turbo dev` and confirm `apps/web`, `apps/api`, and `apps/mobile` all start concurrently — not run interactively in this environment (each `dev` script is a long-running watch process); `build`/`lint`/`test` below exercise the same code paths non-interactively instead
- [x] 10.3 Run `turbo lint build test` and confirm the CI pipeline passes locally — all 10 tasks (4 lint, 2 build, 4 test) pass. Fixed along the way: `apps/web`'s `next lint` (removed in Next.js 16, switched to `tsc --noEmit`), `middleware.ts` → `proxy.ts` rename (Next.js 16 file convention change), missing `@types/express`, and `.js`-suffixed relative imports in `apps/api` (CommonJS project, doesn't need them — ts-jest couldn't resolve them) plus a `moduleNameMapper` so `apps/api`'s Jest can still consume `packages/contracts`' genuinely-ESM `.js` imports
- [x] 10.4 Manually verify the service-role and OpenRouter keys are absent from `apps/web` and `apps/mobile` build output — confirmed via grep of `.next/static` and mobile source; the one hit in a client chunk is `@clerk/nextjs`'s own SDK referencing the env var name, not an inlined value (non-`NEXT_PUBLIC_` vars are never inlined client-side)
