# PartnerGrowth OS — Authorization Matrix (Detailed)

| Resource / Action | Owner | Direct Upline | Sibling Partner | Delegated Coach | Platform Admin |
|---|---|---|---|---|---|
| `Contact` (Read / Write / Export) | Allow | Deny | Deny | Deny | Deny (audited break-glass only) |
| `SalesOpportunity` (Read / Write) | Allow | Deny (aggregated count/ALP only if authorized) | Deny | Deny | Deny |
| `RecruitmentOpportunity` (Read / Write) | Allow | Deny | Deny | Deny | Deny |
| `ALPRecord` (Read / Write) | Allow | Aggregated authorized Team ALP only | Deny | Deny | Read metadata if audited |
| `CommissionRecord` (Read / Write) | Allow | Deny | Deny | Deny | Deny |
| `CoachingSession` (Read / Write) | Participant | Coach/Author | Deny | Assigned Coach | Audited |
| `PartnerInvitation` (Create / Revoke) | Inviter | N/A | Deny | Deny | Allow |
| `ScoringRuleVersion` (Publish Official) | Deny | Deny | Deny | Deny | Allow |
| `CareerPromotionRule` (Publish Official) | Deny | Deny | Deny | Deny | Allow |
| `AuditLog` (Read) | Own security events | Deny | Deny | Deny | Full (redacted PII) |
