# Excel Mapping — `List Potensial.xlsx` (`Circle_Map`)

## 1. Column Mapping & Field Classification

Excel workbook row IDs (`A`: `P-001`, etc.) are stored only as `sourceRefId` (optional import reference) and **never** used as database primary keys (`UUID`).

| Col | Excel Header | Target Entity & Field | Classification | Data Type / Validation |
|---|---|---|---|---|
| A | `ID` | `Contact.sourceRefId` | Import Reference | String (`P-001`), optional |
| B | `Name` | `Contact.displayName` | Basic Profile | Required String |
| C | `Circle` | `Contact.circle` | Relationship Info | Enum: `Inner Circle`, `Close Circle`, `Extended Circle`, `Referral`, `Community` |
| D | `Relationship Type` | `Contact.relationshipType` | Relationship Info | Enum: `Family`, `Friend`, `Colleague`, `Alumni`, `Client`, `Community`, `Referral`, `Other` |
| E | `Relationship Strength (1-5)` | `Contact.relationshipStrength` | Relationship Info | Integer `1..5` or `null` |
| F | `Life Stage` | `Contact.lifeStage` | Basic Profile | Enum: `Single`, `Married - No Children`, `Married - With Children`, `Parent Dependent`, `Business Owner`, `Pre-Retirement`, `Other` |
| G | `Occupation / Business` | `Contact.occupation` | Basic Profile | String (workbook dropdown had `Nasabah, Executive, Partner`; app allows free text + role tags) |
| H | `Est. Monthly Income Range` | `ProspectProfile.estMonthlyIncomeRange` | Financial Estimate | Enum: `Unknown`, `< Rp10 jt`, `Rp10–25 jt`, `Rp25–50 jt`, `Rp50–100 jt`, `> Rp100 jt` |
| I | `Est. Liquid Savings Range` | `ProspectProfile.estLiquidSavingsRange` | Financial Estimate | Enum: `Unknown`, `< Rp25 jt`, `Rp25–100 jt`, `Rp100–250 jt`, `Rp250–500 jt`, `> Rp500 jt` |
| J | `Estimate Confidence` | `ProspectProfile.estimateConfidence` | Financial Estimate | Enum: `Low`, `Medium`, `High` |
| K | `Existing Protection` | `ProspectProfile.existingProtection` | Protection Info | Enum: `Unknown`, `None`, `Basic`, `Moderate`, `Adequate` |
| L | `Major Life Event` | `ProspectProfile.majorLifeEvent` | Protection Info | Enum: `Unknown`, `None`, `Marriage`, `New Child`, `New Home / Loan`, `New Business`, `Income Increase` |
| M | `Est. Liquid Savings Range 2` | `ProspectScoreSnapshot.savingsScore` | Derived Analytics | Decimal `0..5` (Backend calculated) |
| N | `Protection Need Score` | `ProspectScoreSnapshot.protectionNeedScore` | Derived Analytics | Decimal `0..5` (Backend calculated; see Formula Audit) |
| O | `Readiness (1-5)` | `ProspectProfile.readinessScore` | Opportunity Info | Integer `1..5` or `null` |
| P | `Referral Potential (1-5)` | `ProspectProfile.referralPotentialScore` | Opportunity Info | Integer `1..5` or `null` |
| Q | `Priority Score /100` | `ProspectScoreSnapshot.priorityScore` | Derived Analytics | Decimal `0..100` (Backend calculated) |
| R | `Segment` | `ProspectScoreSnapshot.segment` | Derived Analytics | Derived String (`A - Prioritas Tinggi`, etc.) |
| S | `Suggested Next Step` | `ProspectScoreSnapshot.suggestedNextStep` | Derived Analytics | Derived String |
| T | `Last Contact` | `Contact.lastContactAt` | Activity Info | DateTime (UTC stored, `Asia/Jakarta` displayed) |
| U | `Next Follow-Up` | `Contact.nextFollowUpAt` | Activity Info | DateTime (UTC stored, `Asia/Jakarta` displayed) |
| V | `Real ALP` | `ALPRecord` (imported unverified) / `Contact.importedRealAlp` | Business Production | `Decimal(18,2)` (never auto-marked as verified official ALP without review) |
| W | `Estimated ALP` | `SalesOpportunity.estimatedAlp` | Opportunity Info | `Decimal(18,2)` |
| X | `Status` | `Contact.pipelineStatus` | Opportunity Info | Enum: `Not Contacted`, `Contacted`, `VC 1`, `VC 3`, `Follow-Up`, `Closed Won`, `Closed Lost`, `Nurture` |
| Y | `Notes` | `ContactNote.content` | Activity Info | Sanitized Text |

---

## 2. `Parameters` Lookup Tables

### Scoring Weights
- `Relationship Strength`: `30%`
- `Est. Liquid Savings Range`: `50%`
- `Protection Need`: `10%`
- `Timing / Readiness`: `5%`
- `Referral Potential`: `5%`

### Estimated Liquid Savings Score
- `Unknown` -> `0` (excluded from active weight)
- `< Rp25 jt` -> `1`
- `Rp25–100 jt` -> `2`
- `Rp100–250 jt` -> `3`
- `Rp250–500 jt` -> `4`
- `> Rp500 jt` -> `5`

### Existing Protection Base Need Score
- `Unknown` -> `0` (excluded from active weight)
- `None` -> `5`
- `Basic` -> `4`
- `Moderate` -> `3`
- `Adequate` -> `1`

### Major Life Event Timing Hint
- `Unknown` -> `0`
- `None` -> `1`
- `Marriage` -> `4`
- `New Child` -> `5`
- `New Home / Loan` -> `4`
- `New Business` -> `4`
- `Income Increase` -> `3`

---

## 3. Security & Data Hygiene Rules for Import/Export

1. **Formula Injection Prevention**: Any exported cell starting with `=`, `+`, `-`, `@`, `\t`, or `\r` is prefixed with a single quote `'` before serialization.
2. **No Formula/Macro Execution**: Imports read cell values only (`cellDates: true`, raw values); macros, external links, and embedded scripts are stripped/ignored.
3. **Unknown vs Zero**: Empty or `"Unknown"` cells are stored as `null` or `UNKNOWN`, never silently converted to `0` financial capacity.
4. **Duplicate Detection**: Matched within the **current user's workspace only** (never cross-user) by normalized name + optional phone/email/sourceRefId, requiring explicit user confirmation before merging.
