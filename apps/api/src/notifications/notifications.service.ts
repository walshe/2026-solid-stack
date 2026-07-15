// Business logic layer — thin here since there's little to do beyond delegating,
// but this is where rules (rate limits, side effects, etc.) would live as the
// feature grows, kept separate from both HTTP concerns and data access.
import { Injectable } from "@nestjs/common";
import type { Notification } from "@repo/contracts";
import { NotificationsRepository } from "./notifications.repository";

@Injectable()
export class NotificationsService {
  constructor(private readonly notifications: NotificationsRepository) {}

  listForUser(userId: string): Promise<Notification[]> {
    return this.notifications.findAllForUser(userId);
  }

  create(userId: string, message: string): Promise<Notification> {
    return this.notifications.create(userId, message);
  }
}
