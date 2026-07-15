# 2026 Solid Stack

A SOLID, end-to-end type-safe, edge-fast, AI-ready web + mobile template.

**Read [`claude.md`](./claude.md) before starting any new task.** It's the architecture decision log — every non-obvious choice (why Clerk owns auth, why there's no Prisma, why RLS is load-bearing, why Next.js) is documented there with What/Why/How. Update it when you make a new architectural decision.

## Workspace layout

```
apps/
  web/       Next.js 15 (App Router, React 19, Tailwind)
  api/       NestJS — the backend API (Controller/Service/Repository)
  mobile/    React Native (Expo)
packages/
  contracts/ Shared Zod schemas + Supabase-generated types
supabase/    SQL migrations (schema source of truth — no Prisma)
tweaked-stack/  Empty placeholder for a future no-RLS variant — see its README
```

## Getting started

```
pnpm install
pnpm dev   # runs web + api + mobile concurrently via Turborepo
```
