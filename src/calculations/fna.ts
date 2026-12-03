import { ALLIANZ_PRODUCTS, type AllianzProduct } from "@/data/allianz-products";
import { PRODUCT_RIPLAY_RULES, type ProductNeedTag, type RiplayRule } from "@/data/allianz-riplay";

export type PrinciplePreference = "Semua" | "Konvensional" | "Syariah";
export type StructurePreference = "Semua" | "Tradisional" | "Unit Link";

export interface FnaInput {
  prospectName: string;
  age: number;
  dependentsCount: number;
  principle: PrinciplePreference;
  structurePreference: StructurePreference;
  monthlyIncome: number;
  monthlyExpense: number;
  totalDebt: number;
  liquidAssets: number;
  existingLifeUP: number;
  incomeProtectionYears: number;
  criticalIllnessYears: number;
  existingHealthCover: "Belum Ada" | "BPJS" | "Asuransi Kantor" | "Asuransi Pribadi";
  needHealthUpgrade: boolean;
  needCriticalIllness: boolean;
  needEducation: boolean;
  needLegacy: boolean;
  needHajiUmrah: boolean;
  isBusinessOwner: boolean;
  employeeCount: number;
  needTravel: boolean;
  needVehicle: boolean;
  needProperty: boolean;
}

export interface FnaProductRecommendation {
  product: AllianzProduct;
  riplay: RiplayRule;
  score: number;
  matchReasons: string[];
  role: "Produk Utama" | "Pelengkap / Rider" | "Proteksi Bisnis & Aset";
}

export interface FnaIneligibleProduct {
  product: AllianzProduct;
  reason: string;
}

export interface FnaResult {
  lifeProtectionTotalNeed: number;
  lifeProtectionGap: number;
  criticalIllnessTarget: number;
  recommendedMonthlyBudgetMin: number;
  recommendedMonthlyBudgetMax: number;
  healthStatusNote: string;
  recommendations: FnaProductRecommendation[];
  ineligibleByRiplay: FnaIneligibleProduct[];
}

function getActiveNeedTags(input: FnaInput): Set<ProductNeedTag> {
  const tags = new Set<ProductNeedTag>();

  if (input.dependentsCount > 0 || input.monthlyExpense > 0) {
    tags.add("INCOME_REPLACEMENT");
  }
  if (input.needHealthUpgrade || input.existingHealthCover !== "Asuransi Pribadi") {
    tags.add("HEALTH_MEDICAL");
  }
  if (input.needCriticalIllness) {
    tags.add("CRITICAL_ILLNESS");
    tags.add("CANCER");
  }
  if (input.needEducation) {
    tags.add("EDUCATION");
    tags.add("RIDER_PAYOR");
  }
  if (input.needLegacy) {
    tags.add("LEGACY_WARISAN");
  }
  if (input.needHajiUmrah) {
    tags.add("HAJI_UMRAH");
  }
  if (input.isBusinessOwner) {
    tags.add("SME_GROUP");
    tags.add("RETIREMENT_DPLK");
  }
  if (input.needTravel) tags.add("TRAVEL");
  if (input.needVehicle) tags.add("VEHICLE");
  if (input.needProperty) tags.add("PROPERTY");

  return tags;
}

function buildMatchReasons(tags: ProductNeedTag[], activeTags: Set<ProductNeedTag>): string[] {
  const labelMap: Record<ProductNeedTag, string> = {
    INCOME_REPLACEMENT: "Menutup gap proteksi penghasilan & tanggungan keluarga",
    LEGACY_WARISAN: "Menyiapkan warisan pasti / legacy keluarga",
    HEALTH_MEDICAL: "Perlindungan biaya rawat inap & bedah rumah sakit",
    CRITICAL_ILLNESS: "Dana tunai pemulihan saat terdiagnosis sakit kritis",
    CANCER: "Perlindungan biaya medis khusus kanker",
    EDUCATION: "Proteksi & perencanaan dana pendidikan anak",
    HAJI_UMRAH: "Perencanaan dana ibadah haji / umrah",
    RIDER_PAYOR: "Melindungi polis anak jika pembayar premi mengalami risiko",
    ACCIDENT: "Santunan risiko kecelakaan & cacat tetap",
    SME_GROUP: "Solusi proteksi karyawan / aset usaha UMKM",
    TRAVEL: "Proteksi perjalanan domestik & internasional",
    VEHICLE: "Proteksi kendaraan roda empat (Comprehensive / TLO)",
    PROPERTY: "Proteksi aset properti / rumah / tempat usaha",
    RETIREMENT_DPLK: "Perencanaan dana pensiun / pesangon (DPLK)",
  };

  return tags.filter((t) => activeTags.has(t)).map((t) => labelMap[t]);
}

