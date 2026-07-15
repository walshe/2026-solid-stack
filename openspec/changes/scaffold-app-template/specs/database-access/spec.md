## ADDED Requirements

### Requirement: No Prisma dependency
The codebase SHALL NOT depend on Prisma. All database access SHALL go through `supabase-js`.

#### Scenario: Prisma absent from dependencies
- **WHEN** any workspace's `package.json` dependencies are inspected
- **THEN** no package named `prisma` or `@prisma/client` is present, and no `schema.prisma` file exists in the repository

### Requirement: RLS enforced via Clerk JWT claims
Database tables containing user-owned data SHALL have Row Level Security enabled, with policies that authorize access based on the Clerk user ID present in the JWT (`auth.jwt()->>'sub'`).

#### Scenario: RLS policy scopes rows to the owning user
- **WHEN** a query is executed against a user-owned table using a Supabase client carrying a given user's Clerk JWT
- **THEN** only rows where the row's owner claim matches that user's JWT `sub` claim are returned

### Requirement: Server-side Supabase client with defense-in-depth filtering
`apps/api` repositories SHALL use a server-side `supabase-js` client (service-role or scoped key) and SHALL additionally filter queries explicitly by `userId` in code, rather than relying on RLS alone.

#### Scenario: Repository query includes explicit user filter
- **WHEN** a repository method in `apps/api` queries user-owned data
- **THEN** the query includes an explicit filter on the authenticated `userId`, independent of whatever RLS policy also applies

### Requirement: Client-side Supabase access restricted to Realtime
Where `apps/web` or `apps/mobile` hold a browser/mobile-side `supabase-js` client, it SHALL be configured with the public anon key plus the user's Clerk JWT (via the `accessToken` option), and SHALL be used only for Realtime subscriptions — not general CRUD.

#### Scenario: Client-side Supabase client used for a Realtime subscription
- **WHEN** `apps/web` or `apps/mobile` subscribes to a Postgres changes channel via a client-side Supabase client
- **THEN** the client is configured with the anon key and the current user's Clerk JWT, and no client-side code performs direct insert/update/delete CRUD through this client

### Requirement: Service-role key never reaches client bundles
The Supabase service-role key SHALL only be referenced in server-side code (`apps/api`) and SHALL NOT be exposed via any client-bundled environment variable or included in `apps/web` or `apps/mobile` client-side source.

#### Scenario: Service-role key absent from client bundle
- **WHEN** the built `apps/web` client bundle or the `apps/mobile` app bundle is inspected for environment variable references
- **THEN** the Supabase service-role key is not present; only the anon key and public Supabase URL appear in client-side configuration

### Requirement: Schema managed via SQL migrations with generated types
Database schema changes SHALL be defined as SQL migration files under `supabase/migrations/`, applied via the Supabase CLI, with TypeScript types regenerated (`supabase gen types typescript`) into `packages/contracts` after each schema change.

#### Scenario: Schema change produces a migration and regenerated types
- **WHEN** a table or column is added or changed
- **THEN** a corresponding SQL file exists under `supabase/migrations/` and the `Database` type in `packages/contracts` reflects the change
