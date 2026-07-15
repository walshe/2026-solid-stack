// Wires the interface to its Supabase-backed implementation — this is the one
// place that decision is made, so swapping implementations (e.g. for tests) never
// touches the Service or Controller.
import { Module } from "@nestjs/common";
import { NotificationsController } from "./notifications.controller";
import { NotificationsService } from "./notifications.service";
import { NotificationsRepository, SupabaseNotificationsRepository } from "./notifications.repository";

@Module({
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    { provide: NotificationsRepository, useClass: SupabaseNotificationsRepository },
  ],
})
export class NotificationsModule {}
