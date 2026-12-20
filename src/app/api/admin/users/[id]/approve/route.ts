import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/services/authorization";
import { adminApproveUserSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import {
  ensureUserReferralCode,
  setPrimaryBusinessRoleTx,
  setReportingUplineTx,
} from "@/services/user-hierarchy";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(actor, "PLATFORM_ADMIN")) {
    return NextResponse.json(
      { error: "Hanya Owner Platform yang berhak menyetujui user baru." },
      { status: 403 }
    );
  }

  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = adminApproveUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data approval tidak valid" },
        { status: 400 }
      );
    }

    const [targetUser, upline] = await Promise.all([
      prisma.user.findUnique({ where: { id } }),
      prisma.user.findUnique({
        where: { id: parsed.data.uplineId },
        select: { id: true, fullName: true, isActive: true, accountStatus: true },
      }),
    ]);

    if (!targetUser) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }
    if (targetUser.id === parsed.data.uplineId) {
      return NextResponse.json(
        { error: "User tidak boleh menjadi Leader/Upline bagi dirinya sendiri." },
        { status: 400 }
      );
    }
    if (!upline || !upline.isActive || upline.accountStatus !== "ACTIVE") {
      return NextResponse.json(
        { error: "Leader / Upline yang dipilih tidak ditemukan atau tidak aktif." },
        { status: 400 }
      );
    }

    const recruiterId = parsed.data.recruiterId || targetUser.requestedUplineId || upline.id;

    const updated = await prisma.$transaction(async (tx) => {
      const referralCode = await ensureUserReferralCode(targetUser.id, tx);

      const user = await tx.user.update({
        where: { id: targetUser.id },
        data: {
          isActive: true,
          accountStatus: "ACTIVE",
          referralCode,
          approvedById: actor.userId,
          approvedAt: new Date(),
          rejectedById: null,
          rejectedAt: null,
          rejectionReason: null,
          registrationNote: parsed.data.note?.trim() ?? targetUser.registrationNote,
        },
      });

      await tx.partnerProfile.upsert({
        where: { userId: targetUser.id },
        update: {
          isAgencyAuthorized: parsed.data.role !== "PROSPECTIVE_PARTNER",
          joinedAt: new Date(),
        },
        create: {
          userId: targetUser.id,
          isAgencyAuthorized: parsed.data.role !== "PROSPECTIVE_PARTNER",
          joinedAt: new Date(),
        },
      });

      await setPrimaryBusinessRoleTx(tx, {
        userId: targetUser.id,
        roleCode: parsed.data.role,
        assignedBy: actor.userId,
      });

      await setReportingUplineTx(tx, {
        downlineId: targetUser.id,
        uplineId: upline.id,
        recruiterId,
        updateRecruiter: true,
      });

      await tx.notification.createMany({
        data: [
          {
            userId: targetUser.id,
            type: "ACCOUNT_APPROVED",
            title: "Akun Anda Telah Disetujui Owner",
            body: `Selamat bergabung! Akun Anda telah aktif di bawah Leader ${upline.fullName}.`,
          },
          {
            userId: upline.id,
            type: "DOWNLINE_APPROVED",
            title: `Partner Baru Aktif di Tim Anda: ${targetUser.fullName}`,
            body: `Owner telah menyetujui ${targetUser.fullName} (${targetUser.email}) sebagai downline langsung Anda.`,
          },
        ],
      });

      return user;
    });

    await recordAuditLog({
      actorId: actor.userId,
      action: "OWNER_APPROVED_USER",
      resourceType: "User",
      resourceId: targetUser.id,
      outcome: "SUCCESS",
      context: {
        role: parsed.data.role,
        uplineId: upline.id,
        recruiterId,
      },
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        email: updated.email,
        fullName: updated.fullName,
        accountStatus: updated.accountStatus,
        uplineName: upline.fullName,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menyetujui user";
    console.error("[AdminApproveUserError]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
