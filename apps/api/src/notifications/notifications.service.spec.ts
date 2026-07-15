// Demonstrates the payoff of Decision 6's repository interface: the service is
// tested with a fake, no real Supabase client involved.
import { NotificationsService } from "./notifications.service";
import type { NotificationsRepository } from "./notifications.repository";

describe("NotificationsService", () => {
  it("delegates listing to the repository, scoped to the given user", async () => {
    const fakeRepo: NotificationsRepository = {
      findAllForUser: jest.fn().mockResolvedValue([]),
      create: jest.fn(),
    };
    const service = new NotificationsService(fakeRepo);

    await service.listForUser("user_123");

    expect(fakeRepo.findAllForUser).toHaveBeenCalledWith("user_123");
  });
});
