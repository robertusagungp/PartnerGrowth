import { NextResponse } from "next/server";
import { getSessionActor, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/services/authorization";
import { adminCreateUserSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";
import {
  generateUniqueReferralCode,
  LEADER_ELIGIBLE_ROLES,
  setPrimaryBusinessRoleTx,
  setReportingUplineTx,
} from "@/services/user-hierarchy";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(actor, "PLATFORM_ADMIN")) {
    return NextResponse.json(
      { error: "Hanya Owner Platform (PLATFORM_ADMIN) yang dapat mengakses menu ini." },
      { status: 403 }
    );
  }

  const users = await prisma.user.findMany({
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      fullName: true,
      isActive: true,
      accountStatus: true,
      referralCode: true,
      requestedUplineId: true,
      requestedRole: true,
      registrationNote: true,
      approvedById: true,
      approvedAt: true,
      rejectedById: true,
      rejectedAt: true,
      rejectionReason: true,
      createdAt: true,
      requestedUpline: {
        select: { id: true, fullName: true, email: true },
      },
      profile: {
        select: { phone: true, city: true, onboardingCompleted: true },
      },
      partnerProfile: {
        select: {
          careerLevel: { select: { code: true, name: true } },
          isAgencyAuthorized: true,
        },
      },
      userRoles: {
        include: { role: { select: { code: true, name: true } } },
      },
      uplineEdges: {
        where: { effectiveTo: null },
        include: {
          upline: { select: { id: true, fullName: true, email: true } },
        },
      },
      downlineEdges: {
        where: { basis: "REPORTING_UPLINE", effectiveTo: null },
        select: { downlineId: true },
      },
    },
  });

  const formattedUsers = users.map((u) => {
    const roles = u.userRoles.map((ur) => ur.role.code);
    const reportingEdge = u.uplineEdges.find((e) => e.basis === "REPORTING_UPLINE");
    const recruiterEdge = u.uplineEdges.find((e) => e.basis === "RECRUITER");
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      phone: u.profile?.phone ?? null,
      isActive: u.isActive,
      accountStatus: u.accountStatus,
      referralCode: u.referralCode,
      roles,
      careerLevel: u.partnerProfile?.careerLevel?.name ?? null,
      requestedUpline: u.requestedUpline,
      requestedRole: u.requestedRole,
      registrationNote: u.registrationNote,
      approvedAt: u.approvedAt,
      rejectedAt: u.rejectedAt,
      rejectionReason: u.rejectionReason,
      createdAt: u.createdAt,
      upline: reportingEdge
        ? {
            id: reportingEdge.upline.id,
            fullName: reportingEdge.upline.fullName,
            email: reportingEdge.upline.email,
          }
        : null,
      recruiter: recruiterEdge
        ? {
            id: recruiterEdge.upline.id,
            fullName: recruiterEdge.upline.fullName,
          }
        : null,
      directDownlineCount: u.downlineEdges.length,
    };
  });

  // Sort pending requests first, then newest
  formattedUsers.sort((a, b) => {
    if (a.accountStatus === "PENDING_APPROVAL" && b.accountStatus !== "PENDING_APPROVAL") return -1;
    if (b.accountStatus === "PENDING_APPROVAL" && a.accountStatus !== "PENDING_APPROVAL") return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const eligibleLeaders = formattedUsers
    .filter(
      (u) =>
        u.isActive &&
        u.accountStatus === "ACTIVE" &&
        u.roles.some((r) => LEADER_ELIGIBLE_ROLES.includes(r))
    )
    .map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      roles: u.roles,
      referralCode: u.referralCode,
    }));

  const summary = {
    total: formattedUsers.length,
    pendingCount: formattedUsers.filter((u) => u.accountStatus === "PENDING_APPROVAL").length,
    activeCount: formattedUsers.filter((u) => u.accountStatus === "ACTIVE").length,
    suspendedCount: formattedUsers.filter((u) => u.accountStatus === "SUSPENDED").length,
    rejectedCount: formattedUsers.filter((u) => u.accountStatus === "REJECTED").length,
    orphanActiveCount: formattedUsers.filter(
      (u) =>
        u.accountStatus === "ACTIVE" &&
        !u.roles.includes("PLATFORM_ADMIN") &&
        u.upline === null
    ).length,
  };

  return NextResponse.json({
    users: formattedUsers,
    eligibleLeaders,
    summary,
  });
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(actor, "PLATFORM_ADMIN")) {
    return NextResponse.json(
      { error: "Hanya Owner Platform yang dapat menambahkan user secara langsung." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = adminCreateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data user tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }

    const upline = await prisma.user.findUnique({
      where: { id: parsed.data.uplineId },
      select: { id: true, fullName: true, isActive: true, accountStatus: true },
    });
    if (!upline || !upline.isActive || upline.accountStatus !== "ACTIVE") {
      return NextResponse.json(
        { error: "Leader / Upline yang dipilih tidak ditemukan atau tidak aktif." },
        { status: 400 }
      );
    }

    const recruiterId = parsed.data.recruiterId || upline.id;
    const passwordHash = await hashPassword(parsed.data.password);

    const createdUser = await prisma.$transaction(async (tx) => {
      const referralCode = await generateUniqueReferralCode(tx);
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName: parsed.data.fullName.trim(),
          isActive: true,
          accountStatus: "ACTIVE",
          referralCode,
          requestedUplineId: upline.id,
          requestedRole: parsed.data.role,
          registrationNote: parsed.data.registrationNote?.trim() || null,
          approvedById: actor.userId,
          approvedAt: new Date(),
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
              isAgencyAuthorized: parsed.data.role !== "PROSPECTIVE_PARTNER",
              joinedAt: new Date(),
            },
          },
        },
      });

      await setPrimaryBusinessRoleTx(tx, {
        userId: user.id,
        roleCode: parsed.data.role,
        assignedBy: actor.userId,
      });

      await setReportingUplineTx(tx, {
        downlineId: user.id,
        uplineId: upline.id,
        recruiterId,
        updateRecruiter: true,
      });

      return user;
    });

    await recordAuditLog({
      actorId: actor.userId,
      action: "OWNER_CREATED_USER",
      resourceType: "User",
      resourceId: createdUser.id,
      outcome: "SUCCESS",
      context: {
        role: parsed.data.role,
        uplineId: upline.id,
        recruiterId,
      },
    });

    return NextResponse.json(
      {
        user: {
          id: createdUser.id,
          email: createdUser.email,
          fullName: createdUser.fullName,
          referralCode: createdUser.referralCode,
          uplineName: upline.fullName,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat user baru";
    console.error("[AdminCreateUserError]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
