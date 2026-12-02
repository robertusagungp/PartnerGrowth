import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createActivitySchema } from "@/validation/schemas";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [activities, followUpTasks, calendarEvents] = await Promise.all([
    prisma.activity.findMany({
      where: { ownerId: actor.userId },
      include: { contact: { select: { id: true, displayName: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 50,
    }),
    prisma.followUpTask.findMany({
      where: { ownerId: actor.userId, status: "OPEN" },
      include: { contact: { select: { id: true, displayName: true } } },
      orderBy: { dueAt: "asc" },
      take: 30,
    }),
    prisma.calendarEvent.findMany({
      where: { ownerId: actor.userId },
      orderBy: { startAt: "asc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({ activities, followUpTasks, calendarEvents });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createActivitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data aktivitas tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  if (d.contactId) {
    const contact = await prisma.contact.findFirst({
      where: { id: d.contactId, ownerId: actor.userId },
    });
    if (!contact) {
      return NextResponse.json({ error: "Kontak tidak ditemukan" }, { status: 403 });
    }
  }

  const activity = await prisma.activity.create({
    data: {
      ownerId: actor.userId,
      contactId: d.contactId ?? null,
      salesOpportunityId: d.salesOpportunityId ?? null,
      recruitmentOpportunityId: d.recruitmentOpportunityId ?? null,
      activityType: d.activityType,
      title: d.title.trim(),
      scheduledAt: new Date(d.scheduledAt),
      notes: d.notes ?? null,
      status: body.markCompleted ? "COMPLETED" : "PLANNED",
      completedAt: body.markCompleted ? new Date() : null,
      outcome: typeof body.outcome === "string" ? body.outcome : null,
    },
  });

  if (d.contactId && body.markCompleted) {
    await prisma.contact.update({
      where: { id: d.contactId },
      data: { lastContactAt: new Date() },
    });
  }

  return NextResponse.json({ activity }, { status: 201 });
}
