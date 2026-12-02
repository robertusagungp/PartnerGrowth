import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateExpectedALP } from "@/calculations/financial";
import Decimal from "decimal.js";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const [
    totalContacts,
    salesOpps,
    recruitmentOpps,
    alpRecords,
    commissionRecords,
    overdueTasks,
    upcomingActivities,
    profile,
  ] = await Promise.all([
    prisma.contact.count({ where: { ownerId: actor.userId, archivedAt: null } }),
    prisma.salesOpportunity.findMany({
      where: { ownerId: actor.userId },
      select: {
        id: true,
        title: true,
        stage: true,
        estimatedEligibleAlp: true,
        probability: true,
        nextAction: true,
      },
    }),
    prisma.recruitmentOpportunity.findMany({
      where: { ownerId: actor.userId },
      select: { id: true, stage: true },
    }),
    prisma.aLPRecord.findMany({
      where: { ownerId: actor.userId },
      select: { eligibleAlp: true, status: true },
    }),
    prisma.commissionRecord.findMany({
      where: { ownerId: actor.userId },
      select: { estimatedCommission: true, confirmedAmount: true, status: true },
    }),
    prisma.followUpTask.findMany({
      where: { ownerId: actor.userId, status: "OPEN", dueAt: { lt: now } },
      include: { contact: { select: { id: true, displayName: true } } },
      orderBy: { dueAt: "asc" },
      take: 10,
    }),
    prisma.activity.findMany({
      where: { ownerId: actor.userId, status: "PLANNED", scheduledAt: { gte: now } },
      include: { contact: { select: { id: true, displayName: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 10,
    }),
    prisma.userProfile.findUnique({ where: { userId: actor.userId } }),
  ]);

  const openSales = salesOpps.filter(
    (o) => o.stage !== "Closed Lost" && o.stage !== "Policy Inforce"
  );
  const potentialAlp = openSales
    .reduce((acc, o) => acc.plus(o.estimatedEligibleAlp.toString()), new Decimal(0))
    .toFixed(2);
  const expectedAlp = calculateExpectedALP(
    openSales.map((o) => ({
      estimatedEligibleAlp: o.estimatedEligibleAlp.toString(),
      probability: o.probability.toString(),
    }))
  ).toFixed(2);

  const actualVerifiedAlp = alpRecords
    .filter((r) => r.status === "VERIFIED" || r.status === "ADJUSTED")
    .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
    .toFixed(2);
  const unverifiedAlp = alpRecords
    .filter((r) => r.status === "UNVERIFIED" || r.status === "SUBMITTED")
    .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
    .toFixed(2);

  const estimatedCommission = commissionRecords
    .reduce((acc, c) => acc.plus(c.estimatedCommission.toString()), new Decimal(0))
    .toFixed(2);
  const confirmedCommission = commissionRecords
    .filter((c) => ["CONFIRMED", "PAYABLE", "PAID"].includes(c.status))
    .reduce((acc, c) => acc.plus(c.confirmedAmount.toString()), new Decimal(0))
    .toFixed(2);

  const oppsWithoutNextStep = openSales.filter((o) => !o.nextAction);

  return NextResponse.json({
    kpis: {
      totalContacts,
      activeCustomerProspects: openSales.length,
      activeRecruitmentProspects: recruitmentOpps.filter(
        (r) => r.stage !== "Not Interested" && r.stage !== "Active Partner"
      ).length,
      potentialAlp,
      expectedAlp,
      actualVerifiedAlp,
      unverifiedAlp,
      estimatedCommission,
      confirmedCommission,
    },
    priorities: {
      overdueFollowUps: overdueTasks,
      upcomingActivities,
      opportunitiesWithoutNextStep: oppsWithoutNextStep.slice(0, 5),
      onboardingCompleted: profile?.onboardingCompleted ?? false,
    },
    funnels: {
      salesByStage: Object.entries(
        salesOpps.reduce<Record<string, { count: number; alp: number }>>((acc, o) => {
          const cur = acc[o.stage] ?? { count: 0, alp: 0 };
          cur.count += 1;
          cur.alp += Number(o.estimatedEligibleAlp);
          acc[o.stage] = cur;
          return acc;
        }, {})
      ).map(([stage, v]) => ({ stage, ...v })),
      recruitmentByStage: Object.entries(
        recruitmentOpps.reduce<Record<string, number>>((acc, r) => {
          acc[r.stage] = (acc[r.stage] ?? 0) + 1;
          return acc;
        }, {})
      ).map(([stage, count]) => ({ stage, count })),
    },
  });
}
