import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [goals, weeklyPlans] = await Promise.all([
    prisma.businessGoal.findMany({
      where: { ownerId: actor.userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.weeklyPlan.findMany({
      where: { ownerId: actor.userId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  return NextResponse.json({ goals, weeklyPlans });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (body.kind === "weekly_plan") {
    const plan = await prisma.weeklyPlan.create({
      data: {
        ownerId: actor.userId,
        weekLabel: String(body.weekLabel ?? "Week 1"),
        targetConversations: Number(body.targetConversations ?? 0),
        targetNeedsAnalysis: Number(body.targetNeedsAnalysis ?? 0),
        targetProposals: Number(body.targetProposals ?? 0),
        targetReferralAsks: Number(body.targetReferralAsks ?? 0),
        notes: typeof body.notes === "string" ? body.notes : null,
      },
    });
    return NextResponse.json({ plan }, { status: 201 });
  }

  const goal = await prisma.businessGoal.create({
    data: {
      ownerId: actor.userId,
      title: String(body.title ?? "Target Bulanan"),
      metricType: String(body.metricType ?? "PERSONAL_ALP"),
      periodType: String(body.periodType ?? "MONTHLY"),
      periodLabel: String(body.periodLabel ?? new Date().toISOString().slice(0, 7)),
      targetValue: Number(body.targetValue ?? 0),
      actualValue: Number(body.actualValue ?? 0),
    },
  });

  return NextResponse.json({ goal }, { status: 201 });
}
