# PartnerGrowth OS — Business Rules & Assumptions

## 1. Independent Platform & Simulation Disclosure
- PartnerGrowth OS is an independent productivity platform and is **not** an official Allianz application.
- Unverified official agency rules (commission rates, official ALP eligibility factors, BE-to-BP promotion thresholds) are implemented as **configurable rule structures** with a clearly labeled **Simulation Mode**.

## 2. Financial & ALP Rules
- **Annualized Premium**:
  - `MONTHLY` × 12
  - `QUARTERLY` × 4
  - `SEMIANNUAL` × 2
  - `ANNUAL` × 1
  - `SINGLE` / exceptional products: configured `eligibilityFactor` (default simulation `0.10` or user-configured).
- **Expected ALP**: `SUM(estimatedEligibleAlp * probability)` where `probability` is `0.00..1.00`.
- **Data Separation**: `ACTUAL_VERIFIED`, `UNVERIFIED`, `SUBMITTED`, `ESTIMATED`, and `EXPECTED_PIPELINE` are never summed into one undifferentiated total.
- **Commission Simulation Default**: `23%` of eligible premium (labeled `SIMULATION_ASSUMPTION`, not official).
- **Rounding**: `ROUND_HALF_UP` to 2 decimal places (`Decimal(18, 2)`) using `decimal.js`.

## 3. Scoring Rules
- **Legacy Excel Model (`legacy-excel-v1`)**: Weights `30% / 50% / 10% / 5% / 5%`, normalized over active components (`score > 0`), multiplied by `20`.
- **Corrected Draft Model (`corrected-need-v1-draft`)**: Fixes the broken `#REF!` in Protection Need Score (see `EXCEL_FORMULA_AUDIT.md`).
- **Missing vs Zero**: Missing/Unknown values are `null` and excluded from active weight sum, never silently treated as `0` financial capacity.
