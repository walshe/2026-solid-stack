# tweaked-stack (placeholder)

Reserved for a future variant of this template that swaps the authorization model:

- The main workspace (`apps/`, `packages/`) enforces authorization primarily via Supabase Row Level Security, keyed to Clerk-issued JWTs (see the root [`claude.md`](../claude.md), Decision 3).
- This variant will instead drop RLS and put the app itself in charge of deciding which users can query which data — authorization enforced entirely in code (NestJS services/repositories), not in Postgres policies.

Not implemented yet. Deliberately empty and excluded from the pnpm workspace (see root `pnpm-workspace.yaml`) so it doesn't interfere with the main stack.
