import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateCareerProgress } from "@/calculations/career";
import { calculateExpectedALP } from "@/calculations/financial";
import Decimal from "decimal.js";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [rule, alpRecords, openOpps, downlines] = await Promise.all([
    prisma.careerPromotionRule.findFirst({ orderBy: { effectiveFrom: "desc" } }),
    prisma.aLPRecord.findMany({
      where: { ownerId: actor.userId, status: { in: ["VERIFIED", "ADJUSTED"] } },
      select: { eligibleAlp: true },
    }),
    prisma.salesOpportunity.findMany({
      where: { ownerId: actor.userId, stage: { notIn: ["Closed Lost", "Policy Inforce"] } },
      select: { estimatedEligibleAlp: true, probability: true },
    }),
    prisma.partnerRelationship.findMany({
      where: { uplineId: actor.userId, effectiveTo: null },
      select: { downlineId: true },
    }),
  ]);

  const activeRule = rule ?? {
    code: "sim-be-to-bp-v1",
    name: "Simulasi BE → BP (Target ALP Rp300 Juta)",
    fromLevelCode: "BE",
    toLevelCode: "BP",
    personalAlpTarget: new Decimal(300_000_000),
    teamAlpTarget: new Decimal(0),
    recruitmentTarget: 2,
    activePartnerTarget: 1,
    isSimulation: true,
    approvalStatus: "SIMULATION_UNVERIFIED",
  };

  const recognizedPersonalAlp = alpRecords.reduce(
    (acc, r) => acc.plus(r.eligibleAlp.toString()),
    new Decimal(0)
  );
  const expectedPipelineAlp = calculateExpectedALP(
    openOpps.map((o) => ({
      estimatedEligibleAlp: o.estimatedEligibleAlp.toString(),
      probability: o.probability.toString(),
    }))
  );

  const progress = evaluateCareerProgress(
    {
      personalAlpTarget: activeRule.personalAlpTarget.toString(),
      teamAlpTarget: activeRule.teamAlpTarget.toString(),
      recruitmentTarget: activeRule.recruitmentTarget,
      activePartnerTarget: activeRule.activePartnerTarget,
      isSimulation: activeRule.isSimulation,
    },
    {
      recognizedPersonalAlp,
      expectedPipelineAlp,
      recognizedTeamAlp: 0,
      recruitedCount: downlines.length,
      activePartnerCount: downlines.length,
    }
  );

  return NextResponse.json({ rule: activeRule, progress });
}
