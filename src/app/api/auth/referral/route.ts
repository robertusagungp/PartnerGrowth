import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatRoleLabel, LEADER_ELIGIBLE_ROLES } from "@/services/user-hierarchy";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawCode = searchParams.get("code")?.trim().toUpperCase() ?? "";

  if (!rawCode || rawCode.length < 4) {
    return NextResponse.json({ valid: false, error: "Kode Leader tidak valid" }, { status: 400 });
  }

  const leader = await prisma.user.findUnique({
    where: { referralCode: rawCode },
    select: {
      fullName: true,
      isActive: true,
      accountStatus: true,
      userRoles: { include: { role: true } },
      partnerProfile: { include: { careerLevel: true } },
    },
  });

  if (
    !leader ||
    !leader.isActive ||
    leader.accountStatus !== "ACTIVE" ||
    !leader.userRoles.some((ur) => LEADER_ELIGIBLE_ROLES.includes(ur.role.code))
  ) {
    return NextResponse.json(
      { valid: false, error: "Kode Leader tidak ditemukan atau tidak aktif" },
      { status: 404 }
    );
  }

  const roleCode =
    leader.userRoles.find((ur) => ur.role.code === "PLATFORM_ADMIN")?.role.code ??
    leader.userRoles.find((ur) => ur.role.code === "BUSINESS_PARTNER")?.role.code ??
    leader.userRoles[0]?.role.code ??
    "BUSINESS_PARTNER";

  return NextResponse.json({
    valid: true,
    code: rawCode,
    leaderName: leader.fullName,
    careerLevel: leader.partnerProfile?.careerLevel?.name ?? formatRoleLabel(roleCode),
  });
}
