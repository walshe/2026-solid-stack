// Guards the Decision 5 security rule directly: this factory must only ever
// wire up the anon key, never a service-role key, and must forward whatever
// token the caller supplies via the accessToken callback.
import { describe, expect, it, vi } from "vitest";
import { createBrowserSupabaseClient } from "./supabase-browser";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}));

describe("createBrowserSupabaseClient", () => {
  it("uses the anon key, not a service-role key, and forwards the token", async () => {
    const { createClient } = await import("@supabase/supabase-js");
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const getToken = vi.fn().mockResolvedValue("clerk-jwt");
    createBrowserSupabaseClient(getToken);

    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "anon-key",
      expect.objectContaining({ accessToken: expect.any(Function) }),
    );

    const options = vi.mocked(createClient).mock.calls[0][2] as {
      accessToken: () => Promise<string>;
    };
    await expect(options.accessToken()).resolves.toBe("clerk-jwt");
  });
});
