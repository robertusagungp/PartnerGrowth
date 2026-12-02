import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAnyRole } from "@/services/authorization";
import Decimal from "decimal.js";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!hasAnyRole(actor, ["BUSINESS_PARTNER", "DELEGATED_COACH", "PLATFORM_ADMIN"])) {
    return NextResponse.json(
      { error: "Fitur My Network hanya tersedia untuk Business Partner / Coach terotorisasi." },
      { status: 403 }
    );
  }

  const now = new Date();
  // Fetch direct authorized relationships (never exposing private Bank Nama or personal commissions)
  const edges = await prisma.partnerRelationship.findMany({
    where: {
      uplineId: actor.userId,
      canViewTeamMetrics: true,
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
    },
    include: {
      downline: {
        select: {
          id: true,
          fullName: true,
          profile: { select: { onboardingCompleted: true, onboardingStep: true } },
          partnerProfile: { include: { careerLevel: true } },
        },
      },
    },
  });

  // Deduplicate partner IDs across relationship bases to prevent double counting
  const uniquePartnerIds = Array.from(new Set(edges.map((e) => e.downlineId)));

  const [alpRecords, activityCounts, coachingSessions] = await Promise.all([
    uniquePartnerIds.length > 0
      ? prisma.aLPRecord.findMany({
          where: { ownerId: { in: uniquePartnerIds } },
          select: { ownerId: true, eligibleAlp: true, status: true },
        })
      : Promise.resolve([]),
    uniquePartnerIds.length > 0
      ? prisma.activity.groupBy({
          by: ["ownerId"],
          where: { ownerId: { in: uniquePartnerIds } },
          _count: { id: true },
        })
      : Promise.resolve([]),
    prisma.coachingSession.findMany({
      where: { coachId: actor.userId },
      include: {
        coachee: { select: { id: true, fullName: true } },
        actionItems: true,
      },
      orderBy: { scheduledAt: "desc" },
      take: 20,
    }),
  ]);

  const partners = uniquePartnerIds.map((pid) => {
    const edge = edges.find((e) => e.downlineId === pid)!;
    const pAlp = alpRecords.filter((r) => r.ownerId === pid);
    const verifiedAlp = pAlp
      .filter((r) => r.status === "VERIFIED" || r.status === "ADJUSTED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2);
    const unverifiedAlp = pAlp
      .filter((r) => r.status === "UNVERIFIED" || r.status === "SUBMITTED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2);
    const actCount = activityCounts.find((a) => a.ownerId === pid)?._count.id ?? 0;

    return {
      partnerId: pid,
      fullName: edge.downline.fullName,
      careerLevel: edge.downline.partnerProfile?.careerLevel?.name ?? "Prospective / BE",
      onboardingCompleted: edge.downline.profile?.onboardingCompleted ?? false,
      verifiedAlp,
      unverifiedAlp,
      activityCount: actCount,
      dataStatus: actCount === 0 && pAlp.length === 0 ? "NO_ACTIVITY_RECORDED" : "ACTIVE_DATA",
    };
  });

  const totalTeamVerifiedAlp = partners
    .reduce((acc, p) => acc.plus(p.verifiedAlp), new Decimal(0))
    .toFixed(2);

  return NextResponse.json({
    partners,
    totalPartners: partners.length,
    totalTeamVerifiedAlp,
    coachingSessions,
    privacyNotice:
      "Data Bank Nama pribadi dan detail komisi personal partner tidak ditampilkan demi privasi.",
  });
}
