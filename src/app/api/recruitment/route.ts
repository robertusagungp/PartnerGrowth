import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRecruitmentOpportunitySchema } from "@/validation/schemas";
import { assertOwnerAccess, AuthorizationError } from "@/services/authorization";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const opportunities = await prisma.recruitmentOpportunity.findMany({
    where: { ownerId: actor.userId },
    include: {
      contact: { select: { id: true, displayName: true, circle: true, doNotContact: true } },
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
  const parsed = createRecruitmentOpportunitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data rekrutmen tidak valid" }, { status: 400 });
  }

  const contact = await prisma.contact.findFirst({
    where: { id: parsed.data.contactId, ownerId: actor.userId },
  });
  if (!contact) {
    return NextResponse.json({ error: "Kontak tidak ditemukan di workspace Anda" }, { status: 403 });
  }

  const opportunity = await prisma.recruitmentOpportunity.create({
    data: {
      ownerId: actor.userId,
      contactId: parsed.data.contactId,
      stage: parsed.data.stage,
      expressedInterest: parsed.data.expressedInterest ?? null,
      agreedNextAction: parsed.data.agreedNextAction ?? null,
      expectedJoiningDate: parsed.data.expectedJoiningDate
        ? new Date(parsed.data.expectedJoiningDate)
        : null,
      stageHistory: {
        create: {
          fromStage: null,
          toStage: parsed.data.stage,
          changedById: actor.userId,
        },
      },
    },
  });

  return NextResponse.json({ opportunity }, { status: 201 });
}

export async function PATCH(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = body.id as string | undefined;
  if (!id) return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });

  const existing = await prisma.recruitmentOpportunity.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  try {
    await assertOwnerAccess(actor, existing.ownerId, "RecruitmentOpportunity", id);
  } catch (e) {
    if (e instanceof AuthorizationError) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    throw e;
  }

  const nextStage = typeof body.stage === "string" ? body.stage : existing.stage;
  const updated = await prisma.$transaction(async (tx) => {
    if (nextStage !== existing.stage) {
      await tx.recruitmentStageHistory.create({
        data: {
          opportunityId: id,
          fromStage: existing.stage,
          toStage: nextStage,
          changedById: actor.userId,
        },
      });
    }
    // If declined ("Not Interested"), automatically mark contact doNotContact for automated follow-ups
    if (nextStage === "Not Interested") {
      await tx.contact.update({
        where: { id: existing.contactId },
        data: { doNotContact: true },
      });
    }
    return tx.recruitmentOpportunity.update({
      where: { id },
      data: {
        stage: nextStage,
        declineReason: body.declineReason ?? undefined,
        agreedNextAction: body.agreedNextAction ?? undefined,
        lastActivityAt: new Date(),
      },
    });
  });

  return NextResponse.json({ opportunity: updated });
}
