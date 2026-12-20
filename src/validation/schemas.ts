import { z } from "zod";

export const registerSchema = z
  .object({
    email: z.string().email("Email tidak valid").max(255),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
    fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(120),
    phone: z.string().max(40).optional().nullable(),
    leaderCode: z.string().max(40).optional(),
    inviteToken: z.string().max(128).optional(),
    registrationNote: z.string().max(500).optional().nullable(),
  })
  .refine((data) => Boolean(data.leaderCode?.trim() || data.inviteToken?.trim()), {
    message: "Kode Leader atau Token Undangan wajib diisi agar hierarki upline jelas.",
    path: ["leaderCode"],
  });

export const assignableBusinessRoleEnum = z.enum([
  "PROSPECTIVE_PARTNER",
  "BUSINESS_EXECUTIVE",
  "BUSINESS_PARTNER",
  "DELEGATED_COACH",
]);

export const adminCreateUserSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(120),
  email: z.string().email("Email tidak valid").max(255),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  phone: z.string().max(40).optional().nullable(),
  role: assignableBusinessRoleEnum.default("PROSPECTIVE_PARTNER"),
  uplineId: z.string().uuid("Leader / Upline wajib dipilih"),
  recruiterId: z.string().uuid().optional().nullable(),
  registrationNote: z.string().max(500).optional().nullable(),
});

export const adminApproveUserSchema = z.object({
  uplineId: z.string().uuid("Leader / Upline wajib ditentukan sebelum approval"),
  recruiterId: z.string().uuid().optional().nullable(),
  role: assignableBusinessRoleEnum.default("PROSPECTIVE_PARTNER"),
  note: z.string().max(500).optional().nullable(),
});

export const adminRejectUserSchema = z.object({
  reason: z.string().min(3, "Alasan penolakan minimal 3 karakter").max(500),
});

export const adminUpdateUserSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(120).optional(),
  email: z.string().email("Format email tidak valid").max(255).optional(),
  phone: z.string().max(40).optional().nullable(),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter")
    .max(128)
    .optional(),
  role: assignableBusinessRoleEnum.optional(),
  uplineId: z.string().uuid().optional().nullable(),
  recruiterId: z.string().uuid().optional().nullable(),
  accountStatus: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export const leaderNominateUserSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(120),
  email: z.string().email("Email tidak valid").max(255),
  password: z.string().min(8, "Kata sandi awal minimal 8 karakter").max(128),
  phone: z.string().max(40).optional().nullable(),
  intendedRole: z
    .enum(["PROSPECTIVE_PARTNER", "BUSINESS_EXECUTIVE"])
    .default("PROSPECTIVE_PARTNER"),
  uplineId: z.string().uuid().optional().nullable(),
  registrationNote: z.string().max(500).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const quickAddContactSchema = z.object({
  displayName: z.string().min(1, "Nama wajib diisi").max(160),
  circle: z
    .enum(["INNER_CIRCLE", "CLOSE_CIRCLE", "EXTENDED_CIRCLE", "REFERRAL", "COMMUNITY"])
    .optional()
    .nullable(),
  relationshipType: z.string().max(60).optional().nullable(),
  relationshipStrength: z.number().int().min(1).max(5).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  occupation: z.string().max(120).optional().nullable(),
  lifeStage: z.string().max(80).optional().nullable(),
  pipelineStatus: z.string().max(60).optional(),
  estimatedAlp: z.number().nonnegative().optional().nullable(),
  realAlp: z.number().nonnegative().optional().nullable(),
  nextFollowUpAt: z.string().datetime().optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  roles: z
    .array(
      z.enum([
        "FRIEND",
        "PROSPECT",
        "CUSTOMER",
        "RECRUITMENT_PROSPECT",
        "REFERRAL_SOURCE",
        "ACTIVE_PARTNER",
      ])
    )
    .optional(),
});

export const updateProspectProfileSchema = z.object({
  estMonthlyIncomeRange: z.string().max(60).optional().nullable(),
  estLiquidSavingsRange: z.string().max(60).optional().nullable(),
  estimateConfidence: z.enum(["Low", "Medium", "High"]).optional().nullable(),
  existingProtection: z
    .enum(["Unknown", "None", "Basic", "Moderate", "Adequate"])
    .optional()
    .nullable(),
  majorLifeEvent: z.string().max(80).optional().nullable(),
  dependentsCount: z.number().int().min(0).max(20).optional().nullable(),
  readinessScore: z.number().int().min(1).max(5).optional().nullable(),
  referralPotentialScore: z.number().int().min(1).max(5).optional().nullable(),
});

export const createSalesOpportunitySchema = z.object({
  contactId: z.string().uuid(),
  title: z.string().min(2).max(160),
  productName: z.string().max(120).optional().nullable(),
  stage: z.string().min(1).max(80).default("Prospect Identified"),
  premiumAmount: z.number().nonnegative(),
  premiumFrequency: z.enum(["MONTHLY", "QUARTERLY", "SEMIANNUAL", "ANNUAL", "SINGLE"]),
  eligibilityFactor: z.number().min(0).max(1).default(1),
  probability: z.number().min(0).max(1).default(0.2),
  expectedCloseDate: z.string().datetime().optional().nullable(),
  nextAction: z.string().max(300).optional().nullable(),
});

export const createRecruitmentOpportunitySchema = z.object({
  contactId: z.string().uuid(),
  stage: z.string().min(1).max(80).default("Potential Partner"),
  expressedInterest: z.number().int().min(1).max(5).optional().nullable(),
  agreedNextAction: z.string().max(300).optional().nullable(),
  expectedJoiningDate: z.string().datetime().optional().nullable(),
});

export const createActivitySchema = z.object({
  contactId: z.string().uuid().optional().nullable(),
  salesOpportunityId: z.string().uuid().optional().nullable(),
  recruitmentOpportunityId: z.string().uuid().optional().nullable(),
  activityType: z.string().min(1).max(80),
  title: z.string().min(1).max(200),
  scheduledAt: z.string().datetime(),
  notes: z.string().max(2000).optional().nullable(),
});

export const createAlpRecordSchema = z.object({
  contactId: z.string().uuid().optional().nullable(),
  salesOpportunityId: z.string().uuid().optional().nullable(),
  policyReference: z.string().max(100).optional().nullable(),
  productName: z.string().min(1).max(120),
  premiumAmount: z.number().nonnegative(),
  premiumFrequency: z.enum(["MONTHLY", "QUARTERLY", "SEMIANNUAL", "ANNUAL", "SINGLE"]),
  eligibilityFactor: z.number().min(0).max(1).default(1),
  status: z.enum(["ESTIMATED", "SUBMITTED", "UNVERIFIED", "VERIFIED", "ADJUSTED"]).default("UNVERIFIED"),
  commissionRate: z.number().min(0).max(1).default(0.23),
  recognizedAt: z.string().datetime().optional(),
});
