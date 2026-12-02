# PartnerGrowth OS — Security Model & Authorization Matrix

## 1. Security Controls

- **Authentication**: Email + password hashed with `bcryptjs` (cost >= 12) or Argon2, HTTP-only `Secure` `SameSite=Lax` session cookies via Auth.js (or signed JWT + DB session revocation table).
- **IDOR Prevention**: UUID primary keys + mandatory server-side `ownerId` / network-scope check on every query and mutation.
- **Input Validation**: Strict Zod schemas on every API route and server action.
- **XSS & CSP**: React escaping + sanitized text rendering + Content-Security-Policy headers.
- **Spreadsheet Safety**: Formula-injection prefixing (`'`), no macro/formula execution on import, temporary file cleanup.
- **Rate Limiting**: Per-IP and per-user rate limiting on auth, invitation, import, and AI endpoints.
- **Audit Logging**: Immutable `AuditLog` entries for auth events, role changes, invitations, financial adjustments, network changes, exports, and deletion requests (no passwords, tokens, or raw PII logged).

## 2. Role & Permission Matrix

| Capability | Platform Admin | Business Partner (BP) | Business Executive (BE) | Prospective Partner | Delegated Coach |
|---|---|---|---|---|---|
| Personal Workspace (Bank Nama, Sales, Activities, Goals) | Own only (unless audited break-glass) | Full own | Full own | Limited (no official sales submission) | Own only |
| Personal ALP & Commission | Own only | Full own | Full own | Simulation only | Own only |
| Recruitment Pipeline | Own only | Full own | If authorized | No | No |
| Invite Prospective Partner | Yes | Yes | No (configurable) | No | No |
| My Network Overview & Tree | Platform config | Authorized downline only | No | No | Assigned coachees only |
| Partner Private Bank Nama | **Blocked** | **Blocked** | **Blocked** | **Blocked** | **Blocked** |
| Partner Personal Commission Details | **Blocked** | **Blocked** (unless explicit consent) | **Blocked** | **Blocked** | **Blocked** |
| Coaching Records | Audited admin only | Authorized coachees | Own sessions | Own onboarding | Assigned coachees |
| Platform Settings & Rule Versions | Full | View approved / own simulations | View approved / own simulations | View | View |

## 3. Cross-User & Cross-Network Isolation Rules

1. User A can **never** read, update, or delete User B's `Contact`, `SalesOpportunity`, `RecruitmentOpportunity`, `Activity`, `ALPRecord`, `CommissionRecord`, or `BusinessGoal`.
2. Upline Partner U can see **aggregated / authorized team metrics** for downline Partner D only when an active `PartnerRelationship` (`effectiveFrom <= now <= effectiveTo`) exists, and **never** D's private Bank Nama contacts or D's private commission payouts.
3. Sibling partners under the same upline have **zero** visibility into each other's records.
4. Network hierarchy mutations validate against self-loops and cycles (`ancestor != descendant`) in a DB transaction.
