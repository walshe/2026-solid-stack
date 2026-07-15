// Exports SupabaseService for injection into feature repositories.
import { Global, Module } from "@nestjs/common";
import { SupabaseService } from "./supabase.service";

@Global() // one client instance across the whole app; repositories inject it directly
@Module({
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule {}
