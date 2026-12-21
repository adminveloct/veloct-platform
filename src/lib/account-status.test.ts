import { describe, expect, it } from "vitest";
import { canStartSession } from "./account-status";

describe("canStartSession", () => {
  it("allows an active employee", async () => {
    await expect(
      canStartSession("u1", async () => ({ status: "active" })),
    ).resolves.toBe(true);
  });

  it("blocks an inactive employee", async () => {
    await expect(
      canStartSession("u1", async () => ({ status: "inactive" })),
    ).resolves.toBe(false);
  });

  it("allows an account without employee data", async () => {
    await expect(canStartSession("u1", async () => null)).resolves.toBe(true);
  });
});
