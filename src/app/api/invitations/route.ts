import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { getSessionActor, hashToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAnyRole } from "@/services/authorization";
import { recordAuditLog } from "@/services/audit";

const createInviteSchema = z.object({
  inviteeEmail: z.string().email("Email tidak valid"),
  inviteeFullName: z.string().max(120).optional().nullable(),
  inviteePhone: z.string().max(40).optional().nullable(),
  uplineId: z.string().uuid("Leader / Upline wajib dipilih"),
  intendedRole: z
    .enum(["PROSPECTIVE_PARTNER", "BUSINESS_EXECUTIVE", "BUSINESS_PARTNER", "DELEGATED_COACH"])
    .default("PROSPECTIVE_PARTNER"),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isOwner = hasAnyRole(actor, ["PLATFORM_ADMIN"]);
  const invitations = await prisma.partnerInvitation.findMany({
    where: isOwner ? {} : { invitedById: actor.userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      inviteeEmail: true,
      inviteeFullName: true,
      intendedRole: true,
      uplineId: true,
      upline: { select: { id: true, fullName: true } },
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

  // Only Owner (PLATFORM_ADMIN) may issue pre-approved direct invitation tokens.
  // Leaders nominate users via /api/network/nominations or share their referral link so Owner approves first.
  if (!hasAnyRole(actor, ["PLATFORM_ADMIN"])) {
    await recordAuditLog({
      actorId: actor.userId,
      action: "INVITATION_CREATE_DENIED",
      resourceType: "PartnerInvitation",
      outcome: "DENY",
    });
    return NextResponse.json(
      {
        error:
          "Hanya Owner Platform yang dapat membuat token undangan langsung. Gunakan menu Pengajuan Anggota atau Link Referral Leader untuk persetujuan Owner.",
      },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input undangan tidak valid" },
      { status: 400 }
    );
  }

  const upline = await prisma.user.findUnique({
    where: { id: parsed.data.uplineId },
    select: { id: true, fullName: true, isActive: true, accountStatus: true },
  });
  if (!upline || !upline.isActive || upline.accountStatus !== "ACTIVE") {
    return NextResponse.json(
      { error: "Leader / Upline tidak ditemukan atau tidak aktif." },
      { status: 400 }
    );
  }

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + parsed.data.expiresInDays * 86400 * 1000);

  const invitation = await prisma.partnerInvitation.create({
    data: {
      tokenHash,
      inviteeEmail: parsed.data.inviteeEmail.trim().toLowerCase(),
      inviteeFullName: parsed.data.inviteeFullName?.trim() || null,
      inviteePhone: parsed.data.inviteePhone?.trim() || null,
      intendedRole: parsed.data.intendedRole,
      invitedById: actor.userId,
      uplineId: upline.id,
      approvedById: actor.userId,
      approvedAt: new Date(),
      expiresAt,
    },
  });

  await recordAuditLog({
    actorId: actor.userId,
    action: "INVITATION_CREATED",
    resourceType: "PartnerInvitation",
    resourceId: invitation.id,
    outcome: "SUCCESS",
    context: { intendedRole: invitation.intendedRole, uplineId: upline.id },
  });

  return NextResponse.json(
    {
      invitation: {
        id: invitation.id,
        inviteeEmail: invitation.inviteeEmail,
        intendedRole: invitation.intendedRole,
        uplineName: upline.fullName,
        expiresAt: invitation.expiresAt,
        rawToken, // Returned once to Owner for sharing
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
