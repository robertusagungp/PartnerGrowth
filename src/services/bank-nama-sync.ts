import type { Prisma } from "@prisma/client";
import { calculateCommission } from "@/calculations/financial";
import Decimal from "decimal.js";

const BANK_NAMA_SYNC_REF = "BANK_NAMA_SYNC";

/**
 * Synchronizes a Bank Nama contact's ALP into ALPRecord and CommissionRecord (23% simulation):
 * - If pipelineStatus === "Closed Won" and (realAlp || estimatedAlp) > 0 -> status UNVERIFIED (unless already VERIFIED/ADJUSTED)
 * - Else if estimatedAlp > 0 -> status ESTIMATED (and Commission status POTENTIAL)
 * - Otherwise cleans up any auto-synced UNVERIFIED/ESTIMATED records.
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
  const isClosedWon = params.pipelineStatus === "Closed Won";
  const rawAlp = isClosedWon
    ? (params.realAlp ?? params.estimatedAlp ?? 0)
    : (params.estimatedAlp ?? 0);
  const alpDecimal = new Decimal(rawAlp || 0).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  const existing = await tx.aLPRecord.findFirst({
    where: {
      ownerId: params.ownerId,
      contactId: params.contactId,
      policyReference: BANK_NAMA_SYNC_REF,
    },
    include: { commissions: true },
  });

  if (alpDecimal.lte(0)) {
    if (existing && (existing.status === "UNVERIFIED" || existing.status === "ESTIMATED")) {
      await tx.commissionRecord.deleteMany({
        where: { alpRecordId: existing.id, status: { in: ["UNVERIFIED", "POTENTIAL"] } },
      });
      await tx.aLPRecord.delete({ where: { id: existing.id } });
    }
    return;
  }

  const targetAlpStatus = isClosedWon ? "UNVERIFIED" : "ESTIMATED";
  const targetCommStatus = isClosedWon ? "UNVERIFIED" : "POTENTIAL";
  const productLabel = isClosedWon
    ? `Closed Won: ${params.contactName}`
    : `Estimasi (${params.pipelineStatus}): ${params.contactName}`;

  const estCommission = calculateCommission(alpDecimal, 0.23);
  const periodMonth = new Date().toISOString().slice(0, 7);

  if (existing) {
    // Never overwrite already VERIFIED or ADJUSTED records
    if (existing.status === "UNVERIFIED" || existing.status === "ESTIMATED") {
      await tx.aLPRecord.update({
        where: { id: existing.id },
        data: {
          productName: productLabel,
          premiumAmount: alpDecimal.toFixed(2),
          annualizedPremium: alpDecimal.toFixed(2),
          eligibleAlp: alpDecimal.toFixed(2),
          status: targetAlpStatus,
        },
      });
      if (
        existing.commissions[0] &&
        (existing.commissions[0].status === "UNVERIFIED" ||
          existing.commissions[0].status === "POTENTIAL")
      ) {
        await tx.commissionRecord.update({
          where: { id: existing.commissions[0].id },
          data: {
            eligiblePremium: alpDecimal.toFixed(2),
            estimatedCommission: estCommission.toFixed(2),
            status: targetCommStatus,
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
      productName: productLabel,
      premiumAmount: alpDecimal.toFixed(2),
      premiumFrequency: "ANNUAL",
      annualizedPremium: alpDecimal.toFixed(2),
      eligibilityFactor: 1,
      eligibleAlp: alpDecimal.toFixed(2),
      status: targetAlpStatus,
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
      status: targetCommStatus,
      isSimulation: true,
      periodMonth,
    },
  });
}
