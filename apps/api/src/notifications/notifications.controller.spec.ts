// Controller test: only checks routing/validation wiring, not business logic
// or data access — those belong to the Service and Repository tests.
import { NotificationsController } from "./notifications.controller";
import type { NotificationsService } from "./notifications.service";
import type { AuthenticatedRequest } from "../auth/clerk-auth.guard";

describe("NotificationsController", () => {
  it("rejects a create body missing the required message field", () => {
    const fakeService = { create: jest.fn() } as unknown as NotificationsService;
    const controller = new NotificationsController(fakeService);
    const req = { userId: "user_123" } as AuthenticatedRequest;

    expect(() => controller.create(req, {})).toThrow();
    expect(fakeService.create).not.toHaveBeenCalled();
  });
});
