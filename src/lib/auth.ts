import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import type { RoleCode } from "@prisma/client";

export const SESSION_COOKIE_NAME = "pgos_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be set and at least 32 characters in production");
    }
    return new TextEncoder().encode("dev_only_fallback_secret_change_me_32_chars");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export interface SessionActor {
  userId: string;
  email: string;
  fullName: string;
  roles: RoleCode[];
  sessionId: string;
}

export async function createSessionForUser(userId: string, userAgent?: string) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: userAgent?.slice(0, 255),
    },
  });

  const jwt = await new SignJWT({ sid: session.id, sub: userId, tok: rawToken })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return session;
}

export async function getSessionActor(): Promise<SessionActor | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecretKey());
    const sid = payload.sid as string | undefined;
    const rawToken = payload.tok as string | undefined;
    if (!sid || !rawToken) return null;

    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        user: {
          include: {
            userRoles: { include: { role: true } },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt < new Date() ||
      session.tokenHash !== hashToken(rawToken) ||
      !session.user.isActive ||
      session.user.accountStatus !== "ACTIVE"
    ) {
      return null;
    }

    return {
      userId: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      roles: session.user.userRoles.map((ur) => ur.role.code),
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(): Promise<void> {
  const actor = await getSessionActor();
  if (actor) {
    await prisma.session.update({
      where: { id: actor.sessionId },
      data: { revokedAt: new Date() },
    });
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
