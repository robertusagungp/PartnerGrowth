import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { getSessionActor, hashToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAnyRole } from "@/services/authorization";
import { recordAuditLog } from "@/services/audit";

const createInviteSchema = z.object({
  inviteeEmail: z.string().email(),
  intendedRole: z
    .enum(["PROSPECTIVE_PARTNER", "BUSINESS_EXECUTIVE", "BUSINESS_PARTNER"])
    .default("PROSPECTIVE_PARTNER"),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invitations = await prisma.partnerInvitation.findMany({
    where: { invitedById: actor.userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      inviteeEmail: true,
      intendedRole: true,
      status: true,
      expiresAt: true,
      acceptedAt: true,
      revokedAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ invitations });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!hasAnyRole(actor, ["PLATFORM_ADMIN", "BUSINESS_PARTNER"])) {
    await recordAuditLog({
      actorId: actor.userId,
      action: "INVITATION_CREATE_DENIED",
      resourceType: "PartnerInvitation",
      outcome: "DENY",
    });
    return NextResponse.json(
      { error: "Hanya Business Partner atau Admin yang dapat membuat undangan." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Input undangan tidak valid" }, { status: 400 });
  }

  // Only Platform Admin can invite directly as BUSINESS_PARTNER
  if (
    parsed.data.intendedRole === "BUSINESS_PARTNER" &&
    !hasAnyRole(actor, ["PLATFORM_ADMIN"])
  ) {
    return NextResponse.json(
      { error: "Hanya Platform Admin yang dapat mengundang langsung sebagai Business Partner." },
      { status: 403 }
    );
  }

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + parsed.data.expiresInDays * 86400 * 1000);

  const invitation = await prisma.partnerInvitation.create({
    data: {
      tokenHash,
      inviteeEmail: parsed.data.inviteeEmail.trim().toLowerCase(),
      intendedRole: parsed.data.intendedRole,
      invitedById: actor.userId,
      expiresAt,
    },
  });

  await recordAuditLog({
    actorId: actor.userId,
    action: "INVITATION_CREATED",
    resourceType: "PartnerInvitation",
    resourceId: invitation.id,
    outcome: "SUCCESS",
    context: { intendedRole: invitation.intendedRole },
  });

  return NextResponse.json(
    {
      invitation: {
        id: invitation.id,
        inviteeEmail: invitation.inviteeEmail,
        intendedRole: invitation.intendedRole,
        expiresAt: invitation.expiresAt,
        rawToken, // Returned once to inviter for sharing
      },
    },
    { status: 201 }
  );
}

export async function DELETE(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID undangan diperlukan" }, { status: 400 });

  const inv = await prisma.partnerInvitation.findUnique({ where: { id } });
  if (!inv || (inv.invitedById !== actor.userId && !hasAnyRole(actor, ["PLATFORM_ADMIN"]))) {
    return NextResponse.json({ error: "Undangan tidak ditemukan atau akses ditolak" }, { status: 403 });
  }

  await prisma.partnerInvitation.update({
    where: { id },
    data: { status: "REVOKED", revokedAt: new Date() },
  });

  await recordAuditLog({
    actorId: actor.userId,
    action: "INVITATION_REVOKED",
    resourceType: "PartnerInvitation",
    resourceId: id,
    outcome: "SUCCESS",
  });

  return NextResponse.json({ ok: true });
}
