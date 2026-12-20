import { NextResponse } from "next/server";
import { getSessionActor, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAnyRole } from "@/services/authorization";
import { leaderNominateUserSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import {
  ensureUserReferralCode,
  LEADER_ELIGIBLE_ROLES,
  notifyOwnersOfPendingApproval,
} from "@/services/user-hierarchy";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(actor, LEADER_ELIGIBLE_ROLES)) {
    return NextResponse.json(
      { error: "Fitur pengajuan anggota baru hanya tersedia untuk Leader terotorisasi." },
      { status: 403 }
    );
  }

  const [referralCode, nominations] = await Promise.all([
    ensureUserReferralCode(actor.userId),
    prisma.user.findMany({
      where: { requestedUplineId: actor.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        accountStatus: true,
        requestedRole: true,
        registrationNote: true,
        rejectionReason: true,
        createdAt: true,
        approvedAt: true,
        profile: { select: { phone: true } },
      },
    }),
  ]);

  return NextResponse.json({
    referralCode,
    nominations: nominations.map((n) => ({
      id: n.id,
      fullName: n.fullName,
      email: n.email,
      phone: n.profile?.phone ?? null,
      accountStatus: n.accountStatus,
      requestedRole: n.requestedRole,
      registrationNote: n.registrationNote,
      rejectionReason: n.rejectionReason,
      createdAt: n.createdAt,
      approvedAt: n.approvedAt,
    })),
  });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(actor, LEADER_ELIGIBLE_ROLES)) {
    return NextResponse.json(
      { error: "Hanya Leader terotorisasi yang dapat mengajukan calon anggota baru." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = leaderNominateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }

    // Default upline is the nominating leader themselves.
    // A BP/Admin may also nominate under one of their direct active downlines.
    let targetUplineId = actor.userId;
    let targetUplineName = actor.fullName;

    if (parsed.data.uplineId && parsed.data.uplineId !== actor.userId) {
      const isAdmin = hasAnyRole(actor, ["PLATFORM_ADMIN"]);
      if (!isAdmin) {
        const edge = await prisma.partnerRelationship.findFirst({
          where: {
            uplineId: actor.userId,
            downlineId: parsed.data.uplineId,
            effectiveTo: null,
          },
          include: {
            downline: { select: { id: true, fullName: true, isActive: true, accountStatus: true } },
          },
        });
        if (!edge || !edge.downline.isActive || edge.downline.accountStatus !== "ACTIVE") {
          return NextResponse.json(
            {
              error:
                "Anda hanya dapat menempatkan calon anggota di bawah diri sendiri atau downline aktif Anda.",
            },
            { status: 403 }
          );
        }
        targetUplineId = edge.downline.id;
        targetUplineName = edge.downline.fullName;
      } else {
        const upline = await prisma.user.findUnique({
          where: { id: parsed.data.uplineId },
          select: { id: true, fullName: true, isActive: true, accountStatus: true },
        });
        if (!upline || !upline.isActive || upline.accountStatus !== "ACTIVE") {
          return NextResponse.json(
            { error: "Leader / Upline yang dipilih tidak aktif." },
            { status: 400 }
          );
        }
        targetUplineId = upline.id;
        targetUplineName = upline.fullName;
      }
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const nominatedUser = await prisma.$transaction(async (tx) => {
      const role = await tx.role.upsert({
        where: { code: parsed.data.intendedRole },
        update: {},
        create: {
          code: parsed.data.intendedRole,
          name: parsed.data.intendedRole.replace(/_/g, " "),
        },
      });

      return tx.user.create({
        data: {
          email,
          passwordHash,
          fullName: parsed.data.fullName.trim(),
          isActive: false,
          accountStatus: "PENDING_APPROVAL",
          requestedUplineId: targetUplineId,
          requestedRole: parsed.data.intendedRole,
          registrationNote: parsed.data.registrationNote?.trim() || `Diajukan oleh Leader ${actor.fullName}`,
          profile: {
            create: {
              phone: parsed.data.phone?.trim() || null,
              timezone: "Asia/Jakarta",
              locale: "id-ID",
              onboardingStep: 1,
              onboardingCompleted: false,
            },
          },
          partnerProfile: {
            create: {
              isAgencyAuthorized: false,
            },
          },
          userRoles: {
            create: {
              roleId: role.id,
              assignedBy: `NOMINATED_BY:${actor.userId}`,
            },
          },
        },
      });
    });

    await notifyOwnersOfPendingApproval({
      applicantName: nominatedUser.fullName,
      applicantEmail: nominatedUser.email,
      leaderName: targetUplineName,
    });

    await recordAuditLog({
      actorId: actor.userId,
      action: "LEADER_NOMINATED_USER",
      resourceType: "User",
      resourceId: nominatedUser.id,
      outcome: "SUCCESS",
      context: {
        requestedUplineId: targetUplineId,
        requestedRole: parsed.data.intendedRole,
      },
    });

    return NextResponse.json(
      {
        nomination: {
          id: nominatedUser.id,
          fullName: nominatedUser.fullName,
          email: nominatedUser.email,
          accountStatus: nominatedUser.accountStatus,
          uplineName: targetUplineName,
        },
        message: `Pengajuan ${nominatedUser.fullName} (Leader: ${targetUplineName}) berhasil dikirim ke Inbox Approval Owner.`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[LeaderNominateError]", err);
    return NextResponse.json({ error: "Gagal mengajukan anggota baru" }, { status: 500 });
  }
}
