import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.userProfile.findUnique({ where: { userId: actor.userId } });
  const partnerProfile = await prisma.partnerProfile.findUnique({
    where: { userId: actor.userId },
    include: { careerLevel: true },
  });

  return NextResponse.json({
    user: {
      id: actor.userId,
      email: actor.email,
      fullName: actor.fullName,
      roles: actor.roles,
      profile,
      partnerProfile,
    },
  });
}
