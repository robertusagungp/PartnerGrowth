import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionForUser, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/validation/schemas";
import { recordAuditLog } from "@/services/audit";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Email dan kata sandi wajib diisi" }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { userRoles: { include: { role: true } } },
    });

    if (!user || !user.isActive || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      await recordAuditLog({
        actorId: user?.id ?? null,
        action: "LOGIN_FAILED",
        resourceType: "Session",
        outcome: "FAILURE",
      });
      return NextResponse.json({ error: "Email atau kata sandi salah" }, { status: 401 });
    }

    await createSessionForUser(user.id, req.headers.get("user-agent") ?? undefined);
    await recordAuditLog({
      actorId: user.id,
      action: "LOGIN_SUCCESS",
      resourceType: "Session",
      outcome: "SUCCESS",
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: user.userRoles.map((ur) => ur.role.code),
      },
    });
  } catch (err) {
    console.error("[LoginError]", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat masuk" }, { status: 500 });
  }
}
