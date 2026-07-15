"use client";

// The one deliberate exception to "always go through apps/api" — subscribes
// directly to Postgres changes via Supabase Realtime. RLS (claude.md, Decision 3)
// is the ONLY thing preventing this from leaking other users' notifications,
// since Nest never sees this traffic.
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import type { Notification } from "@repo/contracts";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";

export function NotificationsRealtime() {
  const { getToken } = useAuth();
  const [latest, setLatest] = useState<Notification | null>(null);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient(getToken);
    const channel = supabase
      .channel("notifications-inserts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          const row = payload.new as {
            id: string;
            user_id: string;
            message: string;
            created_at: string;
          };
          setLatest({ id: row.id, userId: row.user_id, message: row.message, createdAt: row.created_at });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [getToken]);

  if (!latest) return null;
  return <p className="mt-4 text-sm text-gray-500">Live: {latest.message}</p>;
}
