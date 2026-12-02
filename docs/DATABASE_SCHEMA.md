# PartnerGrowth OS — Database Schema Design

## 1. Design Decisions

- **Primary Keys**: `UUID` (`@default(uuid())`) on all entities. Sequential workbook IDs (`P-001`) are stored only in `sourceRefId`.
- **Financial Precision**: `Decimal(18, 2)` (`@db.Decimal(18, 2)`) for all monetary values (premiums, ALP, commissions, targets). Floating-point `Float` is prohibited for financial fields.
- **Timestamps**: Stored in UTC (`DateTime @default(now())`), rendered in `Asia/Jakarta` by default.
- **Ownership & Isolation**: Every personal workspace entity (`Contact`, `SalesOpportunity`, `RecruitmentOpportunity`, `Activity`, `CalendarEvent`, `ALPRecord`, `CommissionRecord`, `BusinessGoal`, `AIConversation`, etc.) carries `ownerId` indexed with `[ownerId, ...]` composite indexes.
- **Privacy & Deletion**: `archivedAt` is used for business archiving; a separate `DataDeletionRequest` workflow handles hard deletion for privacy compliance.

## 2. Core Entity Groups

### Identity, RBAC & Invitations
- `User`, `UserProfile`, `Role`, `Permission`, `RolePermission`, `UserRole`
- `AgencyCareerLevel` (configurable business titles, decoupled from RBAC `Role`)
- `PartnerProfile`, `PartnerInvitation` (hashed token, expiry, one-time use, intended role, inviter, revocation)
- `Organization`, `OrganizationMembership`, `PartnerRelationship` (sponsor/upline/coach edges with `effectiveFrom`, `effectiveTo`, cycle prevention)

### Bank Nama & Prospect Intelligence
- `Contact` (single record per person per `ownerId`, `sourceRefId`, `circle`, `relationshipType`, `relationshipStrength`, `lifeStage`, `occupation`, `pipelineStatus`, `doNotContact`, `lastContactAt`, `nextFollowUpAt`, `archivedAt`)
- `ContactRoleAssignment` (multi-role: `FRIEND`, `PROSPECT`, `CUSTOMER`, `RECRUITMENT_PROSPECT`, `REFERRAL_SOURCE`, `ACTIVE_PARTNER`)
- `ContactRelationship` (directed edges within owner's workspace: `INTRODUCED_BY`, `REFERRED_BY`, `RECRUITED_BY`, `ASSOCIATED`)
- `ContactConsent`, `ContactTag`, `ContactNote`
- `ProspectProfile` (income range, liquid savings range, confidence, existing protection, major life event, readiness, referral potential, dependents count)
- `ScoringRuleVersion`, `ProspectScoreSnapshot` (stores score, active weights, missing fields, rule version, timestamp)

### Pipelines, Calendar & Activities
- `SalesOpportunity`, `SalesStageHistory` (14 configurable stages, `estimatedAnnualizedPremium`, `estimatedEligibleAlp`, `probability`, `expectedCloseDate`, `lostReason`)
- `RecruitmentOpportunity`, `RecruitmentStageHistory` (14 stages, `linkedPartnerUserId`, `declineReason`)
- `Activity`, `CalendarEvent`, `FollowUpTask`

### Financial, Career & Goals
- `Product`, `ProductRuleVersion`
- `ALPRecord` (separates `UNVERIFIED`, `ESTIMATED`, `SUBMITTED`, `VERIFIED`, `ADJUSTED`; `attributionBasis`), `ALPAdjustment`
- `CommissionRuleVersion`, `CommissionRecord` (status: `POTENTIAL`, `EXPECTED`, `UNVERIFIED`, `CONFIRMED`, `PAYABLE`, `PAID`, `ADJUSTED`, `REVERSED`), `CommissionPayment`
- `CareerPromotionRule`, `CareerProgressSnapshot`
- `BusinessGoal`, `GoalProgress`, `WeeklyPlan`

### Coaching, Import, Audit & AI
- `CoachingSession`, `CoachingActionItem`
- `ImportJob`, `ImportValidationError`
- `Notification`, `NotificationPreference`
- `AIConversation`, `AIMessage`, `AIExecutionLog`
- `AuditLog`, `ApplicationSetting`, `DataDeletionRequest`
