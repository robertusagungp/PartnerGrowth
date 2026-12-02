import Decimal from "decimal.js";

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export type PremiumFrequency = "MONTHLY" | "QUARTERLY" | "SEMIANNUAL" | "ANNUAL" | "SINGLE";

const FREQUENCY_MULTIPLIER: Record<PremiumFrequency, number> = {
  MONTHLY: 12,
  QUARTERLY: 4,
  SEMIANNUAL: 2,
  ANNUAL: 1,
  SINGLE: 1,
};

export function roundCurrency(value: Decimal.Value): string {
  return new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
}

/**
 * Computes Annualized Premium using exact Decimal arithmetic.
 */
export function calculateAnnualizedPremium(
  premiumAmount: Decimal.Value,
  frequency: PremiumFrequency
): Decimal {
  const amount = new Decimal(premiumAmount);
  if (amount.isNegative()) {
    throw new Error("Premium amount cannot be negative");
  }
  const multiplier = FREQUENCY_MULTIPLIER[frequency];
  return amount.mul(multiplier).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

/**
 * Computes Eligible ALP = Annualized Premium * eligibilityFactor.
 * Default SINGLE premium eligibilityFactor is 0.10 in simulation unless overridden.
 */
export function calculateEligibleALP(
  annualizedPremium: Decimal.Value,
  eligibilityFactor: Decimal.Value = 1
): Decimal {
  const factor = new Decimal(eligibilityFactor);
  if (factor.isNegative() || factor.gt(1)) {
    throw new Error("Eligibility factor must be between 0 and 1");
  }
  return new Decimal(annualizedPremium).mul(factor).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export interface ExpectedAlpItem {
  estimatedEligibleAlp: Decimal.Value;
  probability: Decimal.Value; // 0..1
}

/**
 * Computes Expected ALP = SUM(estimatedEligibleAlp * probability).
 */
export function calculateExpectedALP(items: ExpectedAlpItem[]): Decimal {
  return items
    .reduce((acc, item) => {
      const alp = new Decimal(item.estimatedEligibleAlp);
      const prob = new Decimal(item.probability);
      if (prob.isNegative() || prob.gt(1)) {
        throw new Error("Probability must be between 0 and 1");
      }
      return acc.plus(alp.mul(prob));
    }, new Decimal(0))
    .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

/**
 * Computes Simulation Commission = eligiblePremium * commissionRate.
 * Default planning assumption: 0.23 (23%).
 */
export function calculateCommission(
  eligiblePremium: Decimal.Value,
  commissionRate: Decimal.Value = 0.23
): Decimal {
  const rate = new Decimal(commissionRate);
  if (rate.isNegative() || rate.gt(1)) {
    throw new Error("Commission rate must be between 0 and 1");
  }
  return new Decimal(eligiblePremium).mul(rate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export interface IncomeGoalInput {
  targetAnnualIncome: Decimal.Value;
  averageEligiblePremium: Decimal.Value;
  commissionRate: Decimal.Value; // e.g. 0.23
  closingConversionRate: Decimal.Value; // e.g. 0.25
  currentEligibleAlp?: Decimal.Value;
}

export interface IncomeGoalPlan {
  requiredEligiblePremium: string;
  requiredClosings: number;
  requiredPipelineVolume: string;
  alpGap: string;
  isSimulation: true;
}

export function calculateIncomeGoalPlan(input: IncomeGoalInput): IncomeGoalPlan {
  const targetIncome = new Decimal(input.targetAnnualIncome);
  const avgPrem = new Decimal(input.averageEligiblePremium);
  const commRate = new Decimal(input.commissionRate);
  const convRate = new Decimal(input.closingConversionRate);
  const currentAlp = new Decimal(input.currentEligibleAlp ?? 0);

  if (commRate.lte(0) || avgPrem.lte(0) || convRate.lte(0)) {
    throw new Error("Commission rate, average premium, and conversion rate must be > 0");
  }

  const requiredPremium = targetIncome.div(commRate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const requiredClosings = Math.ceil(requiredPremium.div(avgPrem).toNumber());
  const requiredPipelineVolume = requiredPremium
    .div(convRate)
    .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const gap = Decimal.max(0, requiredPremium.minus(currentAlp)).toDecimalPlaces(
    2,
    Decimal.ROUND_HALF_UP
  );

  return {
    requiredEligiblePremium: requiredPremium.toFixed(2),
    requiredClosings,
    requiredPipelineVolume: requiredPipelineVolume.toFixed(2),
    alpGap: gap.toFixed(2),
    isSimulation: true,
  };
}

export interface ReverseFunnelInput {
  desiredAlp: Decimal.Value;
  averageAlpPerClosing: Decimal.Value;
  closingPerPresentationRate: Decimal.Value; // e.g. 0.30
  presentationPerNeedsAnalysisRate: Decimal.Value; // e.g. 0.60
  needsAnalysisPerConversationRate: Decimal.Value; // e.g. 0.30
}

export function calculateReverseFunnel(input: ReverseFunnelInput) {
  const desired = new Decimal(input.desiredAlp);
  const avgAlp = new Decimal(input.averageAlpPerClosing);
  if (avgAlp.lte(0)) throw new Error("Average ALP per closing must be > 0");

  const closings = Math.ceil(desired.div(avgAlp).toNumber());
  const presentations = Math.ceil(closings / Number(input.closingPerPresentationRate));
  const needsAnalysis = Math.ceil(presentations / Number(input.presentationPerNeedsAnalysisRate));
  const conversations = Math.ceil(needsAnalysis / Number(input.needsAnalysisPerConversationRate));

  return {
    requiredClosings: closings,
    requiredPresentations: presentations,
    requiredNeedsAnalysis: needsAnalysis,
    requiredConversations: conversations,
  };
}
