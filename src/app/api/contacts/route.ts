import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { quickAddContactSchema } from "@/validation/schemas";
import { calculateProspectScore } from "@/calculations/scoring";

export async function GET(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const circle = searchParams.get("circle");
  const status = searchParams.get("status");
  const includeArchived = searchParams.get("archived") === "true";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "25")));

  const where = {
    ownerId: actor.userId, // Strict personal workspace isolation
    ...(includeArchived ? {} : { archivedAt: null }),
    ...(circle ? { circle: circle as never } : {}),
    ...(status ? { pipelineStatus: status } : {}),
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

  const [total, contacts] = await Promise.all([
    prisma.contact.count({ where }),
    prisma.contact.findMany({
      where,
      include: {
        roles: true,
        prospectProfile: true,
        scoreSnapshots: { orderBy: { calculatedAt: "desc" }, take: 1 },
      },
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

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

  const score = calculateProspectScore({
    relationshipStrength: d.relationshipStrength,
    ruleVersion: "corrected-need-v1-draft",
  });

  const contact = await prisma.contact.create({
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

  return NextResponse.json({ contact }, { status: 201 });
}
