import { describe, expect, it } from "vitest";
import {
  registerSchema,
  adminCreateUserSchema,
  adminApproveUserSchema,
  adminRejectUserSchema,
  adminUpdateUserSchema,
  leaderNominateUserSchema,
} from "@/validation/schemas";
import {
  assertNoHierarchyCycleTx,
  generateReferralCodeCandidate,
} from "@/services/user-hierarchy";

describe("Owner Approval & Mandatory Leader/Upline Validation", () => {
  it("blocks open registration without leaderCode or inviteToken", () => {
    const res = registerSchema.safeParse({
      email: "newuser@example.com",
      password: "Password123!",
      fullName: "Calon Partner",
    });
    expect(res.success).toBe(false);
  });

  it("allows registration when leaderCode is provided", () => {
    const res = registerSchema.safeParse({
      email: "newuser@example.com",
      password: "Password123!",
      fullName: "Calon Partner",
      leaderCode: "PG-7K4M9Q",
    });
    expect(res.success).toBe(true);
  });

  it("allows registration when Owner inviteToken is provided", () => {
    const res = registerSchema.safeParse({
      email: "newuser@example.com",
      password: "Password123!",
      fullName: "Calon Partner",
      inviteToken: "abc123token",
    });
    expect(res.success).toBe(true);
  });

  it("requires explicit uplineId when Owner creates or approves a user", () => {
    expect(
      adminCreateUserSchema.safeParse({
        fullName: "Budi",
        email: "budi@example.com",
        password: "Password123!",
        role: "BUSINESS_EXECUTIVE",
      }).success
    ).toBe(false);

    expect(
      adminCreateUserSchema.safeParse({
        fullName: "Budi",
        email: "budi@example.com",
        password: "Password123!",
        role: "BUSINESS_EXECUTIVE",
        uplineId: "11111111-1111-4111-8111-111111111111",
      }).success
    ).toBe(true);

    expect(
      adminApproveUserSchema.safeParse({
        role: "PROSPECTIVE_PARTNER",
      }).success
    ).toBe(false);

    expect(
      adminApproveUserSchema.safeParse({
        uplineId: "11111111-1111-4111-8111-111111111111",
        role: "BUSINESS_EXECUTIVE",
      }).success
    ).toBe(true);
  });

  it("requires rejection reason and validates leader nomination schema", () => {
    expect(adminRejectUserSchema.safeParse({ reason: "" }).success).toBe(false);
    expect(adminRejectUserSchema.safeParse({ reason: "Data belum sesuai" }).success).toBe(true);

    expect(
      leaderNominateUserSchema.safeParse({
        fullName: "Siti Rahma",
        email: "siti@example.com",
        password: "Password123!",
        intendedRole: "PROSPECTIVE_PARTNER",
      }).success
    ).toBe(true);

    expect(
      adminUpdateUserSchema.safeParse({
        email: "not-an-email",
      }).success
    ).toBe(false);

    expect(
      adminUpdateUserSchema.safeParse({
        email: "tim.baru@example.com",
        newPassword: "123",
      }).success
    ).toBe(false);

    expect(
      adminUpdateUserSchema.safeParse({
        email: "tim.baru@example.com",
        newPassword: "PasswordBaru123!",
      }).success
    ).toBe(true);
  });

  it("generates readable referral codes prefixed with PG-", () => {
    const code = generateReferralCodeCandidate();
    expect(code).toMatch(/^PG-[A-Z2-9]{6}$/);
  });

  it("prevents self-loops and multi-level circular upline hierarchies", async () => {
    // Graph: owner -> leaderA -> partnerB
    const edges = [
      { uplineId: "owner", downlineId: "leaderA" },
      { uplineId: "leaderA", downlineId: "partnerB" },
    ];
    const mockDb = {
      partnerRelationship: {
        findMany: async ({ where }: { where: { downlineId: string } }) =>
          edges
            .filter((e) => e.downlineId === where.downlineId)
            .map((e) => ({ uplineId: e.uplineId })),
      },
    } as unknown as Parameters<typeof assertNoHierarchyCycleTx>[0];

    // Self-loop must throw
    await expect(assertNoHierarchyCycleTx(mockDb, "leaderA", "leaderA")).rejects.toThrow();

    // Setting partnerB as upline of owner creates cycle owner -> leaderA -> partnerB -> owner
    await expect(assertNoHierarchyCycleTx(mockDb, "partnerB", "owner")).rejects.toThrow();

    // Setting leaderA as upline of a new user partnerC is valid
    await expect(assertNoHierarchyCycleTx(mockDb, "leaderA", "partnerC")).resolves.toBeUndefined();
  });
});
