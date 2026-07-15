import { Module } from "@nestjs/common";
import { SupabaseModule } from "./supabase/supabase.module";
import { OpenRouterModule } from "./openrouter/openrouter.module";
import { NotificationsModule } from "./notifications/notifications.module";

@Module({
  imports: [SupabaseModule, OpenRouterModule, NotificationsModule],
})
export class AppModule {}
