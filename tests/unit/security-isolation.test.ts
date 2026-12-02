import { describe, expect, it, vi } from "vitest";
import { assertOwnerAccess, AuthorizationError, hasAnyRole } from "@/services/authorization";
import { registerSchema, quickAddContactSchema } from "@/validation/schemas";
import type { SessionActor } from "@/lib/auth";

// Mock audit log so unit tests do not require a live PostgreSQL connection
vi.mock("@/services/audit", () => ({
  recordAuditLog: vi.fn().mockResolvedValue(undefined),
}));

const userA: SessionActor = {
  userId: "11111111-1111-1111-1111-111111111111",
  email: "usera@demo.local",
  fullName: "User A",
  roles: ["BUSINESS_PARTNER"],
  sessionId: "sess-a",
};

const userB: SessionActor = {
  userId: "22222222-2222-2222-2222-222222222222",
  email: "userb@demo.local",
  fullName: "User B",
  roles: ["BUSINESS_EXECUTIVE"],
  sessionId: "sess-b",
};

describe("Multi-User Authorization & Isolation Guards", () => {
  it("allows owner to access their own resource", async () => {
    await expect(
      assertOwnerAccess(userA, userA.userId, "Contact", "c-1")
    ).resolves.toBeUndefined();
  });

  it("blocks User A from accessing or modifying User B's private Contact/Opportunity", async () => {
    await expect(
      assertOwnerAccess(userA, userB.userId, "Contact", "c-2")
    ).rejects.toThrow(AuthorizationError);
  });

  it("enforces role checks for My Network access", () => {
    expect(hasAnyRole(userA, ["BUSINESS_PARTNER", "DELEGATED_COACH"])).toBe(true);
    expect(hasAnyRole(userB, ["BUSINESS_PARTNER", "DELEGATED_COACH"])).toBe(false);
  });

  it("validates registration and quick-add contact schemas strictly", () => {
    expect(
      registerSchema.safeParse({ email: "bad-email", password: "123", fullName: "A" }).success
    ).toBe(false);
    expect(
      quickAddContactSchema.safeParse({ displayName: "Budi", relationshipStrength: 6 }).success
    ).toBe(false);
    expect(
      quickAddContactSchema.safeParse({ displayName: "Budi", relationshipStrength: 4 }).success
    ).toBe(true);
  });
});
