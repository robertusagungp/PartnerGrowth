import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertOwnerAccess, AuthorizationError } from "@/services/authorization";
import { SALES_STAGES } from "@/domain/constants";
import { mapSalesStageToBankStatus, syncClosedWonAlpForContact } from "@/services/bank-nama-sync";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.salesOpportunity.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Peluang tidak ditemukan" }, { status: 404 });

  try {
    await assertOwnerAccess(actor, existing.ownerId, "SalesOpportunity", existing.id);
  } catch (e) {
    if (e instanceof AuthorizationError) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    throw e;
  }

  const body = await req.json();
  const nextStage = typeof body.stage === "string" ? body.stage : existing.stage;
  const stageMeta = SALES_STAGES.find((s) => s.key === nextStage);
  const probability =
    typeof body.probability === "number"
      ? body.probability
      : stageMeta
        ? stageMeta.defaultProbability
        : Number(existing.probability);

  const updated = await prisma.$transaction(async (tx) => {
    if (nextStage !== existing.stage) {
      await tx.salesStageHistory.create({
        data: {
          opportunityId: id,
          fromStage: existing.stage,
          toStage: nextStage,
          changedById: actor.userId,
          note: typeof body.note === "string" ? body.note : undefined,
        },
      });
    }

    const parsedPlannedAt =
      body.plannedActivityAt === null || body.plannedActivityAt === ""
        ? null
        : typeof body.plannedActivityAt === "string"
          ? new Date(
              body.plannedActivityAt.includes("T")
                ? body.plannedActivityAt
                : `${body.plannedActivityAt}T02:00:00.000Z`
            )
          : undefined;

    const updatedOpp = await tx.salesOpportunity.update({
      where: { id },
      data: {
        stage: nextStage,
        probability,
        plannedActivityAt: parsedPlannedAt,
        nextAction: body.nextAction !== undefined ? body.nextAction : undefined,
        lostReason: body.lostReason !== undefined ? body.lostReason : undefined,
        lastActivityAt: new Date(),
      },
    });

    if (nextStage !== existing.stage || parsedPlannedAt !== undefined) {
      const bankStatus =
        nextStage !== existing.stage ? mapSalesStageToBankStatus(nextStage) : undefined;
      const updatedContact = await tx.contact.update({
        where: { id: existing.contactId },
        data: {
          ...(bankStatus ? { pipelineStatus: bankStatus } : {}),
          ...(parsedPlannedAt !== undefined ? { nextFollowUpAt: parsedPlannedAt } : {}),
        },
      });
      if (nextStage !== existing.stage) {
        await syncClosedWonAlpForContact(tx, {
          ownerId: actor.userId,
          contactId: updatedContact.id,
          contactName: updatedContact.displayName,
          pipelineStatus: updatedContact.pipelineStatus,
          realAlp: updatedContact.realAlp?.toString(),
          estimatedAlp: updatedContact.estimatedAlp?.toString(),
        });
      }
    }

    return updatedOpp;
  });

  return NextResponse.json({ opportunity: updated });
}
