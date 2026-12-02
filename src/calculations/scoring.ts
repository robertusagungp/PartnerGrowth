import Decimal from "decimal.js";

export type ScoringRuleCode = "legacy-excel-v1" | "corrected-need-v1-draft";

export const SAVINGS_SCORE_MAP: Record<string, number> = {
  Unknown: 0,
  "< Rp25 jt": 1,
  "Rp25–100 jt": 2,
  "Rp100–250 jt": 3,
  "Rp250–500 jt": 4,
  "> Rp500 jt": 5,
};

export const PROTECTION_BASE_MAP: Record<string, number> = {
  Unknown: 0,
  None: 5,
  Basic: 4,
  Moderate: 3,
  Adequate: 1,
};

export const LIFE_EVENT_HINT_MAP: Record<string, number> = {
  Unknown: 0,
  None: 1,
  Marriage: 4,
  "New Child": 5,
  "New Home / Loan": 4,
  "New Business": 4,
  "Income Increase": 3,
};

export interface ProspectScoringInput {
  relationshipStrength?: number | null; // 1..5
  estLiquidSavingsRange?: string | null;
  existingProtection?: string | null;
  majorLifeEvent?: string | null;
  dependentsCount?: number | null;
  readinessScore?: number | null; // 1..5
  referralPotentialScore?: number | null; // 1..5
  pipelineStatus?: string | null;
  doNotContact?: boolean;
  ruleVersion?: ScoringRuleCode;
}

export interface ProspectScoringResult {
  ruleVersion: ScoringRuleCode;
  isDraftRule: boolean;
  savingsScore: number | null;
  protectionNeedScore: number | null;
  priorityScore: number | null; // 0..100, null = insufficient data
  segment: string;
  suggestedNextStep: string;
  activeWeightSum: number;
  dataConfidence: number; // 0..100
  missingFields: string[];
  factors: Array<{ name: string; score: number | null; weight: number }>;
}

const WEIGHTS = {
  relationshipStrength: 30,
  savings: 50,
  protectionNeed: 10,
  readiness: 5,
  referralPotential: 5,
} as const;

function resolveSegment(score: number | null): string {
  if (score === null) return "Insufficient Data";
  if (score >= 80) return "A - Prioritas Tinggi";
  if (score >= 65) return "B - Potensial";
  if (score >= 50) return "C - Nurture";
  return "D - Low Priority";
}

function resolveSuggestedNextStep(
  score: number | null,
  pipelineStatus?: string | null,
  doNotContact?: boolean
): string {
  if (doNotContact) return "Do Not Contact (Izin Dibatasi)";
  if (pipelineStatus === "Closed Won") return "Service & Minta Referral";
  if (score === null) return "Lengkapi Data Profil";
  if (score >= 80) return "Jadwalkan Needs Analysis";
  if (score >= 65) return "Mulai Percakapan Hangat";
  if (score >= 50) return "Edukasi / Nurture";
  return "Jaga Relasi";
}

