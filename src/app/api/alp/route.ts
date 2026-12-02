import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAlpRecordSchema } from "@/validation/schemas";
import {
  calculateAnnualizedPremium,
  calculateCommission,
  calculateEligibleALP,
} from "@/calculations/financial";
import Decimal from "decimal.js";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const records = await prisma.aLPRecord.findMany({
    where: { ownerId: actor.userId },
    include: {
      contact: { select: { id: true, displayName: true } },
      adjustments: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { recognizedAt: "desc" },
  });

  // Strict data separation: never combine VERIFIED, UNVERIFIED, SUBMITTED, ESTIMATED
  const summary = {
    verifiedAlp: records
      .filter((r) => r.status === "VERIFIED" || r.status === "ADJUSTED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2),
    unverifiedAlp: records
      .filter((r) => r.status === "UNVERIFIED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2),
    submittedAlp: records
      .filter((r) => r.status === "SUBMITTED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2),
    estimatedAlp: records
      .filter((r) => r.status === "ESTIMATED")
      .reduce((acc, r) => acc.plus(r.eligibleAlp.toString()), new Decimal(0))
      .toFixed(2),
  };

  return NextResponse.json({ records, summary });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createAlpRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data ALP tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const annualized = calculateAnnualizedPremium(d.premiumAmount, d.premiumFrequency);
  const eligibleAlp = calculateEligibleALP(annualized, d.eligibilityFactor);
  const estCommission = calculateCommission(eligibleAlp, d.commissionRate);
  const recognizedAt = d.recognizedAt ? new Date(d.recognizedAt) : new Date();
  const periodMonth = recognizedAt.toISOString().slice(0, 7);

  const created = await prisma.$transaction(async (tx) => {
    const alp = await tx.aLPRecord.create({
      data: {
        ownerId: actor.userId,
        contactId: d.contactId ?? null,
        salesOpportunityId: d.salesOpportunityId ?? null,
        policyReference: d.policyReference ?? null,
        productName: d.productName.trim(),
        premiumAmount: d.premiumAmount,
        premiumFrequency: d.premiumFrequency,
        annualizedPremium: annualized.toFixed(2),
        eligibilityFactor: d.eligibilityFactor,
        eligibleAlp: eligibleAlp.toFixed(2),
        status: d.status,
        isSimulation: true,
        recognizedAt,
      },
    });

    await tx.commissionRecord.create({
      data: {
        ownerId: actor.userId,
        alpRecordId: alp.id,
        commissionType: "PERSONAL",
        eligiblePremium: eligibleAlp.toFixed(2),
        rateApplied: d.commissionRate,
        estimatedCommission: estCommission.toFixed(2),
        status: d.status === "VERIFIED" ? "CONFIRMED" : "UNVERIFIED",
        isSimulation: true,
        periodMonth,
      },
    });

    return alp;
  });

  return NextResponse.json({ record: created }, { status: 201 });
}
