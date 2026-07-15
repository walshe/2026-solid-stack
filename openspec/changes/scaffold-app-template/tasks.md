## 0. Cross-cutting convention (applies to every task below)

- [ ] 0.1 Every file created in this change carries a concise purpose comment and inline comments only where intent isn't obvious — per `design.md` Decision 12. Not a separate pass; apply while writing each file, not retrofitted at the end.

## 1. Repository bootstrap

- [ ] 1.1 `git init` the repository and add a root `.gitignore` (node_modules, .env*, build outputs, .turbo, .expo)
- [ ] 1.2 Create root `package.json` with pnpm workspaces (`apps/*`, `packages/*`) and Turborepo as a dev dependency
- [ ] 1.3 Create `turbo.json` defining `dev`, `build`, `lint`, `test` pipelines
- [ ] 1.4 Create `pnpm-workspace.yaml` listing `apps/*` and `packages/*`

## 2. Architecture documentation

- [ ] 2.1 Create root `claude.md` mirroring the architecture decision log content from this change's `design.md`, including the read-before/update-after convention stated at the top
- [ ] 2.2 Add a short root `README.md` pointing contributors to `claude.md` before starting new work

## 3. Shared contracts package

- [ ] 3.1 Scaffold `packages/contracts` with its own `package.json` and TypeScript config
- [ ] 3.2 Add Zod as a dependency and create an initial schemas entry point (empty/starter schemas)
- [ ] 3.3 Add a placeholder for the Supabase-generated `Database` type (populated once the Supabase project exists, task 4.3)
- [ ] 3.4 Export both schemas and types from the package's public entry point

## 4. Database (Supabase, no Prisma)

- [ ] 4.1 Add `supabase/` directory with Supabase CLI config (`supabase init`)
- [ ] 4.2 Create an initial SQL migration under `supabase/migrations/` (e.g. a minimal example table with an RLS policy shaped `user_id = auth.jwt()->>'sub'`)
- [ ] 4.3 Add a script/task to run `supabase gen types typescript` and write output into `packages/contracts`
- [ ] 4.4 Confirm no `prisma` or `@prisma/client` dependency and no `schema.prisma` file exist anywhere in the workspace

## 5. Backend — NestJS (`apps/api`)

- [ ] 5.1 Scaffold `apps/api` with `nest-cli.json`, base `main.ts`, and root `AppModule`
- [ ] 5.2 Add server-side `supabase-js` client provider (service-role key, server-only env var)
- [ ] 5.3 Implement `ClerkAuthGuard` using `@clerk/backend` JWKS verification, attaching `userId` to the request context
- [ ] 5.4 Create one example feature module demonstrating Controller → Service → Repository layering (e.g. a `users` module) with the repository explicitly filtering by `userId`
- [ ] 5.5 Scaffold `OpenRouterModule` with a service wrapping chat completions, server-side API key only
- [ ] 5.6 Add Jest configuration for `apps/api` with one passing example test per layer (controller/service/repository)

## 6. Frontend — Next.js (`apps/web`)

- [ ] 6.1 Scaffold `apps/web` with Next.js 15 App Router, React 19, and Tailwind CSS configured
- [ ] 6.2 Create the root layout (`app/layout.tsx`) wrapping the app with Clerk's provider
- [ ] 6.3 Add Clerk edge middleware (`middleware.ts`) protecting routes and redirecting unauthenticated requests
- [ ] 6.4 Add an example Server Component/Route Handler that calls `apps/api`, forwarding the Clerk session token as a Bearer token
- [ ] 6.5 Add an optional client-side Supabase client (anon key + Clerk JWT via `accessToken`) used only in an example Realtime notifications component, not for CRUD

## 7. Mobile — Expo (`apps/mobile`)

- [ ] 7.1 Bootstrap `apps/mobile` via `create-expo-app`
- [ ] 7.2 Integrate `@clerk/clerk-expo` for sign-in/session handling
- [ ] 7.3 Add an example screen calling `apps/api` with the Clerk session token as a Bearer token
- [ ] 7.4 Wire `packages/contracts` as a dependency and use its types/schemas in the example screen

## 8. Tooling

- [ ] 8.1 Add Sentry configuration stubs to `apps/web` and `apps/api` (no PII scrubbing decisions yet — leave a `// TODO: see design.md Open Questions` marker)
- [ ] 8.2 Add PostHog configuration stub to `apps/web`
- [ ] 8.3 Add a GitHub Actions workflow running lint, typecheck, and test across the workspace on push/PR

## 9. tweaked-stack placeholder

- [ ] 9.1 Create empty `tweaked-stack/` folder at repo root with a `README.md` describing its future purpose (no-RLS, app-layer-authorization variant)
- [ ] 9.2 Confirm `tweaked-stack/` is excluded from the pnpm workspace member list

## 10. Verification

- [ ] 10.1 Run `pnpm install` and confirm all workspaces resolve without errors
- [ ] 10.2 Run `turbo dev` and confirm `apps/web`, `apps/api`, and `apps/mobile` all start concurrently
- [ ] 10.3 Run `turbo lint build test` and confirm the CI pipeline passes locally
- [ ] 10.4 Manually verify the service-role and OpenRouter keys are absent from `apps/web` and `apps/mobile` build output
