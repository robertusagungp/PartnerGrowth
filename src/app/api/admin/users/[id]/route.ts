import { NextResponse } from "next/server";
import { getSessionActor, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/services/authorization";
import { adminUpdateUserSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import {
  ensureUserReferralCode,
  setPrimaryBusinessRoleTx,
  setReportingUplineTx,
} from "@/services/user-hierarchy";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(actor, "PLATFORM_ADMIN")) {
    return NextResponse.json(
      { error: "Hanya Owner Platform yang dapat mengubah data hierarki & status user." },
      { status: 403 }
    );
  }

  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = adminUpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid" },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id },
      include: { userRoles: { include: { role: true } } },
    });
    if (!target) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    if (id === actor.userId && parsed.data.accountStatus === "SUSPENDED") {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan akun Owner yang sedang digunakan." },
        { status: 400 }
      );
    }

    let normalizedEmail: string | undefined;
    if (parsed.data.email !== undefined) {
      normalizedEmail = parsed.data.email.trim().toLowerCase();
      if (normalizedEmail !== target.email.toLowerCase()) {
        const duplicate = await prisma.user.findFirst({
          where: {
            email: normalizedEmail,
            id: { not: id },
          },
          select: { id: true },
        });
        if (duplicate) {
          return NextResponse.json(
            { error: "Email tersebut sudah digunakan oleh akun lain." },
            { status: 409 }
          );
        }
      }
    }

    if (parsed.data.uplineId) {
      if (parsed.data.uplineId === id) {
        return NextResponse.json(
          { error: "User tidak boleh menjadi Leader/Upline bagi dirinya sendiri." },
          { status: 400 }
        );
      }
      const upline = await prisma.user.findUnique({
        where: { id: parsed.data.uplineId },
        select: { id: true, isActive: true, accountStatus: true },
      });
      if (!upline || !upline.isActive || upline.accountStatus !== "ACTIVE") {
        return NextResponse.json(
          { error: "Leader / Upline yang dipilih tidak aktif atau tidak ditemukan." },
          { status: 400 }
        );
      }
    }

    const nextPasswordHash = parsed.data.newPassword
      ? await hashPassword(parsed.data.newPassword)
      : undefined;

    await prisma.$transaction(async (tx) => {
      const userData: {
        fullName?: string;
        email?: string;
        passwordHash?: string;
        isActive?: boolean;
        accountStatus?: "ACTIVE" | "SUSPENDED";
      } = {};

      if (parsed.data.fullName !== undefined) {
        userData.fullName = parsed.data.fullName.trim();
      }
      if (normalizedEmail !== undefined && normalizedEmail !== target.email.toLowerCase()) {
        userData.email = normalizedEmail;
      }
      if (nextPasswordHash) {
        userData.passwordHash = nextPasswordHash;
      }
      if (parsed.data.accountStatus !== undefined) {
        userData.accountStatus = parsed.data.accountStatus;
        userData.isActive = parsed.data.accountStatus === "ACTIVE";
      }

      if (Object.keys(userData).length > 0) {
        await tx.user.update({ where: { id }, data: userData });
      }

      if (parsed.data.phone !== undefined) {
        await tx.userProfile.upsert({
          where: { userId: id },
          update: { phone: parsed.data.phone?.trim() || null },
          create: { userId: id, phone: parsed.data.phone?.trim() || null },
        });
      }

      if (parsed.data.role) {
        await setPrimaryBusinessRoleTx(tx, {
          userId: id,
          roleCode: parsed.data.role,
          assignedBy: actor.userId,
        });
      }

      if (parsed.data.uplineId) {
        await setReportingUplineTx(tx, {
          downlineId: id,
          uplineId: parsed.data.uplineId,
          recruiterId: parsed.data.recruiterId ?? undefined,
          updateRecruiter: Boolean(parsed.data.recruiterId),
        });
      }

      if (
        parsed.data.accountStatus === "SUSPENDED" ||
        (nextPasswordHash && id !== actor.userId)
      ) {
        await tx.session.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      } else if (parsed.data.accountStatus === "ACTIVE") {
        await ensureUserReferralCode(id, tx);
      }
    });

    await recordAuditLog({
      actorId: actor.userId,
      action: "OWNER_UPDATED_USER",
      resourceType: "User",
      resourceId: id,
      outcome: "SUCCESS",
      context: {
        emailChanged: Boolean(normalizedEmail && normalizedEmail !== target.email.toLowerCase()),
        passwordReset: Boolean(nextPasswordHash),
        role: parsed.data.role,
        uplineId: parsed.data.uplineId,
        accountStatus: parsed.data.accountStatus,
      },
    });

    return NextResponse.json({
      ok: true,
      email: normalizedEmail ?? target.email,
      passwordReset: Boolean(nextPasswordHash),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memperbarui user";
    console.error("[AdminUpdateUserError]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
