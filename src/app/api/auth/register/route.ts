import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionForUser, hashPassword, hashToken } from "@/lib/auth";
import { registerSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import type { RoleCode } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data registrasi tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }

    let intendedRole: RoleCode = "PROSPECTIVE_PARTNER";
    let validInvitationId: string | null = null;
    let invitedById: string | null = null;

    if (parsed.data.inviteToken) {
      const tokenHash = hashToken(parsed.data.inviteToken.trim());
      const inv = await prisma.partnerInvitation.findUnique({
        where: { tokenHash },
      });

      if (
        !inv ||
        inv.status !== "PENDING" ||
        inv.revokedAt !== null ||
        inv.expiresAt < new Date() ||
        inv.inviteeEmail.toLowerCase() !== email
      ) {
        await recordAuditLog({
          action: "INVITATION_ACCEPT_REJECTED",
          resourceType: "PartnerInvitation",
          resourceId: inv?.id,
          outcome: "DENY",
          context: { reason: "Invalid, expired, revoked, or email mismatch" },
        });
        return NextResponse.json(
          { error: "Undangan tidak valid, sudah kadaluarsa, atau telah dicabut." },
          { status: 400 }
        );
      }

      intendedRole = inv.intendedRole;
      validInvitationId = inv.id;
      invitedById = inv.invitedById;
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.$transaction(async (tx) => {
      const role = await tx.role.upsert({
        where: { code: intendedRole },
        update: {},
        create: { code: intendedRole, name: intendedRole.replace(/_/g, " ") },
      });

      const createdUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName: parsed.data.fullName.trim(),
          profile: {
            create: {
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
              assignedBy: invitedById ?? "SELF_REGISTRATION",
            },
          },
        },
      });

      if (validInvitationId && invitedById) {
        await tx.partnerInvitation.update({
          where: { id: validInvitationId },
          data: {
            status: "ACCEPTED",
            acceptedAt: new Date(),
            acceptedById: createdUser.id,
          },
        });

        await tx.partnerRelationship.create({
          data: {
            uplineId: invitedById,
            downlineId: createdUser.id,
            basis: "RECRUITER",
            canViewTeamMetrics: true,
            canCoach: true,
          },
        });
      }

      return createdUser;
    });

    await createSessionForUser(user.id, req.headers.get("user-agent") ?? undefined);
    await recordAuditLog({
      actorId: user.id,
      action: "USER_REGISTERED",
      resourceType: "User",
      resourceId: user.id,
      outcome: "SUCCESS",
      context: { role: intendedRole, viaInvitation: Boolean(validInvitationId) },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: intendedRole,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[RegisterError]", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat registrasi" }, { status: 500 });
  }
}
