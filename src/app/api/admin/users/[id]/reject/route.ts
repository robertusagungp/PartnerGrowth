import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/services/authorization";
import { adminRejectUserSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(actor, "PLATFORM_ADMIN")) {
    return NextResponse.json(
      { error: "Hanya Owner Platform yang berhak menolak pengajuan user." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (id === actor.userId) {
    return NextResponse.json({ error: "Tidak dapat menolak akun Anda sendiri." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = adminRejectUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Alasan penolakan wajib diisi" },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          isActive: false,
          accountStatus: "REJECTED",
          rejectedById: actor.userId,
          rejectedAt: new Date(),
          rejectionReason: parsed.data.reason.trim(),
        },
      });

      await tx.session.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      if (target.requestedUplineId) {
        await tx.notification.create({
          data: {
            userId: target.requestedUplineId,
            type: "DOWNLINE_REJECTED",
            title: `Pengajuan User Ditolak: ${target.fullName}`,
            body: `Pengajuan ${target.fullName} (${target.email}) ditolak oleh Owner. Alasan: ${parsed.data.reason.trim()}`,
          },
        });
      }
    });

    await recordAuditLog({
      actorId: actor.userId,
      action: "OWNER_REJECTED_USER",
      resourceType: "User",
      resourceId: id,
      outcome: "SUCCESS",
      context: { reason: parsed.data.reason.trim() },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[AdminRejectUserError]", err);
    return NextResponse.json({ error: "Gagal menolak pengajuan user" }, { status: 500 });
  }
}