function classifyRole(product: AllianzProduct): FnaProductRecommendation["role"] {
  if (product.type === "Rider") return "Pelengkap / Rider";
  if (product.entity === "Allianz Utama" || product.category === "Kumpulan & Pensiun") {
    return "Proteksi Bisnis & Aset";
  }
  return "Produk Utama";
}

export function calculateFNA(input: FnaInput): FnaResult {
  const safeIncome = Math.max(0, input.monthlyIncome);
  const safeExpense = Math.max(0, input.monthlyExpense);
  const safeDebt = Math.max(0, input.totalDebt);
  const safeLiquid = Math.max(0, input.liquidAssets);
  const safeExistingUP = Math.max(0, input.existingLifeUP);
  const safeLifeYears = Math.max(1, input.incomeProtectionYears);
  const safeCiYears = Math.max(1, input.criticalIllnessYears);

  const lifeProtectionTotalNeed = safeExpense * 12 * safeLifeYears + safeDebt;
  const lifeProtectionGap = Math.max(
    0,
    lifeProtectionTotalNeed - safeLiquid - safeExistingUP
  );
  const criticalIllnessTarget = safeExpense * 12 * safeCiYears;
  const recommendedMonthlyBudgetMin = Math.round(safeIncome * 0.05);
  const recommendedMonthlyBudgetMax = Math.round(safeIncome * 0.1);

  const healthStatusNote =
    input.existingHealthCover === "Belum Ada"
      ? "Prioritas tinggi: Belum memiliki kartu proteksi medis sama sekali."
      : input.existingHealthCover === "BPJS"
        ? "Perlu pelengkap: BPJS sangat membantu, namun asuransi swasta memberi fleksibilitas kamar & bebas antre."
        : input.existingHealthCover === "Asuransi Kantor"
          ? "Perlu proteksi pribadi: Asuransi kantor berhenti saat resign atau pensiun."
          : "Sudah memiliki asuransi pribadi: Cek apakah limit kamar & wilayah sudah as-charged sesuai tarif RS terbaru.";

  const activeTags = getActiveNeedTags(input);
  const recommendations: FnaProductRecommendation[] = [];
  const ineligibleByRiplay: FnaIneligibleProduct[] = [];

  for (const product of ALLIANZ_PRODUCTS) {
    const riplay = PRODUCT_RIPLAY_RULES[product.id];
    if (!riplay) continue;

    // Principle preference filter
    if (input.principle === "Syariah" && product.entity !== "Allianz Syariah") continue;
    if (input.principle === "Konvensional" && product.entity === "Allianz Syariah") continue;

    // Structure preference filter (only applies to Life/CI products that have Tradisional vs Unit Link)
    if (
      input.structurePreference === "Tradisional" &&
      product.type === "Unit Link (PAYDI)"
    ) {
      continue;
    }
    if (
      input.structurePreference === "Unit Link" &&
      product.type === "Tradisional"
    ) {
      continue;
    }

    const matchedTags = riplay.needTags.filter((t) => activeTags.has(t));
    if (matchedTags.length === 0) continue;

    // Check RIPLAY entry age eligibility
    if (input.age < riplay.minEntryAgeYears || input.age > riplay.maxEntryAgeYears) {
      ineligibleByRiplay.push({
        product,
        reason: `Usia ${input.age} thn di luar batas usia masuk RIPLAY (${riplay.minEntryAgeYears}–${riplay.maxEntryAgeYears} thn).`,
      });
      continue;
    }

    // Check RIPLAY minimum participants for group products
    if (
      riplay.minParticipants &&
      input.isBusinessOwner &&
      input.employeeCount < riplay.minParticipants
    ) {
      ineligibleByRiplay.push({
        product,
        reason: `Jumlah karyawan (${input.employeeCount}) di bawah syarat minimum RIPLAY (${riplay.minParticipants} peserta).`,
      });
      continue;
    }

    let score = matchedTags.length * 10;
    if (product.type === "Standalone Kesehatan" && input.existingHealthCover !== "Asuransi Pribadi") {
      score += 5;
    }
    if (lifeProtectionGap > 0 && riplay.needTags.includes("INCOME_REPLACEMENT")) {
      score += 4;
    }
    if (product.type === "Rider") {
      score -= 1; // Prioritize base policies slightly above riders
    }

    recommendations.push({
      product,
      riplay,
      score,
      matchReasons: buildMatchReasons(riplay.needTags, activeTags),
      role: classifyRole(product),
    });
  }

  recommendations.sort((a, b) => b.score - a.score);

  return {
    lifeProtectionTotalNeed,
    lifeProtectionGap,
    criticalIllnessTarget,
    recommendedMonthlyBudgetMin,
    recommendedMonthlyBudgetMax,
    healthStatusNote,
    recommendations: recommendations.slice(0, 8),
    ineligibleByRiplay,
  };
}
