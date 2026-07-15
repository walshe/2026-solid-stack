// Server Component example: fetches through apps/api (never Supabase directly)
// using the Bearer-token pattern from lib/api.ts. This is the default data-access
// path — see NotificationsRealtime below for the deliberately separate exception.
import type { Notification } from "@repo/contracts";
import { apiFetch } from "@/lib/api";
import { NotificationsRealtime } from "@/app/notifications-realtime";

export default async function Home() {
  const res = await apiFetch("/notifications");
  const notifications: Notification[] = res.ok ? await res.json() : [];

  return (
    <main className="p-8">
      <h1 className="text-xl font-semibold">Notifications</h1>
      <ul className="mt-4 space-y-1">
        {notifications.map((n) => (
          <li key={n.id}>{n.message}</li>
        ))}
      </ul>
      <NotificationsRealtime />
    </main>
  );
}
