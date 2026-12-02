import type { Prisma } from "@prisma/client";
import { calculateCommission } from "@/calculations/financial";
import Decimal from "decimal.js";

const BANK_NAMA_SYNC_REF = "BANK_NAMA_SYNC";

/**
 * Synchronizes a Bank Nama contact's Closed Won ALP (realAlp ?? estimatedAlp)
 * into ALPRecord and CommissionRecord (23% simulation) without double-counting
 * or silently overwriting already-verified financial records.
 */
export async function syncClosedWonAlpForContact(
  tx: Prisma.TransactionClient,
  params: {
    ownerId: string;
    contactId: string;
    contactName: string;
    pipelineStatus: string;
    realAlp: Decimal.Value | null | undefined;
    estimatedAlp: Decimal.Value | null | undefined;
  }
): Promise<void> {
  const rawAlp = params.realAlp ?? params.estimatedAlp ?? 0;
  const alpDecimal = new Decimal(rawAlp || 0).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  const existing = await tx.aLPRecord.findFirst({
    where: {
      ownerId: params.ownerId,
      contactId: params.contactId,
      policyReference: BANK_NAMA_SYNC_REF,
    },
    include: { commissions: true },
  });

  if (params.pipelineStatus !== "Closed Won" || alpDecimal.lte(0)) {
    if (existing && existing.status === "UNVERIFIED") {
      await tx.commissionRecord.deleteMany({
        where: { alpRecordId: existing.id, status: "UNVERIFIED" },
      });
      await tx.aLPRecord.delete({ where: { id: existing.id } });
    }
    return;
  }

  const estCommission = calculateCommission(alpDecimal, 0.23);
  const periodMonth = new Date().toISOString().slice(0, 7);

  if (existing) {
    // Only auto-update if still UNVERIFIED; verified records must go through adjustment flow
    if (existing.status === "UNVERIFIED") {
      await tx.aLPRecord.update({
        where: { id: existing.id },
        data: {
          productName: `Closed Won: ${params.contactName}`,
          premiumAmount: alpDecimal.toFixed(2),
          annualizedPremium: alpDecimal.toFixed(2),
          eligibleAlp: alpDecimal.toFixed(2),
        },
      });
      if (existing.commissions[0] && existing.commissions[0].status === "UNVERIFIED") {
        await tx.commissionRecord.update({
          where: { id: existing.commissions[0].id },
          data: {
            eligiblePremium: alpDecimal.toFixed(2),
            estimatedCommission: estCommission.toFixed(2),
          },
        });
      }
    }
    return;
  }

  const alp = await tx.aLPRecord.create({
    data: {
      ownerId: params.ownerId,
      contactId: params.contactId,
      policyReference: BANK_NAMA_SYNC_REF,
      productName: `Closed Won: ${params.contactName}`,
      premiumAmount: alpDecimal.toFixed(2),
      premiumFrequency: "ANNUAL",
      annualizedPremium: alpDecimal.toFixed(2),
      eligibilityFactor: 1,
      eligibleAlp: alpDecimal.toFixed(2),
      status: "UNVERIFIED",
      isSimulation: true,
    },
  });

  await tx.commissionRecord.create({
    data: {
      ownerId: params.ownerId,
      alpRecordId: alp.id,
      commissionType: "PERSONAL",
      eligiblePremium: alpDecimal.toFixed(2),
      rateApplied: 0.23,
      estimatedCommission: estCommission.toFixed(2),
      status: "UNVERIFIED",
      isSimulation: true,
      periodMonth,
    },
  });
}
