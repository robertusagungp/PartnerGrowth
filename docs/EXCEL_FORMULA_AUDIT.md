# Excel Formula Audit — `List Potensial.xlsx`

## 1. Workbook Overview

Inspected source file: `List Potensial.xlsx` (stored locally outside the repository; **must never be committed to Git**).

| Worksheet | Visibility | Purpose |
|---|---|---|
| `START_HERE` | Hidden | User instructions, manual scoring guide, and privacy notice |
| `Parameters` | Hidden | Scoring weights, liquid savings lookup, existing protection base need lookup, and major life event timing hints |
| `Circle_Map` | Visible | Primary Bank Nama table (columns `A`–`Y`, rows 4–1001, data validation on rows 4–204) |
| `Tabel Pivot 1` | Visible | Pivot table summary |
| `Dashboard` | Visible | Summary dashboard (`Insurance Circle Dashboard`) |
| `Follow_Up_Planner` | Hidden | 4-week starter activity planner (conversations, needs analysis, proposals, referral asks) |

---

## 2. Original Formulas in `Circle_Map`

Row `r` (starting at `r = 4`):

- **Column A (`ID`)**:
  `=IF(B4="","","P-"&TEXT(ROW()-3,"000"))`
  Generates sequential display IDs (`P-001`, `P-002`, ...). **Not** suitable as a database primary key.
- **Column M (`Est. Liquid Savings Range 2` — numeric score 0–5)**:
  `=IFERROR(VLOOKUP(I4,Parameters!$D$4:$E$9,2,FALSE),0)`
- **Column N (`Protection Need Score` — numeric score 0–5)**:
  `=IF(K4="Unknown",0,IFERROR(MIN(5,VLOOKUP(K4,Parameters!$G$4:$H$8,2,FALSE)+IF(#REF!>=2,1,0)),0))`
- **Column Q (`Priority Score /100`)**:
  `=IF(B4="","",IFERROR((E4*Parameters!$B$4+M4*Parameters!$B$5+N4*Parameters!$B$6+O4*Parameters!$B$7+P4*Parameters!$B$8)/(IF(E4>0,Parameters!$B$4,0)+IF(M4>0,Parameters!$B$5,0)+IF(N4>0,Parameters!$B$6,0)+IF(O4>0,Parameters!$B$7,0)+IF(P4>0,Parameters!$B$8,0))*20,0))`
- **Column R (`Segment`)**:
  `=IF(B4="","",IF(Q4>=80,"A - Prioritas Tinggi",IF(Q4>=65,"B - Potensial",IF(Q4>=50,"C - Nurture","D - Low Priority"))))`
- **Column S (`Suggested Next Step`)**:
  `=IF(B4="","",IF(X4="Closed Won","Service & Minta Referral",IF(Q4>=80,"Jadwalkan Needs Analysis",IF(Q4>=65,"Mulai Percakapan Hangat",IF(Q4>=50,"Edukasi / Nurture","Jaga Relasi")))))`

---

## 3. Identified Defect in Column N (`Protection Need Score`)

### Original Formula
```excel
=IF(K4="Unknown",0,IFERROR(MIN(5,VLOOKUP(K4,Parameters!$G$4:$H$8,2,FALSE)+IF(#REF!>=2,1,0)),0))
```

### Root Cause
1. The sub-expression `IF(#REF!>=2, 1, 0)` references a deleted cell/column. Based on `START_HERE` row 8 (*"Gunakan Existing Protection + jumlah tanggungan sebagai indikator awal"*), the workbook originally had a **Dependents / Jumlah Tanggungan** column that was later removed without updating Column N.
2. Because `#REF! >= 2` evaluates to `#REF!`, the outer `IFERROR(..., 0)` catches the error and **forces `Protection Need Score` (Column N) to `0` for every row**, even when `Existing Protection` (`K`) is `None` (base score 5), `Basic` (4), `Moderate` (3), or `Adequate` (1).
3. Consequently, in Column Q (`Priority Score /100`), `IF(N4>0, Parameters!$B$6, 0)` evaluates to `0`, meaning the 10% weight for Protection Need is completely excluded from the active weight denominator on every row!

### Expected Business Behavior
- When `Existing Protection` is `Unknown` (or empty), Protection Need Score should be `0` (missing/excluded from active weight sum).
- When `Existing Protection` is known (`None`=5, `Basic`=4, `Moderate`=3, `Adequate`=1), the base need score should be preserved and optionally boosted by `+1` (capped at `5`) if a qualifying multiplier applies.

---

## 4. Proposed Corrected Calculation (Versioned Rules)

PartnerGrowth OS separates the **Legacy Excel Model** from the **Proposed Corrected Model**:

1. **`legacy-excel-v1` (Exact Legacy Behavior — Optional / Audit Only)**:
   - Preserves the 30% / 50% / 10% / 5% / 5% weights and `20 * sum(score * weight) / sum(activeWeight)`.
   - Uses `Existing Protection` base score (`None`=5, `Basic`=4, `Moderate`=3, `Adequate`=1, `Unknown`=0) **without** the broken `#REF!` error, OR records imported historical scores separately without silently mutating them.
2. **`corrected-need-v1-draft` (Proposed Draft Rule — Clearly Labeled as Draft)**:
   - Base Protection Need from `Existing Protection`: `Unknown=0, None=5, Basic=4, Moderate=3, Adequate=1`.
   - Proposed modifier: if `dependentsCount >= 2` (when provided) **OR** `Major Life Event` Timing Hint (`Parameters!$J$4:$K$10`) is `>= 4` (`Marriage`=4, `New Child`=5, `New Home / Loan`=4, `New Business`=4), add `+1` capped at `5`.
   - Labeled explicitly as **Draft / Proposed Interpretation** until approved by a Platform Administrator or user rule configuration.

---

## 5. Differences from Existing Workbook Results

| Scenario (`Existing Protection` = `None`, `Rel. Strength` = 4, `Savings` = `Rp25–100 jt` (2), `Readiness` = 3, `Referral` = 2) | Broken Workbook (`N = 0`) | Corrected Base (`N = 5`) | Proposed Draft with Major Life Event (`N = 5`, capped) |
|---|---|---|---|
| Active Weight Sum | 90% (`N` excluded) | 100% | 100% |
| Weighted Sum | `4*0.3 + 2*0.5 + 3*0.05 + 2*0.05 = 2.45` | `2.45 + 5*0.10 = 2.95` | `2.95` |
| Priority Score (`/100`) | `(2.45 / 0.90) * 20 = 54.44` | `(2.95 / 1.00) * 20 = 59.00` | `59.00` |

When `Existing Protection` = `Basic` (base 4) and `Major Life Event` = `Marriage` (Timing Hint 4 >= 4):
- Broken workbook: `N = 0`
- Corrected Base: `N = 4`
- Proposed Draft: `N = min(5, 4 + 1) = 5`

---

## 6. Test Cases for Verification

1. **All fields Unknown / 0**: Returns `score = null` (insufficient data) and `activeWeightSum = 0` (no division by zero).
2. **Partial data (only Relationship Strength = 5)**: `activeWeightSum = 30`, `score = 20 * (5 * 30) / 30 = 100.00`, `dataConfidence` reflects partial completeness.
3. **Closed Won override on Suggested Next Step**: Returns `"Service & Minta Referral"` regardless of score.
4. **Threshold boundaries**: `80.00` -> `A - Prioritas Tinggi`; `79.99` -> `B - Potensial`; `65.00` -> `B - Potensial`; `50.00` -> `C - Nurture`; `49.99` -> `D - Low Priority`.
