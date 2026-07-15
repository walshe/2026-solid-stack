// Server-side Supabase client (service-role key). RLS still applies to every
// query as a backstop, but repositories must filter by userId explicitly —
// this key can see every row, so the code layer is the primary gate here.
// NEVER expose SUPABASE_SERVICE_ROLE_KEY to apps/web or apps/mobile.
import { Injectable } from "@nestjs/common";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceRoleKey) {
      throw new Error(
        "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (server-side only, see .env.example)",
      );
    }
    this.client = createClient(url, serviceRoleKey);
  }
}