export function calculateProspectScore(input: ProspectScoringInput): ProspectScoringResult {
  const ruleVersion: ScoringRuleCode = input.ruleVersion ?? "corrected-need-v1-draft";
  const isDraftRule = ruleVersion === "corrected-need-v1-draft";
  const missingFields: string[] = [];

  const rel =
    input.relationshipStrength && input.relationshipStrength > 0
      ? Math.min(5, Math.max(1, input.relationshipStrength))
      : null;
  if (rel === null) missingFields.push("relationshipStrength");

  const rawSavings = input.estLiquidSavingsRange
    ? SAVINGS_SCORE_MAP[input.estLiquidSavingsRange] ?? 0
    : 0;
  const savingsScore = rawSavings > 0 ? rawSavings : null;
  if (savingsScore === null) missingFields.push("estLiquidSavingsRange");

  const baseProt = input.existingProtection
    ? PROTECTION_BASE_MAP[input.existingProtection] ?? 0
    : 0;
  let protectionNeedScore: number | null = null;
  if (baseProt > 0) {
    if (ruleVersion === "corrected-need-v1-draft") {
      const lifeEventHint = input.majorLifeEvent
        ? LIFE_EVENT_HINT_MAP[input.majorLifeEvent] ?? 0
        : 0;
      const hasBoost =
        (input.dependentsCount !== null &&
          input.dependentsCount !== undefined &&
          input.dependentsCount >= 2) ||
        lifeEventHint >= 4;
      protectionNeedScore = Math.min(5, baseProt + (hasBoost ? 1 : 0));
    } else {
      protectionNeedScore = baseProt;
    }
  } else {
    missingFields.push("existingProtection");
  }

  const readiness =
    input.readinessScore && input.readinessScore > 0
      ? Math.min(5, Math.max(1, input.readinessScore))
      : null;
  if (readiness === null) missingFields.push("readinessScore");

  const referral =
    input.referralPotentialScore && input.referralPotentialScore > 0
      ? Math.min(5, Math.max(1, input.referralPotentialScore))
      : null;
  if (referral === null) missingFields.push("referralPotentialScore");

  const factors = [
    { name: "Relationship Strength", score: rel, weight: WEIGHTS.relationshipStrength },
    { name: "Est. Liquid Savings", score: savingsScore, weight: WEIGHTS.savings },
    { name: "Protection Need", score: protectionNeedScore, weight: WEIGHTS.protectionNeed },
    { name: "Timing / Readiness", score: readiness, weight: WEIGHTS.readiness },
    { name: "Referral Potential", score: referral, weight: WEIGHTS.referralPotential },
  ];

  let weightedSum = new Decimal(0);
  let activeWeightSum = 0;

  for (const f of factors) {
    if (f.score !== null && f.score > 0) {
      weightedSum = weightedSum.plus(new Decimal(f.score).mul(f.weight));
      activeWeightSum += f.weight;
    }
  }

  const priorityScore =
    activeWeightSum > 0
      ? weightedSum.div(activeWeightSum).mul(20).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber()
      : null;

  const dataConfidence = new Decimal(activeWeightSum).toDecimalPlaces(2).toNumber();

  return {
    ruleVersion,
    isDraftRule,
    savingsScore,
    protectionNeedScore,
    priorityScore,
    segment: resolveSegment(priorityScore),
    suggestedNextStep: resolveSuggestedNextStep(
      priorityScore,
      input.pipelineStatus,
      input.doNotContact
    ),
    activeWeightSum,
    dataConfidence,
    missingFields,
    factors,
  };
}

/**
 * Independent Customer Opportunity Score (focuses on consent, readiness, needs & stage — NOT wealth alone).
 */
export function calculateCustomerOpportunityScore(params: {
  hasContactConsent: boolean;
  readinessScore?: number | null;
  hasAgreedFollowUp: boolean;
  pipelineStageIndex: number; // 0..13
  doNotContact?: boolean;
}): number {
  if (params.doNotContact || !params.hasContactConsent) return 0;
  const readiness = params.readinessScore ? Math.min(5, Math.max(1, params.readinessScore)) * 8 : 0; // max 40
  const followUp = params.hasAgreedFollowUp ? 25 : 0;
  const stage = Math.min(35, Math.max(0, params.pipelineStageIndex * 3));
  return Math.min(100, readiness + followUp + stage);
}

/**
 * Independent Recruitment Opportunity Score (interest, engagement, agreed next steps, onboarding readiness).
 */
export function calculateRecruitmentOpportunityScore(params: {
  expressedInterest?: number | null; // 1..5
  hasAgreedNextAction: boolean;
  onboardingProgress: number; // 0..100
  doNotContact?: boolean;
}): number {
  if (params.doNotContact) return 0;
  const interest = params.expressedInterest
    ? Math.min(5, Math.max(1, params.expressedInterest)) * 10
    : 0; // max 50
  const nextAction = params.hasAgreedNextAction ? 25 : 0;
  const onboarding = Math.min(25, Math.round(params.onboardingProgress * 0.25));
  return Math.min(100, interest + nextAction + onboarding);
}

/**
 * Independent Referral Opportunity Score.
 */
export function calculateReferralOpportunityScore(params: {
  referralPotentialScore?: number | null; // 1..5
  relationshipStrength?: number | null; // 1..5
  successfulReferralsCount: number;
}): number {
  const ref = params.referralPotentialScore ? params.referralPotentialScore * 10 : 0; // max 50
  const rel = params.relationshipStrength ? params.relationshipStrength * 6 : 0; // max 30
  const trackRecord = Math.min(20, params.successfulReferralsCount * 5);
  return Math.min(100, ref + rel + trackRecord);
}

/**
 * Follow-up Urgency Score (0..100).
 */
export function calculateFollowUpUrgencyScore(params: {
  nextFollowUpAt?: Date | null;
  now?: Date;
  doNotContact?: boolean;
}): number {
  if (params.doNotContact || !params.nextFollowUpAt) return 0;
  const now = params.now ?? new Date();
  const diffDays = (params.nextFollowUpAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays < -7) return 100;
  if (diffDays < 0) return 90;
  if (diffDays <= 1) return 80;
  if (diffDays <= 3) return 60;
  if (diffDays <= 7) return 40;
  return 20;
}
