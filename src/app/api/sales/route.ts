import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSalesOpportunitySchema } from "@/validation/schemas";
import { calculateAnnualizedPremium, calculateEligibleALP } from "@/calculations/financial";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const opportunities = await prisma.salesOpportunity.findMany({
    where: { ownerId: actor.userId },
    include: {
      contact: {
        select: {
          id: true,
          displayName: true,
          circle: true,
          relationshipType: true,
          doNotContact: true,
        },
      },
      stageHistory: { orderBy: { changedAt: "desc" }, take: 5 },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ opportunities });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createSalesOpportunitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data peluang penjualan tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  // Verify contact belongs to actor (prevent cross-owner FK linking)
  const contact = await prisma.contact.findFirst({
    where: { id: d.contactId, ownerId: actor.userId },
  });
  if (!contact) {
    return NextResponse.json({ error: "Kontak tidak ditemukan di workspace Anda" }, { status: 403 });
  }

  const annualized = calculateAnnualizedPremium(d.premiumAmount, d.premiumFrequency);
  const eligibleAlp = calculateEligibleALP(annualized, d.eligibilityFactor);

  const opportunity = await prisma.salesOpportunity.create({
    data: {
      ownerId: actor.userId,
      contactId: d.contactId,
      title: d.title.trim(),
      productName: d.productName ?? null,
      stage: d.stage,
      premiumAmount: d.premiumAmount,
      premiumFrequency: d.premiumFrequency,
      estimatedAnnualizedPremium: annualized.toFixed(2),
      estimatedEligibleAlp: eligibleAlp.toFixed(2),
      probability: d.probability,
      expectedCloseDate: d.expectedCloseDate ? new Date(d.expectedCloseDate) : null,
      nextAction: d.nextAction ?? null,
      stageHistory: {
        create: {
          fromStage: null,
          toStage: d.stage,
          changedById: actor.userId,
          note: "Peluang dibuat",
        },
      },
    },
    include: {
      contact: { select: { id: true, displayName: true } },
    },
  });

  return NextResponse.json({ opportunity }, { status: 201 });
}
