import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertOwnerAccess, AuthorizationError } from "@/services/authorization";
import { calculateProspectScore } from "@/calculations/scoring";
import { updateProspectProfileSchema } from "@/validation/schemas";
import { syncClosedWonAlpForContact } from "@/services/bank-nama-sync";

function parseOptionalDecimal(v: unknown): number | null | undefined {
  if (v === undefined) return undefined;
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      roles: true,
      prospectProfile: true,
      notes: { orderBy: { createdAt: "desc" } },
      scoreSnapshots: { orderBy: { calculatedAt: "desc" }, take: 5 },
      salesOpportunities: true,
      recruitmentOpportunities: true,
      activities: { orderBy: { scheduledAt: "desc" }, take: 10 },
      followUpTasks: { orderBy: { dueAt: "asc" } },
    },
  });

  if (!contact) return NextResponse.json({ error: "Kontak tidak ditemukan" }, { status: 404 });

  try {
    await assertOwnerAccess(actor, contact.ownerId, "Contact", contact.id);
  } catch (e) {
    if (e instanceof AuthorizationError) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    throw e;
  }

  return NextResponse.json({ contact });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.contact.findUnique({
    where: { id },
    include: { prospectProfile: true },
  });
  if (!existing) return NextResponse.json({ error: "Kontak tidak ditemukan" }, { status: 404 });

  try {
    await assertOwnerAccess(actor, existing.ownerId, "Contact", existing.id);
  } catch (e) {
    if (e instanceof AuthorizationError) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    throw e;
  }

  const body = await req.json();
  const profileParsed = updateProspectProfileSchema.safeParse(body.prospectProfile ?? {});
  if (!profileParsed.success) {
    return NextResponse.json({ error: "Data profil prospek tidak valid" }, { status: 400 });
  }

  const estimatedAlp = parseOptionalDecimal(body.estimatedAlp);
  const realAlp = parseOptionalDecimal(body.realAlp);

  const updated = await prisma.$transaction(async (tx) => {
    const contact = await tx.contact.update({
      where: { id },
      data: {
        displayName:
          typeof body.displayName === "string" && body.displayName.trim()
            ? body.displayName.trim()
            : undefined,
        circle: body.circle !== undefined ? body.circle || null : undefined,
        relationshipType:
          body.relationshipType !== undefined ? body.relationshipType || null : undefined,
        relationshipStrength:
          body.relationshipStrength !== undefined ? body.relationshipStrength : undefined,
        lifeStage: body.lifeStage !== undefined ? body.lifeStage || null : undefined,
        occupation: body.occupation !== undefined ? body.occupation || null : undefined,
        pipelineStatus: body.pipelineStatus !== undefined ? body.pipelineStatus : undefined,
        estimatedAlp,
        realAlp,
        doNotContact: typeof body.doNotContact === "boolean" ? body.doNotContact : undefined,
        archivedAt:
          body.archived === true ? new Date() : body.archived === false ? null : undefined,
        nextFollowUpAt:
          body.nextFollowUpAt === null
            ? null
            : body.nextFollowUpAt
              ? new Date(body.nextFollowUpAt)
              : undefined,
      },
    });

    const profile = await tx.prospectProfile.upsert({
      where: { contactId: id },
      create: { contactId: id, ...profileParsed.data },
      update: profileParsed.data,
    });

    const score = calculateProspectScore({
      relationshipStrength: contact.relationshipStrength,
      estLiquidSavingsRange: profile.estLiquidSavingsRange,
      existingProtection: profile.existingProtection,
      majorLifeEvent: profile.majorLifeEvent,
      dependentsCount: profile.dependentsCount,
      readinessScore: profile.readinessScore,
      referralPotentialScore: profile.referralPotentialScore,
      pipelineStatus: contact.pipelineStatus,
      doNotContact: contact.doNotContact,
      ruleVersion: "corrected-need-v1-draft",
    });

    const snapshot = await tx.prospectScoreSnapshot.create({
      data: {
        contactId: id,
        ruleVersionCode: score.ruleVersion,
        savingsScore: score.savingsScore,
        protectionNeedScore: score.protectionNeedScore,
        priorityScore: score.priorityScore,
        segment: score.segment,
        suggestedNextStep: score.suggestedNextStep,
        dataConfidence: score.dataConfidence,
        missingFieldsJson: JSON.stringify(score.missingFields),
      },
    });

    await syncClosedWonAlpForContact(tx, {
      ownerId: actor.userId,
      contactId: contact.id,
      contactName: contact.displayName,
      pipelineStatus: contact.pipelineStatus,
      realAlp: contact.realAlp?.toString(),
      estimatedAlp: contact.estimatedAlp?.toString(),
    });

    return { contact: { ...contact, prospectProfile: profile, scoreSnapshots: [snapshot] }, score };
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.contact.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Kontak tidak ditemukan" }, { status: 404 });

  try {
    await assertOwnerAccess(actor, existing.ownerId, "Contact", existing.id);
  } catch (e) {
    if (e instanceof AuthorizationError) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    throw e;
  }

  await prisma.contact.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
