// Repository interface (Dependency Inversion — services depend on this, not on
// Supabase directly, so a test double can stand in for it). One repository for
// this module's whole aggregate, not one per table (see claude.md, Decision 6).
import { Injectable } from "@nestjs/common";
import type { Notification } from "@repo/contracts";
import { SupabaseService } from "../supabase/supabase.service";

export abstract class NotificationsRepository {
  abstract findAllForUser(userId: string): Promise<Notification[]>;
  abstract create(userId: string, message: string): Promise<Notification>;
}

@Injectable()
export class SupabaseNotificationsRepository implements NotificationsRepository {
  constructor(private readonly supabase: SupabaseService) {}

  // Explicit user_id filter here is the defense-in-depth layer — RLS also
  // enforces this at the database level, but this code shouldn't rely on that alone.
  async findAllForUser(userId: string): Promise<Notification[]> {
    const { data, error } = await this.supabase.client
      .from("notifications")
      .select("id, user_id, message, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map(toNotification);
  }

  async create(userId: string, message: string): Promise<Notification> {
    const { data, error } = await this.supabase.client
      .from("notifications")
      .insert({ user_id: userId, message })
      .select("id, user_id, message, created_at")
      .single();

    if (error) throw error;
    return toNotification(data);
  }
}

function toNotification(row: {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
}): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    message: row.message,
    createdAt: row.created_at,
  };
}
