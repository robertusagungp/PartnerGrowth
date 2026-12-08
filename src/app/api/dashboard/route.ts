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
        plannedActivityAt: true,
        nextAction: true,
        contact: {
          select: {
            displayName: true,
            relationshipType: true,
          },
        },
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

  const scheduledPipeline = openSales
    .filter((o) => o.plannedActivityAt !== null)
    .sort((a, b) => a.plannedActivityAt!.getTime() - b.plannedActivityAt!.getTime())
    .map((o) => ({
      id: o.id,
      title: o.title,
      stage: o.stage,
      plannedActivityAt: o.plannedActivityAt!.toISOString(),
      nextAction: o.nextAction,
      contactName: o.contact.displayName,
      relationshipType: o.contact.relationshipType,
    }));

  const aggregateSalesByStage = (items: typeof salesOpps) =>
    Object.entries(
      items.reduce<Record<string, { count: number; alp: number }>>((acc, o) => {
        const cur = acc[o.stage] ?? { count: 0, alp: 0 };
        cur.count += 1;
        cur.alp += Number(o.estimatedEligibleAlp);
        acc[o.stage] = cur;
        return acc;
      }, {})
    ).map(([stage, v]) => ({ stage, ...v }));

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
      scheduledPipeline,
      opportunitiesWithoutNextStep: oppsWithoutNextStep.slice(0, 5),
      onboardingCompleted: profile?.onboardingCompleted ?? false,
    },
    funnels: {
      salesByStage: aggregateSalesByStage(salesOpps),
      salesByStageExecutive: aggregateSalesByStage(
        salesOpps.filter((o) => o.contact.relationshipType === "Executive")
      ),
      salesByStageNasabah: aggregateSalesByStage(
        salesOpps.filter((o) => o.contact.relationshipType === "Nasabah")
      ),
      salesByStageUncategorized: aggregateSalesByStage(
        salesOpps.filter(
          (o) =>
            o.contact.relationshipType !== "Executive" &&
            o.contact.relationshipType !== "Nasabah"
        )
      ),
      recruitmentByStage: Object.entries(
        recruitmentOpps.reduce<Record<string, number>>((acc, r) => {
          acc[r.stage] = (acc[r.stage] ?? 0) + 1;
          return acc;
        }, {})
      ).map(([stage, count]) => ({ stage, count })),
    },
  });
}
