import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionForUser, hashPassword, hashToken } from "@/lib/auth";
import { registerSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import {
  generateUniqueReferralCode,
  LEADER_ELIGIBLE_ROLES,
  notifyOwnersOfPendingApproval,
  setPrimaryBusinessRoleTx,
  setReportingUplineTx,
} from "@/services/user-hierarchy";
import type { RoleCode } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? "Data registrasi tidak valid";
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }

    const inviteTokenRaw = parsed.data.inviteToken?.trim() ?? "";
    const leaderCodeRaw = parsed.data.leaderCode?.trim().toUpperCase() ?? "";

    // Path A: Owner-approved Invitation Token -> Immediate activation with locked upline
    if (inviteTokenRaw) {
      const tokenHash = hashToken(inviteTokenRaw);
      const inv = await prisma.partnerInvitation.findUnique({
        where: { tokenHash },
        include: {
          invitedBy: {
            include: { userRoles: { include: { role: true } } },
          },
          upline: { select: { id: true, fullName: true, isActive: true, accountStatus: true } },
        },
      });

      const invitedByAdmin =
        inv?.invitedBy.userRoles.some((ur) => ur.role.code === "PLATFORM_ADMIN") ?? false;
      const isOwnerApproved = Boolean(inv?.approvedById || invitedByAdmin);

      if (
        !inv ||
        inv.status !== "PENDING" ||
        inv.revokedAt !== null ||
        inv.expiresAt < new Date() ||
        inv.inviteeEmail.toLowerCase() !== email ||
        !isOwnerApproved
      ) {
        await recordAuditLog({
          action: "INVITATION_ACCEPT_REJECTED",
          resourceType: "PartnerInvitation",
          resourceId: inv?.id,
          outcome: "DENY",
          context: {
            reason: !isOwnerApproved
              ? "Invitation not approved by Owner"
              : "Invalid, expired, revoked, or email mismatch",
          },
        });
        return NextResponse.json(
          {
            error:
              "Token undangan tidak valid, sudah kadaluarsa, belum disetujui Owner, atau email tidak sesuai.",
          },
          { status: 400 }
        );
      }

      const resolvedUplineId = inv.uplineId ?? inv.invitedById;
      const passwordHash = await hashPassword(parsed.data.password);

      const user = await prisma.$transaction(async (tx) => {
        const referralCode = await generateUniqueReferralCode(tx);
        const createdUser = await tx.user.create({
          data: {
            email,
            passwordHash,
            fullName: parsed.data.fullName.trim(),
            isActive: true,
            accountStatus: "ACTIVE",
            referralCode,
            requestedUplineId: resolvedUplineId,
            requestedRole: inv.intendedRole,
            registrationNote: parsed.data.registrationNote?.trim() || null,
            approvedById: inv.approvedById ?? inv.invitedById,
            approvedAt: new Date(),
            profile: {
              create: {
                phone: parsed.data.phone?.trim() || inv.inviteePhone || null,
                timezone: "Asia/Jakarta",
                locale: "id-ID",
                onboardingStep: 1,
                onboardingCompleted: false,
              },
            },
            partnerProfile: {
              create: {
                isAgencyAuthorized: inv.intendedRole !== "PROSPECTIVE_PARTNER",
                joinedAt: new Date(),
              },
            },
          },
        });

        await setPrimaryBusinessRoleTx(tx, {
          userId: createdUser.id,
          roleCode: inv.intendedRole,
          assignedBy: inv.approvedById ?? inv.invitedById,
        });

        await setReportingUplineTx(tx, {
          downlineId: createdUser.id,
          uplineId: resolvedUplineId,
          recruiterId: inv.invitedById,
          updateRecruiter: true,
        });

        await tx.partnerInvitation.update({
          where: { id: inv.id },
          data: {
            status: "ACCEPTED",
            acceptedAt: new Date(),
            acceptedById: createdUser.id,
          },
        });

        return createdUser;
      });

      await createSessionForUser(user.id, req.headers.get("user-agent") ?? undefined);
      await recordAuditLog({
        actorId: user.id,
        action: "USER_REGISTERED_VIA_OWNER_INVITATION",
        resourceType: "User",
        resourceId: user.id,
        outcome: "SUCCESS",
        context: { role: inv.intendedRole, uplineId: resolvedUplineId },
      });

      return NextResponse.json(
        {
          status: "ACTIVE",
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: inv.intendedRole,
          },
        },
        { status: 201 }
      );
    }

    // Path B: Leader Referral Code -> Account created as PENDING_APPROVAL (no session yet)
    if (!leaderCodeRaw) {
      return NextResponse.json(
        {
          error:
            "Pendaftaran wajib menggunakan Kode/Link Leader atau Token Undangan resmi dari Owner.",
        },
        { status: 400 }
      );
    }

    const leader = await prisma.user.findUnique({
      where: { referralCode: leaderCodeRaw },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    const isEligibleLeader =
      leader &&
      leader.isActive &&
      leader.accountStatus === "ACTIVE" &&
      leader.userRoles.some((ur) => LEADER_ELIGIBLE_ROLES.includes(ur.role.code));

    if (!isEligibleLeader) {
      return NextResponse.json(
        {
          error:
            "Kode Leader tidak ditemukan atau Leader tidak aktif. Pastikan Anda menggunakan kode/link dari Leader resmi.",
        },
        { status: 400 }
      );
    }

    const intendedRole: RoleCode = "PROSPECTIVE_PARTNER";
    const passwordHash = await hashPassword(parsed.data.password);

    const pendingUser = await prisma.$transaction(async (tx) => {
      const role = await tx.role.upsert({
        where: { code: intendedRole },
        update: {},
        create: { code: intendedRole, name: intendedRole.replace(/_/g, " ") },
      });

      return tx.user.create({
        data: {
          email,
          passwordHash,
          fullName: parsed.data.fullName.trim(),
          isActive: false,
          accountStatus: "PENDING_APPROVAL",
          requestedUplineId: leader.id,
          requestedRole: intendedRole,
          registrationNote: parsed.data.registrationNote?.trim() || null,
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
              assignedBy: `PENDING_REFERRAL:${leader.id}`,
            },
          },
        },
      });
    });

    await notifyOwnersOfPendingApproval({
      applicantName: pendingUser.fullName,
      applicantEmail: pendingUser.email,
      leaderName: leader.fullName,
    });

    await recordAuditLog({
      actorId: pendingUser.id,
      action: "USER_REGISTRATION_PENDING_APPROVAL",
      resourceType: "User",
      resourceId: pendingUser.id,
      outcome: "SUCCESS",
      context: {
        requestedRole: intendedRole,
        requestedUplineId: leader.id,
        leaderCode: leaderCodeRaw,
      },
    });

    return NextResponse.json(
      {
        status: "PENDING_APPROVAL",
        leaderName: leader.fullName,
        message: `Pendaftaran berhasil dikirim di bawah Leader ${leader.fullName}. Akun Anda akan aktif setelah disetujui oleh Owner.`,
        user: {
          id: pendingUser.id,
          email: pendingUser.email,
          fullName: pendingUser.fullName,
          accountStatus: pendingUser.accountStatus,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[RegisterError]", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat registrasi" }, { status: 500 });
  }
}
