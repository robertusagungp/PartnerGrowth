export const SALES_STAGES = [
  { key: "Bank Nama", defaultProbability: 0.05 },
  { key: "Prospect Identified", defaultProbability: 0.1 },
  { key: "Contacted", defaultProbability: 0.15 },
  { key: "Needs Analysis Scheduled", defaultProbability: 0.25 },
  { key: "Needs Analysis Completed", defaultProbability: 0.35 },
  { key: "Illustration Prepared", defaultProbability: 0.45 },
  { key: "Illustration Presented", defaultProbability: 0.55 },
  { key: "Follow-Up", defaultProbability: 0.6 },
  { key: "Application Submitted", defaultProbability: 0.75 },
  { key: "Underwriting", defaultProbability: 0.85 },
  { key: "Policy Issued", defaultProbability: 0.95 },
  { key: "Policy Inforce", defaultProbability: 1.0 },
  { key: "Closed Lost", defaultProbability: 0.0 },
  { key: "On Hold", defaultProbability: 0.1 },
] as const;

export const RECRUITMENT_STAGES = [
  "Bank Nama",
  "Potential Partner",
  "Contacted",
  "Business Introduction",
  "Business Opportunity Presented",
  "Interested",
  "Considering",
  "Follow-Up",
  "Registration",
  "Training & Onboarding",
  "Agency Authorization",
  "Active Partner",
  "On Hold",
  "Not Interested",
] as const;

export const ACTIVITY_TYPES = [
  "Customer meeting",
  "Business opportunity meeting",
  "Follow-up",
  "Needs analysis",
  "Presentation",
  "Recruitment discussion",
  "Training",
  "Coaching",
  "Customer service",
  "Referral discussion",
  "Administrative task",
  "Other",
] as const;

export const KPI_DICTIONARY = [
  {
    name: "Potential ALP",
    definition: "Total estimated eligible ALP of open customer opportunities.",
    formula: "SUM(estimatedEligibleAlp) WHERE stage NOT IN ('Closed Lost', 'Policy Inforce')",
    source: "SalesOpportunity",
    grain: "Point-in-time / Period",
  },
  {
    name: "Expected ALP",
    definition: "Probability-weighted estimated eligible ALP of open customer opportunities.",
    formula: "SUM(estimatedEligibleAlp * probability)",
    source: "SalesOpportunity",
    grain: "Point-in-time / Period",
  },
  {
    name: "Actual Verified ALP",
    definition: "Officially verified or reconciled ALP production.",
    formula: "SUM(eligibleAlp) WHERE status = 'VERIFIED'",
    source: "ALPRecord",
    grain: "Monthly / Quarterly / Yearly",
  },
  {
    name: "Simulation Commission",
    definition: "Estimated commission using configurable simulation rate (default 23%).",
    formula: "eligiblePremium * rateApplied",
    source: "CommissionRecord",
    grain: "Monthly / Yearly",
  },
] as const;
