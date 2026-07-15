// Verifies the same Bearer-token-forwarding contract apps/api's ClerkAuthGuard
// expects — if this breaks, every authenticated request from mobile silently fails.
import { apiFetch } from "./api";

describe("apiFetch", () => {
  it("forwards the token as a Bearer Authorization header", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await apiFetch("/notifications", "clerk-jwt");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/notifications",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer clerk-jwt" }),
      }),
    );
  });
});
