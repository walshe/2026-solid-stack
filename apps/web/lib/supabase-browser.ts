// Client-side Supabase client — anon key + the user's Clerk JWT, NEVER the
// service-role key. Use this ONLY for Realtime subscriptions (see claude.md,
// Decision 5). All normal reads/writes go through apps/api via lib/api.ts instead.
import { createClient } from "@supabase/supabase-js";

export function createBrowserSupabaseClient(getToken: () => Promise<string | null>) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { accessToken: async () => (await getToken()) ?? "" },
  );
}
