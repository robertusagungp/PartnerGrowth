import type { Prisma } from "@prisma/client";
import { calculateCommission } from "@/calculations/financial";
import Decimal from "decimal.js";

const BANK_NAMA_SYNC_REF = "BANK_NAMA_SYNC";

const BANK_STATUS_TO_SALES_STAGE: Record<string, { stage: string; probability: number }> = {
  "Not Contacted": { stage: "Bank Nama", probability: 0.05 },
  Contacted: { stage: "Contacted", probability: 0.15 },
  "VC 1": { stage: "Needs Analysis Completed", probability: 0.35 },
  "VC 3": { stage: "Illustration Presented", probability: 0.55 },
  "Follow-Up": { stage: "Follow-Up", probability: 0.6 },
  "Closed Won": { stage: "Policy Inforce", probability: 1.0 },
  "Closed Lost": { stage: "Closed Lost", probability: 0.0 },
  Nurture: { stage: "On Hold", probability: 0.1 },
};

export function mapSalesStageToBankStatus(stage: string): string {
  if (stage === "Policy Inforce" || stage === "Policy Issued") return "Closed Won";
  if (stage === "Closed Lost") return "Closed Lost";
  if (stage === "On Hold") return "Nurture";
  if (stage === "Bank Nama") return "Not Contacted";
  if (stage === "Contacted" || stage === "Prospect Identified") return "Contacted";
  if (stage === "Needs Analysis Scheduled" || stage === "Needs Analysis Completed") return "VC 1";
  if (stage === "Illustration Prepared" || stage === "Illustration Presented") return "VC 3";
  return "Follow-Up";
}

/**
 * Synchronizes a Bank Nama contact into:
 * 1) ALPRecord & CommissionRecord (23% simulation)
 * 2) SalesOpportunity (when the contact has ALP > 0 or an active pipeline status)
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

  // 1. Sync ALPRecord & CommissionRecord
  const existingAlp = await tx.aLPRecord.findFirst({
    where: {
      ownerId: params.ownerId,
      contactId: params.contactId,
      policyReference: BANK_NAMA_SYNC_REF,
    },
    include: { commissions: true },
  });

  if (alpDecimal.lte(0)) {
    if (
      existingAlp &&
      (existingAlp.status === "UNVERIFIED" || existingAlp.status === "ESTIMATED")
    ) {
      await tx.commissionRecord.deleteMany({
        where: { alpRecordId: existingAlp.id, status: { in: ["UNVERIFIED", "POTENTIAL"] } },
      });
      await tx.aLPRecord.delete({ where: { id: existingAlp.id } });
    }
  } else {
    const targetAlpStatus = isClosedWon ? "UNVERIFIED" : "ESTIMATED";
    const targetCommStatus = isClosedWon ? "UNVERIFIED" : "POTENTIAL";
    const productLabel = isClosedWon
      ? `Closed Won: ${params.contactName}`
      : `Estimasi (${params.pipelineStatus}): ${params.contactName}`;

    const estCommission = calculateCommission(alpDecimal, 0.23);
    const periodMonth = new Date().toISOString().slice(0, 7);

    if (existingAlp) {
      if (existingAlp.status === "UNVERIFIED" || existingAlp.status === "ESTIMATED") {
        await tx.aLPRecord.update({
          where: { id: existingAlp.id },
          data: {
            productName: productLabel,
            premiumAmount: alpDecimal.toFixed(2),
            annualizedPremium: alpDecimal.toFixed(2),
            eligibleAlp: alpDecimal.toFixed(2),
            status: targetAlpStatus,
          },
        });
        if (
          existingAlp.commissions[0] &&
          (existingAlp.commissions[0].status === "UNVERIFIED" ||
            existingAlp.commissions[0].status === "POTENTIAL")
        ) {
          await tx.commissionRecord.update({
            where: { id: existingAlp.commissions[0].id },
            data: {
              eligiblePremium: alpDecimal.toFixed(2),
              estimatedCommission: estCommission.toFixed(2),
              status: targetCommStatus,
            },
          });
        }
      }
    } else {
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
  }

  // 2. Sync SalesOpportunity ONLY when the contact has Estimated ALP > 0
  const estAlpDecimal = new Decimal(params.estimatedAlp ?? 0).toDecimalPlaces(
    2,
    Decimal.ROUND_HALF_UP
  );
  const shouldBeInPipeline = estAlpDecimal.gt(0);

  const existingOpp = await tx.salesOpportunity.findFirst({
    where: {
      ownerId: params.ownerId,
      contactId: params.contactId,
    },
    orderBy: { createdAt: "asc" },
  });

  if (!shouldBeInPipeline) {
    if (existingOpp && existingOpp.productName === "Sinkronisasi Bank Nama") {
      await tx.salesOpportunity.delete({ where: { id: existingOpp.id } });
    }
    return;
  }

  const pipelineAlpDecimal = isClosedWon && alpDecimal.gt(0) ? alpDecimal : estAlpDecimal;

  const mapped = BANK_STATUS_TO_SALES_STAGE[params.pipelineStatus] ?? {
    stage: "Prospect Identified",
    probability: 0.1,
  };

  if (existingOpp) {
    if (existingOpp.stage !== mapped.stage) {
      await tx.salesStageHistory.create({
        data: {
          opportunityId: existingOpp.id,
          fromStage: existingOpp.stage,
          toStage: mapped.stage,
          changedById: params.ownerId,
          note: "Sinkronisasi dari Bank Nama",
        },
      });
    }
    await tx.salesOpportunity.update({
      where: { id: existingOpp.id },
      data: {
        stage: mapped.stage,
        probability: mapped.probability,
        estimatedAnnualizedPremium: pipelineAlpDecimal.toFixed(2),
        estimatedEligibleAlp: pipelineAlpDecimal.toFixed(2),
        lastActivityAt: new Date(),
      },
    });
  } else {
    await tx.salesOpportunity.create({
      data: {
        ownerId: params.ownerId,
        contactId: params.contactId,
        title: `Prospek: ${params.contactName}`,
        productName: "Sinkronisasi Bank Nama",
        stage: mapped.stage,
        premiumAmount: pipelineAlpDecimal.toFixed(2),
        premiumFrequency: "ANNUAL",
        estimatedAnnualizedPremium: pipelineAlpDecimal.toFixed(2),
        estimatedEligibleAlp: pipelineAlpDecimal.toFixed(2),
        probability: mapped.probability,
        nextAction:
          mapped.stage === "Policy Inforce"
            ? "Service & Minta Referral"
            : "Tindak lanjut sesuai jadwal",
        stageHistory: {
          create: {
            fromStage: null,
            toStage: mapped.stage,
            changedById: params.ownerId,
            note: "Dibuat otomatis dari Bank Nama",
          },
        },
      },
    });
  }
}
