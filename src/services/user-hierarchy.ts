import crypto from "crypto";
import type { Prisma, PrismaClient, RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type DbClient = PrismaClient | Prisma.TransactionClient;

const REFERRAL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const LEADER_ELIGIBLE_ROLES: RoleCode[] = [
  "PLATFORM_ADMIN",
  "BUSINESS_PARTNER",
  "BUSINESS_EXECUTIVE",
  "DELEGATED_COACH",
];

export const BUSINESS_ROLES: RoleCode[] = [
  "PROSPECTIVE_PARTNER",
  "BUSINESS_EXECUTIVE",
  "BUSINESS_PARTNER",
  "DELEGATED_COACH",
];

export function generateReferralCodeCandidate(): string {
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    const idx = (bytes[i] ?? 0) % REFERRAL_ALPHABET.length;
    code += REFERRAL_ALPHABET.charAt(idx);
  }
  return `PG-${code}`;
}

export async function generateUniqueReferralCode(db: DbClient = prisma): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = generateReferralCodeCandidate();
    const existing = await db.user.findUnique({
      where: { referralCode: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  return `PG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function ensureUserReferralCode(
  userId: string,
  db: DbClient = prisma
): Promise<string> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { referralCode: true },
  });
  if (user?.referralCode) return user.referralCode;

  const code = await generateUniqueReferralCode(db);
  await db.user.update({
    where: { id: userId },
    data: { referralCode: code },
  });
  return code;
}

/**
 * Checks whether setting uplineId -> downlineId would create a cycle in active PartnerRelationship edges.
 */
export async function assertNoHierarchyCycleTx(
  db: DbClient,
  uplineId: string,
  downlineId: string
): Promise<void> {
  if (uplineId === downlineId) {
    throw new Error("Circular hierarchy: upline dan downline tidak boleh user yang sama.");
  }

  const visited = new Set<string>();
  const queue: string[] = [uplineId];
  const now = new Date();

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    const parents = await db.partnerRelationship.findMany({
      where: {
        downlineId: current,
        effectiveFrom: { lte: now },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
      },
      select: { uplineId: true },
    });

    for (const p of parents) {
      if (p.uplineId === downlineId) {
        throw new Error(
          "Hierarki melingkar terdeteksi: calon downline sudah menjadi upline dari leader yang dipilih."
        );
      }
      if (!visited.has(p.uplineId)) {
        queue.push(p.uplineId);
      }
    }
  }
}

/**
 * Sets or updates the active REPORTING_UPLINE (and optionally RECRUITER) for a downline user.
 * Enforces anti-cycle protection and closes superseded REPORTING_UPLINE edges.
 */
export async function setReportingUplineTx(
  db: DbClient,
  params: {
    downlineId: string;
    uplineId: string;
    recruiterId?: string | null;
    updateRecruiter?: boolean;
  }
): Promise<void> {
  const { downlineId, uplineId, recruiterId, updateRecruiter = false } = params;
  await assertNoHierarchyCycleTx(db, uplineId, downlineId);

  const now = new Date();

  // Close previous active REPORTING_UPLINE edges pointing to a different upline
  await db.partnerRelationship.updateMany({
    where: {
      downlineId,
      basis: "REPORTING_UPLINE",
      uplineId: { not: uplineId },
      effectiveTo: null,
    },
    data: { effectiveTo: now },
  });

  await db.partnerRelationship.upsert({
    where: {
      uplineId_downlineId_basis: {
        uplineId,
        downlineId,
        basis: "REPORTING_UPLINE",
      },
    },
    update: {
      effectiveTo: null,
      canViewTeamMetrics: true,
      canCoach: true,
    },
    create: {
      uplineId,
      downlineId,
      basis: "REPORTING_UPLINE",
      effectiveFrom: now,
      canViewTeamMetrics: true,
      canCoach: true,
    },
  });

  const effectiveRecruiterId = recruiterId ?? (updateRecruiter ? uplineId : null);
  if (effectiveRecruiterId && effectiveRecruiterId !== downlineId) {
    await assertNoHierarchyCycleTx(db, effectiveRecruiterId, downlineId);
    if (updateRecruiter) {
      await db.partnerRelationship.updateMany({
        where: {
          downlineId,
          basis: "RECRUITER",
          uplineId: { not: effectiveRecruiterId },
          effectiveTo: null,
        },
        data: { effectiveTo: now },
      });
    }
    await db.partnerRelationship.upsert({
      where: {
        uplineId_downlineId_basis: {
          uplineId: effectiveRecruiterId,
          downlineId,
          basis: "RECRUITER",
        },
      },
      update: {
        effectiveTo: null,
        canViewTeamMetrics: true,
        canCoach: true,
      },
      create: {
        uplineId: effectiveRecruiterId,
        downlineId,
        basis: "RECRUITER",
        effectiveFrom: now,
        canViewTeamMetrics: true,
        canCoach: true,
      },
    });
  }
}

/**
 * Replaces the user's primary business role while preserving PLATFORM_ADMIN if already assigned.
 */
export async function setPrimaryBusinessRoleTx(
  db: DbClient,
  params: {
    userId: string;
    roleCode: RoleCode;
    assignedBy: string;
  }
): Promise<void> {
  const { userId, roleCode, assignedBy } = params;

  const targetRole = await db.role.upsert({
    where: { code: roleCode },
    update: {},
    create: { code: roleCode, name: roleCode.replace(/_/g, " ") },
  });

  if (BUSINESS_ROLES.includes(roleCode)) {
    const businessRoles = await db.role.findMany({
      where: { code: { in: BUSINESS_ROLES } },
      select: { id: true },
    });
    const businessRoleIds = businessRoles.map((r) => r.id);

    await db.userRole.deleteMany({
      where: {
        userId,
        roleId: { in: businessRoleIds, not: targetRole.id },
      },
    });
  }

  await db.userRole.upsert({
    where: {
      userId_roleId: {
        userId,
        roleId: targetRole.id,
      },
    },
    update: { assignedBy, assignedAt: new Date() },
    create: {
      userId,
      roleId: targetRole.id,
      assignedBy,
    },
  });

  // Sync career level for BE / BP if AgencyCareerLevel exists
  const careerCode =
    roleCode === "BUSINESS_PARTNER"
      ? "BP"
      : roleCode === "BUSINESS_EXECUTIVE"
        ? "BE"
        : null;

  if (careerCode) {
    const level = await db.agencyCareerLevel.findUnique({ where: { code: careerCode } });
    if (level) {
      await db.partnerProfile.upsert({
        where: { userId },
        update: { careerLevelId: level.id, isAgencyAuthorized: true },
        create: { userId, careerLevelId: level.id, isAgencyAuthorized: true },
      });
    }
  }
}

export async function notifyOwnersOfPendingApproval(params: {
  applicantName: string;
  applicantEmail: string;
  leaderName: string;
}): Promise<void> {
  const owners = await prisma.user.findMany({
    where: {
      isActive: true,
      accountStatus: "ACTIVE",
      userRoles: { some: { role: { code: "PLATFORM_ADMIN" } } },
    },
    select: { id: true },
  });

  if (owners.length === 0) return;

  await prisma.notification.createMany({
    data: owners.map((o) => ({
      userId: o.id,
      type: "USER_APPROVAL_REQUEST",
      title: `Pengajuan User Baru: ${params.applicantName}`,
      body: `${params.applicantName} (${params.applicantEmail}) diajukan di bawah Leader ${params.leaderName}. Silakan tinjau di Panel Owner Admin.`,
    })),
  });
}

export function formatRoleLabel(role: RoleCode | string): string {
  switch (role) {
    case "PLATFORM_ADMIN":
      return "Owner / Admin";
    case "BUSINESS_PARTNER":
      return "Business Partner (BP)";
    case "BUSINESS_EXECUTIVE":
      return "Business Executive (BE)";
    case "PROSPECTIVE_PARTNER":
      return "Calon Partner";
    case "DELEGATED_COACH":
      return "Delegated Coach";
    default:
      return role;
  }
}
