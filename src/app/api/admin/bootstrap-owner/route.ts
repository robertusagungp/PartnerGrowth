import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit";
import { ensureUserReferralCode } from "@/services/user-hierarchy";

/**
 * One-time safe bootstrap endpoint to designate the initial Platform Owner (PLATFORM_ADMIN).
 * Permanently locks itself (returns 403) as soon as at least one active PLATFORM_ADMIN exists.
 */
export async function POST() {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existingAdminCount = await tx.userRole.count({
        where: {
          role: { code: "PLATFORM_ADMIN" },
          user: { isActive: true, accountStatus: "ACTIVE" },
        },
      });

      if (existingAdminCount > 0) {
        return { allowed: false as const };
      }

      const [adminRole, bpRole] = await Promise.all([
        tx.role.upsert({
          where: { code: "PLATFORM_ADMIN" },
          update: {},
          create: { code: "PLATFORM_ADMIN", name: "PLATFORM ADMIN" },
        }),
        tx.role.upsert({
          where: { code: "BUSINESS_PARTNER" },
          update: {},
          create: { code: "BUSINESS_PARTNER", name: "BUSINESS PARTNER" },
        }),
      ]);

      await tx.userRole.upsert({
        where: { userId_roleId: { userId: actor.userId, roleId: adminRole.id } },
        update: {},
        create: {
          userId: actor.userId,
          roleId: adminRole.id,
          assignedBy: "INITIAL_OWNER_BOOTSTRAP",
        },
      });

      await tx.userRole.upsert({
        where: { userId_roleId: { userId: actor.userId, roleId: bpRole.id } },
        update: {},
        create: {
          userId: actor.userId,
          roleId: bpRole.id,
          assignedBy: "INITIAL_OWNER_BOOTSTRAP",
        },
      });

      const referralCode = await ensureUserReferralCode(actor.userId, tx);
      return { allowed: true as const, referralCode };
    });

    if (!result.allowed) {
      await recordAuditLog({
        actorId: actor.userId,
        action: "OWNER_BOOTSTRAP_DENIED_ALREADY_EXISTS",
        resourceType: "User",
        resourceId: actor.userId,
        outcome: "DENY",
      });
      return NextResponse.json(
        { error: "Owner Platform sudah ditetapkan. Akses klaim telah dikunci." },
        { status: 403 }
      );
    }

    await recordAuditLog({
      actorId: actor.userId,
      action: "OWNER_BOOTSTRAP_CLAIMED",
      resourceType: "User",
      resourceId: actor.userId,
      outcome: "SUCCESS",
    });

    return NextResponse.json({
      ok: true,
      referralCode: result.referralCode,
      message: "Anda sekarang terdaftar sebagai Owner Platform (PLATFORM_ADMIN).",
    });
  } catch (err) {
    console.error("[BootstrapOwnerError]", err);
    return NextResponse.json({ error: "Gagal mengklaim akses Owner" }, { status: 500 });
  }
}
