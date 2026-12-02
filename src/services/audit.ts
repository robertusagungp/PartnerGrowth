import { prisma } from "@/lib/prisma";

export async function recordAuditLog(params: {
  actorId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  outcome: "ALLOW" | "DENY" | "SUCCESS" | "FAILURE";
  context?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId ?? null,
        outcome: params.outcome,
        contextJson: params.context ? JSON.stringify(params.context) : null,
      },
    });
  } catch (err) {
    console.error("[AuditLogError]", err instanceof Error ? err.message : "Unknown error");
  }
}
