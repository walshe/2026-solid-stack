// Repository test: verifies the explicit user_id filter is actually applied —
// this is the defense-in-depth line from claude.md Decision 5, so it's worth
// asserting directly rather than trusting RLS alone.
import { SupabaseNotificationsRepository } from "./notifications.repository";
import type { SupabaseService } from "../supabase/supabase.service";

function fakeSupabaseService(rows: unknown[]) {
  const eq = jest.fn().mockReturnValue({
    order: jest.fn().mockResolvedValue({ data: rows, error: null }),
  });
  const select = jest.fn().mockReturnValue({ eq });
  const from = jest.fn().mockReturnValue({ select });
  return { client: { from } } as unknown as SupabaseService;
}

describe("SupabaseNotificationsRepository", () => {
  it("filters by user_id rather than returning every row", async () => {
    const supabase = fakeSupabaseService([]);
    const repo = new SupabaseNotificationsRepository(supabase);

    await repo.findAllForUser("user_123");

    expect(supabase.client.from).toHaveBeenCalledWith("notifications");
    const selectCall = (supabase.client.from as jest.Mock).mock.results[0].value;
    expect(selectCall.select).toHaveBeenCalled();
    const eqCall = selectCall.select.mock.results[0].value;
    expect(eqCall.eq).toHaveBeenCalledWith("user_id", "user_123");
  });
});
