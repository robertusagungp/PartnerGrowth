import { prisma } from "@/lib/prisma";
import type { SessionActor } from "@/lib/auth";
import type { RoleCode } from "@prisma/client";
import { recordAuditLog } from "./audit";

export class AuthorizationError extends Error {
  statusCode = 403;
  constructor(message = "Akses ditolak: Anda tidak memiliki izin untuk sumber daya ini.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export function hasRole(actor: SessionActor, role: RoleCode): boolean {
  return actor.roles.includes(role);
}

export function hasAnyRole(actor: SessionActor, roles: RoleCode[]): boolean {
  return roles.some((r) => actor.roles.includes(r));
}

/**
 * Enforces strict single-owner isolation for private workspace records.
 * Never allows cross-user access, even for uplines or admins by default.
 */
export async function assertOwnerAccess(
  actor: SessionActor,
  resourceOwnerId: string,
  resourceType: string,
  resourceId?: string
): Promise<void> {
  if (actor.userId !== resourceOwnerId) {
    await recordAuditLog({
      actorId: actor.userId,
      action: "CROSS_USER_ACCESS_ATTEMPT",
      resourceType,
      resourceId,
      outcome: "DENY",
      context: { attemptedOwnerId: resourceOwnerId },
    });
    throw new AuthorizationError();
  }
}

/**
 * Checks whether an upline/coach actor is authorized to view aggregated metrics
 * (NEVER private Bank Nama or private commissions) for a target downline partner.
 */
export async function canViewPartnerNetworkMetrics(
  actor: SessionActor,
  targetPartnerId: string
): Promise<boolean> {
  if (actor.userId === targetPartnerId) return true;
  if (!hasAnyRole(actor, ["BUSINESS_PARTNER", "DELEGATED_COACH"])) {
    return false;
  }

  const now = new Date();
  const edge = await prisma.partnerRelationship.findFirst({
    where: {
      uplineId: actor.userId,
      downlineId: targetPartnerId,
      canViewTeamMetrics: true,
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
    },
  });

  return edge !== null;
}

/**
 * Prevents cycles and self-loops before creating a PartnerRelationship edge.
 */
export async function assertNoHierarchyCycle(
  uplineId: string,
  downlineId: string
): Promise<void> {
  if (uplineId === downlineId) {
    throw new Error("Circular hierarchy: upline and downline cannot be the same user.");
  }

  // BFS upwards from uplineId to ensure downlineId is not already an ancestor of uplineId
  const visited = new Set<string>();
  const queue: string[] = [uplineId];
  const now = new Date();

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    const parents = await prisma.partnerRelationship.findMany({
      where: {
        downlineId: current,
        effectiveFrom: { lte: now },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
      },
      select: { uplineId: true },
    });

    for (const p of parents) {
      if (p.uplineId === downlineId) {
        throw new Error("Circular hierarchy detected: target downline is already an ancestor.");
      }
      if (!visited.has(p.uplineId)) {
        queue.push(p.uplineId);
      }
    }
  }
}
