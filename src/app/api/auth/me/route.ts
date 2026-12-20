import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUserReferralCode, LEADER_ELIGIBLE_ROLES } from "@/services/user-hierarchy";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let roles = [...actor.roles];
  let fullName = actor.fullName;

  // Optional env-based Owner auto-grant (if OWNER_EMAIL is configured in Vercel/env)
  const configuredOwnerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (
    configuredOwnerEmail &&
    actor.email.toLowerCase() === configuredOwnerEmail &&
    !roles.includes("PLATFORM_ADMIN")
  ) {
    const adminRole = await prisma.role.upsert({
      where: { code: "PLATFORM_ADMIN" },
      update: {},
      create: { code: "PLATFORM_ADMIN", name: "PLATFORM ADMIN" },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: actor.userId, roleId: adminRole.id } },
      update: {},
      create: { userId: actor.userId, roleId: adminRole.id, assignedBy: "OWNER_EMAIL_ENV" },
    });
    roles = [...roles, "PLATFORM_ADMIN"];
  }

  const isLeaderEligible = roles.some((r) => LEADER_ELIGIBLE_ROLES.includes(r));
  const isOwner = roles.includes("PLATFORM_ADMIN");

  // Ensure default placeholder Owner/Admin name is updated to Robertus Agung Pradana
  const lowerName = fullName.trim().toLowerCase();
  if (isOwner && (lowerName.includes("admin") || lowerName.includes("owner"))) {
    const updatedOwner = await prisma.user.update({
      where: { id: actor.userId },
      data: { fullName: "Robertus Agung Pradana" },
      select: { fullName: true },
    });
    fullName = updatedOwner.fullName;
  }

  const [profile, partnerProfile, uplineEdge, adminCount, referralCode, pendingApprovalCount] =
    await Promise.all([
      prisma.userProfile.findUnique({ where: { userId: actor.userId } }),
      prisma.partnerProfile.findUnique({
        where: { userId: actor.userId },
        include: { careerLevel: true },
      }),
      prisma.partnerRelationship.findFirst({
        where: {
          downlineId: actor.userId,
          basis: "REPORTING_UPLINE",
          effectiveTo: null,
        },
        include: {
          upline: { select: { id: true, fullName: true } },
        },
      }),
      prisma.userRole.count({
        where: {
          role: { code: "PLATFORM_ADMIN" },
          user: { isActive: true, accountStatus: "ACTIVE" },
        },
      }),
      isLeaderEligible
        ? ensureUserReferralCode(actor.userId)
        : prisma.user
            .findUnique({ where: { id: actor.userId }, select: { referralCode: true } })
            .then((u) => u?.referralCode ?? null),
      isOwner
        ? prisma.user.count({ where: { accountStatus: "PENDING_APPROVAL" } })
        : Promise.resolve(0),
    ]);

  return NextResponse.json({
    user: {
      id: actor.userId,
      email: actor.email,
      fullName,
      roles,
      referralCode,
      upline: uplineEdge ? { id: uplineEdge.upline.id, fullName: uplineEdge.upline.fullName } : null,
      profile,
      partnerProfile,
    },
    hasPlatformAdmin: adminCount > 0,
    pendingApprovalCount,
  });
}
