// Routing + DTO validation only — no Supabase import here, business logic and
// data access are the Service/Repository's job (see claude.md, Decision 6).
import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { createNotificationSchema } from "@repo/contracts";
import { ClerkAuthGuard, type AuthenticatedRequest } from "../auth/clerk-auth.guard";
import { NotificationsService } from "./notifications.service";

@Controller("notifications")
@UseGuards(ClerkAuthGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.notifications.listForUser(req.userId);
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const { message } = createNotificationSchema.parse(body);
    return this.notifications.create(req.userId, message);
  }
}
