import { describe, expect, it } from "vitest";
import {
  calculateAnnualizedPremium,
  calculateCommission,
  calculateEligibleALP,
  calculateExpectedALP,
  calculateIncomeGoalPlan,
  calculateReverseFunnel,
} from "@/calculations/financial";
import {
  calculateCustomerOpportunityScore,
  calculateProspectScore,
  calculateRecruitmentOpportunityScore,
} from "@/calculations/scoring";
import { evaluateCareerProgress } from "@/calculations/career";
import { sanitizeSpreadsheetCell } from "@/lib/formatters";

describe("Financial Calculation Engine", () => {
  it("Reference Case 1: Monthly Rp2,000,000 -> Annualized Rp24,000,000 -> 23% Commission Rp5,520,000", () => {
    const annualized = calculateAnnualizedPremium(2_000_000, "MONTHLY");
    expect(annualized.toFixed(2)).toBe("24000000.00");

    const eligibleAlp = calculateEligibleALP(annualized, 1);
    expect(eligibleAlp.toFixed(2)).toBe("24000000.00");

    const commission = calculateCommission(eligibleAlp, 0.23);
    expect(commission.toFixed(2)).toBe("5520000.00");
  });

  it("Reference Case 2: Expected ALP across 3 opportunities = Rp27,000,000", () => {
    const expected = calculateExpectedALP([
      { estimatedEligibleAlp: 12_000_000, probability: 0.8 },
      { estimatedEligibleAlp: 24_000_000, probability: 0.5 },
      { estimatedEligibleAlp: 18_000_000, probability: 0.3 },
    ]);
    expect(expected.toFixed(2)).toBe("27000000.00");
  });

  it("handles quarterly, semiannual, annual, and single premium frequencies", () => {
    expect(calculateAnnualizedPremium(3_000_000, "QUARTERLY").toNumber()).toBe(12_000_000);
    expect(calculateAnnualizedPremium(6_000_000, "SEMIANNUAL").toNumber()).toBe(12_000_000);
    expect(calculateAnnualizedPremium(12_000_000, "ANNUAL").toNumber()).toBe(12_000_000);
    expect(
      calculateEligibleALP(calculateAnnualizedPremium(100_000_000, "SINGLE"), 0.1).toNumber()
    ).toBe(10_000_000);
  });

  it("calculates Income Goal Plan & Reverse Funnel deterministically", () => {
    const plan = calculateIncomeGoalPlan({
      targetAnnualIncome: 55_200_000,
      averageEligiblePremium: 24_000_000,
      commissionRate: 0.23,
      closingConversionRate: 0.25,
      currentEligibleAlp: 48_000_000,
    });
    expect(plan.requiredEligiblePremium).toBe("240000000.00");
    expect(plan.requiredClosings).toBe(10);
    expect(plan.alpGap).toBe("192000000.00");

    const funnel = calculateReverseFunnel({
      desiredAlp: 120_000_000,
      averageAlpPerClosing: 24_000_000,
      closingPerPresentationRate: 0.5,
      presentationPerNeedsAnalysisRate: 0.5,
      needsAnalysisPerConversationRate: 0.25,
    });
    expect(funnel.requiredClosings).toBe(5);
    expect(funnel.requiredPresentations).toBe(10);
    expect(funnel.requiredNeedsAnalysis).toBe(20);
    expect(funnel.requiredConversations).toBe(80);
  });
});

describe("Prospect Scoring Engine", () => {
  it("returns null score and Insufficient Data when all components are Unknown/missing", () => {
    const res = calculateProspectScore({});
    expect(res.priorityScore).toBeNull();
    expect(res.segment).toBe("Insufficient Data");
    expect(res.activeWeightSum).toBe(0);
    expect(res.missingFields.length).toBe(5);
  });

  it("normalizes over active weights when partial data exists", () => {
    const res = calculateProspectScore({
      relationshipStrength: 5,
      ruleVersion: "legacy-excel-v1",
    });
    expect(res.activeWeightSum).toBe(30);
    expect(res.priorityScore).toBe(100);
    expect(res.segment).toBe("A - Prioritas Tinggi");
  });

  it("fixes #REF! defect in corrected-need-v1-draft with Major Life Event boost", () => {
    const legacy = calculateProspectScore({
      relationshipStrength: 4,
      estLiquidSavingsRange: "Rp25–100 jt", // 2
      existingProtection: "Basic", // base 4
      majorLifeEvent: "Marriage", // hint 4 >= 4
      readinessScore: 3,
      referralPotentialScore: 2,
      ruleVersion: "legacy-excel-v1",
    });
    const draft = calculateProspectScore({
      relationshipStrength: 4,
      estLiquidSavingsRange: "Rp25–100 jt", // 2
      existingProtection: "Basic", // base 4 + 1 = 5
      majorLifeEvent: "Marriage",
      readinessScore: 3,
      referralPotentialScore: 2,
      ruleVersion: "corrected-need-v1-draft",
    });
    expect(legacy.protectionNeedScore).toBe(4);
    expect(draft.protectionNeedScore).toBe(5);
    expect(draft.isDraftRule).toBe(true);
    expect(draft.priorityScore!).toBeGreaterThan(legacy.priorityScore!);
  });

  it("respects Closed Won and Do Not Contact rules", () => {
    expect(
      calculateProspectScore({ relationshipStrength: 3, pipelineStatus: "Closed Won" })
        .suggestedNextStep
    ).toBe("Service & Minta Referral");
    expect(
      calculateProspectScore({ relationshipStrength: 5, doNotContact: true }).suggestedNextStep
    ).toBe("Do Not Contact (Izin Dibatasi)");
  });

  it("computes independent customer & recruitment opportunity scores", () => {
    expect(
      calculateCustomerOpportunityScore({
        hasContactConsent: false,
        readinessScore: 5,
        hasAgreedFollowUp: true,
        pipelineStageIndex: 5,
      })
    ).toBe(0);

    expect(
      calculateRecruitmentOpportunityScore({
        expressedInterest: 4,
        hasAgreedNextAction: true,
        onboardingProgress: 40,
      })
    ).toBe(75);
  });
});

describe("Career Journey Engine & Spreadsheet Security", () => {
  it("distinguishes Target ALP Reached vs Requirements Met vs Official Promotion Confirmed", () => {
    const rule = {
      personalAlpTarget: 150_000_000,
      teamAlpTarget: 300_000_000,
      recruitmentTarget: 3,
      activePartnerTarget: 2,
      isSimulation: true,
    };
    const reachedAlpOnly = evaluateCareerProgress(rule, {
      recognizedPersonalAlp: 160_000_000,
      expectedPipelineAlp: 20_000_000,
      recognizedTeamAlp: 320_000_000,
      recruitedCount: 1,
      activePartnerCount: 1,
    });
    expect(reachedAlpOnly.eligibilityState).toBe("TARGET_ALP_REACHED_UNVERIFIED");

    const allMet = evaluateCareerProgress(rule, {
      recognizedPersonalAlp: 160_000_000,
      expectedPipelineAlp: 0,
      recognizedTeamAlp: 320_000_000,
      recruitedCount: 3,
      activePartnerCount: 2,
    });
    expect(allMet.eligibilityState).toBe("REQUIREMENTS_MET_SIMULATION");
  });

  it("sanitizes spreadsheet cells against formula injection", () => {
    expect(sanitizeSpreadsheetCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(sanitizeSpreadsheetCell("+1+1")).toBe("'+1+1");
    expect(sanitizeSpreadsheetCell("Budi Santoso")).toBe("Budi Santoso");
  });
});
