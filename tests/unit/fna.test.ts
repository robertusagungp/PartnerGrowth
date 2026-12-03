import { describe, expect, it } from "vitest";
import { calculateFNA, type FnaInput } from "@/calculations/fna";

const baseInput: FnaInput = {
  prospectName: "Budi",
  age: 35,
  dependentsCount: 2,
  principle: "Semua",
  structurePreference: "Semua",
  monthlyIncome: 20_000_000,
  monthlyExpense: 10_000_000,
  totalDebt: 300_000_000,
  liquidAssets: 100_000_000,
  existingLifeUP: 100_000_000,
  incomeProtectionYears: 5,
  criticalIllnessYears: 3,
  existingHealthCover: "BPJS",
  needHealthUpgrade: true,
  needCriticalIllness: true,
  needEducation: false,
  needLegacy: false,
  needHajiUmrah: false,
  isBusinessOwner: false,
  employeeCount: 1,
  needTravel: false,
  needVehicle: false,
  needProperty: false,
};

describe("FNA Calculator & RIPLAY Validation", () => {
  it("computes life protection gap, CI target, and healthy budget accurately", () => {
    const res = calculateFNA(baseInput);
    // (10jt * 12 * 5) + 300jt = 900jt
    expect(res.lifeProtectionTotalNeed).toBe(900_000_000);
    // 900jt - 100jt - 100jt = 700jt
    expect(res.lifeProtectionGap).toBe(700_000_000);
    // 10jt * 12 * 3 = 360jt
    expect(res.criticalIllnessTarget).toBe(360_000_000);
    expect(res.recommendedMonthlyBudgetMin).toBe(1_000_000);
    expect(res.recommendedMonthlyBudgetMax).toBe(2_000_000);
  });

  it("filters out products exceeding RIPLAY max entry age (e.g. age 65)", () => {
    const res = calculateFNA({ ...baseInput, age: 65 });
    const recIds = res.recommendations.map((r) => r.product.id);
    const ineligIds = res.ineligibleByRiplay.map((i) => i.product.id);

    expect(recIds).not.toContain("smartmed-cancer");
    expect(ineligIds).toContain("smartmed-cancer");
    expect(ineligIds).toContain("allianz-critical-plus");
    // Flexi CI has maxEntryAgeYears = 70, so it remains eligible
    expect(recIds).toContain("flexi-ci");
  });

  it("respects Syariah principle preference", () => {
    const res = calculateFNA({ ...baseInput, principle: "Syariah" });
    expect(res.recommendations.length).toBeGreaterThan(0);
    expect(res.recommendations.every((r) => r.product.entity === "Allianz Syariah")).toBe(true);
  });

  it("enforces RIPLAY minimum participants for SmartHealth Enterprise (min 5)", () => {
    const tooSmall = calculateFNA({
      ...baseInput,
      isBusinessOwner: true,
      employeeCount: 3,
    });
    expect(tooSmall.ineligibleByRiplay.some((i) => i.product.id === "smarthealth-enterprise")).toBe(
      true
    );

    const eligible = calculateFNA({
      ...baseInput,
      isBusinessOwner: true,
      employeeCount: 6,
    });
    expect(eligible.ineligibleByRiplay.some((i) => i.product.id === "smarthealth-enterprise")).toBe(
      false
    );
  });
});
