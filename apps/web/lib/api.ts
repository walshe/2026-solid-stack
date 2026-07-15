// Server-only helper for calling apps/api. Forwards the current Clerk session
// as a Bearer token — this must only be imported from Server Components/Route
// Handlers, never from a "use client" file (the API base URL can stay private).
import { auth } from "@clerk/nextjs/server";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

export async function apiFetch(path: string, init?: RequestInit) {
  const { getToken } = await auth();
  const token = await getToken();

  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}
