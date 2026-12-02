import Decimal from "decimal.js";

export interface CareerRuleInput {
  personalAlpTarget: Decimal.Value;
  teamAlpTarget: Decimal.Value;
  recruitmentTarget: number;
  activePartnerTarget: number;
  isSimulation: boolean;
}

export interface CareerActualInput {
  recognizedPersonalAlp: Decimal.Value;
  expectedPipelineAlp: Decimal.Value;
  recognizedTeamAlp: Decimal.Value;
  recruitedCount: number;
  activePartnerCount: number;
  officialPromotionConfirmed?: boolean;
}

export type CareerEligibilityState =
  | "IN_PROGRESS"
  | "TARGET_ALP_REACHED_UNVERIFIED"
  | "REQUIREMENTS_MET_SIMULATION"
  | "PROMOTION_CONFIRMED";

export interface CareerProgressResult {
  personalAlpProgressPct: number;
  teamAlpProgressPct: number;
  personalAlpGap: string;
  teamAlpGap: string;
  projectedPersonalAlpWithPipeline: string;
  eligibilityState: CareerEligibilityState;
  isSimulation: boolean;
}

function pct(actual: Decimal, target: Decimal): number {
  if (target.lte(0)) return 100;
  return Math.min(100, actual.div(target).mul(100).toDecimalPlaces(2).toNumber());
}

export function evaluateCareerProgress(
  rule: CareerRuleInput,
  actual: CareerActualInput
): CareerProgressResult {
  const pTarget = new Decimal(rule.personalAlpTarget);
  const pActual = new Decimal(actual.recognizedPersonalAlp);
  const pPipeline = new Decimal(actual.expectedPipelineAlp);
  const tTarget = new Decimal(rule.teamAlpTarget);
  const tActual = new Decimal(actual.recognizedTeamAlp);

  const personalAlpGap = Decimal.max(0, pTarget.minus(pActual)).toFixed(2);
  const teamAlpGap = Decimal.max(0, tTarget.minus(tActual)).toFixed(2);
  const projectedWithPipeline = pActual.plus(pPipeline).toFixed(2);

  const alpReached = pActual.gte(pTarget) && tActual.gte(tTarget);
  const allMet =
    alpReached &&
    actual.recruitedCount >= rule.recruitmentTarget &&
    actual.activePartnerCount >= rule.activePartnerTarget;

  let eligibilityState: CareerEligibilityState = "IN_PROGRESS";
  if (actual.officialPromotionConfirmed) {
    eligibilityState = "PROMOTION_CONFIRMED";
  } else if (allMet) {
    eligibilityState = "REQUIREMENTS_MET_SIMULATION";
  } else if (alpReached) {
    eligibilityState = "TARGET_ALP_REACHED_UNVERIFIED";
  }

  return {
    personalAlpProgressPct: pct(pActual, pTarget),
    teamAlpProgressPct: pct(tActual, tTarget),
    personalAlpGap,
    teamAlpGap,
    projectedPersonalAlpWithPipeline: projectedWithPipeline,
    eligibilityState,
    isSimulation: rule.isSimulation,
  };
}
