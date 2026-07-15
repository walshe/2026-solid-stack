// Same Bearer-token pattern as apps/web/lib/api.ts — mobile calls apps/api
// directly (no server-side proxy layer here), forwarding the Clerk session token.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

export async function apiFetch(
  path: string,
  token: string | null,
  init?: RequestInit,
) {
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}
