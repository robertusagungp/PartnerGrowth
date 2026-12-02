import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { quickAddContactSchema } from "@/validation/schemas";
import { calculateProspectScore } from "@/calculations/scoring";
import { syncClosedWonAlpForContact } from "@/services/bank-nama-sync";

export async function GET(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const circle = searchParams.get("circle");
  const status = searchParams.get("status");
  const segment = searchParams.get("segment");
  const relationshipType = searchParams.get("relationshipType");
  const sortBy = searchParams.get("sortBy") ?? "updatedAt";
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";
  const includeArchived = searchParams.get("archived") === "true";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(200, Math.max(1, Number(searchParams.get("pageSize") ?? "50")));

  const where = {
    ownerId: actor.userId,
    ...(includeArchived ? {} : { archivedAt: null }),
    ...(circle ? { circle: circle as never } : {}),
    ...(status ? { pipelineStatus: status } : {}),
    ...(relationshipType ? { relationshipType } : {}),
    ...(q
      ? {
          OR: [
            { displayName: { contains: q, mode: "insensitive" as const } },
            { occupation: { contains: q, mode: "insensitive" as const } },
            { relationshipType: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  // DB-level orderBy for native columns; priorityScore sorted in-memory after fetching snapshot
  const dbOrderBy =
    sortBy === "displayName"
      ? { displayName: sortDir }
      : sortBy === "estimatedAlp"
        ? { estimatedAlp: sortDir }
        : sortBy === "realAlp"
          ? { realAlp: sortDir }
          : sortBy === "relationshipStrength"
            ? { relationshipStrength: sortDir }
            : { updatedAt: sortDir };

  const allContacts = await prisma.contact.findMany({
    where,
    include: {
      roles: true,
      prospectProfile: true,
      scoreSnapshots: { orderBy: { calculatedAt: "desc" }, take: 1 },
    },
    orderBy: [dbOrderBy as never],
  });

  const filtered = segment
    ? allContacts.filter((c) => (c.scoreSnapshots[0]?.segment ?? "Insufficient Data") === segment)
    : allContacts;

  if (sortBy === "priorityScore") {
    filtered.sort((a, b) => {
      const sa = a.scoreSnapshots[0]?.priorityScore ? Number(a.scoreSnapshots[0].priorityScore) : -1;
      const sb = b.scoreSnapshots[0]?.priorityScore ? Number(b.scoreSnapshots[0].priorityScore) : -1;
      return sortDir === "asc" ? sa - sb : sb - sa;
    });
  }

  const total = filtered.length;
  const contacts = filtered.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({ contacts, total, page, pageSize });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = quickAddContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data kontak tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const roles = d.roles && d.roles.length > 0 ? d.roles : (["PROSPECT"] as const);
  const pipelineStatus = d.pipelineStatus ?? "Not Contacted";

  const score = calculateProspectScore({
    relationshipStrength: d.relationshipStrength,
    pipelineStatus,
    ruleVersion: "corrected-need-v1-draft",
  });

  const contact = await prisma.$transaction(async (tx) => {
    const created = await tx.contact.create({
      data: {
        ownerId: actor.userId,
        displayName: d.displayName.trim(),
        circle: d.circle ?? null,
        relationshipType: d.relationshipType ?? null,
        relationshipStrength: d.relationshipStrength ?? null,
        phone: d.phone ?? null,
        email: d.email || null,
        occupation: d.occupation ?? null,
        lifeStage: d.lifeStage ?? null,
        pipelineStatus,
        estimatedAlp: d.estimatedAlp ?? null,
        realAlp: d.realAlp ?? null,
        nextFollowUpAt: d.nextFollowUpAt ? new Date(d.nextFollowUpAt) : null,
        roles: {
          create: roles.map((roleType) => ({ roleType })),
        },
        prospectProfile: {
          create: {},
        },
        ...(d.notes
          ? {
              notes: {
                create: { ownerId: actor.userId, content: d.notes.trim() },
              },
            }
          : {}),
        scoreSnapshots: {
          create: {
            ruleVersionCode: score.ruleVersion,
            savingsScore: score.savingsScore,
            protectionNeedScore: score.protectionNeedScore,
            priorityScore: score.priorityScore,
            segment: score.segment,
            suggestedNextStep: score.suggestedNextStep,
            dataConfidence: score.dataConfidence,
            missingFieldsJson: JSON.stringify(score.missingFields),
          },
        },
      },
      include: {
        roles: true,
        prospectProfile: true,
        scoreSnapshots: { orderBy: { calculatedAt: "desc" }, take: 1 },
      },
    });

    await syncClosedWonAlpForContact(tx, {
      ownerId: actor.userId,
      contactId: created.id,
      contactName: created.displayName,
      pipelineStatus: created.pipelineStatus,
      realAlp: created.realAlp?.toString(),
      estimatedAlp: created.estimatedAlp?.toString(),
    });

    return created;
  });

  return NextResponse.json({ contact }, { status: 201 });
}
