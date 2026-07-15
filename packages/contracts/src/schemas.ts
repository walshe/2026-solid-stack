// Shared Zod schemas — the single source of truth for request/response shapes
// across apps/web, apps/api, and apps/mobile. Add one schema per resource here
// as features are built; this file starts empty except for a worked example.
import { z } from "zod";

// Example resource used by the notifications Realtime example (see
// apps/web's client-side Supabase usage and the `notifications` table
// migration under supabase/migrations/).
export const notificationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string(), // Clerk user id (JWT `sub` claim), not a Supabase auth id
  message: z.string(),
  createdAt: z.string().datetime(),
});

export type Notification = z.infer<typeof notificationSchema>;

// What a client is allowed to send when creating one — userId/id/createdAt are
// server-assigned, never trusted from the request body.
export const createNotificationSchema = notificationSchema.pick({ message: true });

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
