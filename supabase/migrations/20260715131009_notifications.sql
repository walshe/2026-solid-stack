-- Example table demonstrating the RLS-via-Clerk-JWT pattern (see claude.md, Decision 3).
-- Every user-owned table should follow this shape: a user_id column storing the
-- Clerk user id, RLS enabled, and a policy comparing user_id to the JWT's `sub` claim.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null, -- Clerk user id (JWT `sub`), not a Supabase auth id
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

-- Clerk's JWT `sub` claim is the source of truth for "who is asking" — this
-- policy is what makes the browser-side Realtime path (apps/web, apps/mobile)
-- safe even though NestJS never sees that traffic.
create policy "notifications_owner_select"
  on public.notifications
  for select
  using (user_id = (auth.jwt() ->> 'sub'));

create policy "notifications_owner_insert"
  on public.notifications
  for insert
  with check (user_id = (auth.jwt() ->> 'sub'));
