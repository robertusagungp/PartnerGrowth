export type ProductNeedTag =
  | "INCOME_REPLACEMENT"
  | "LEGACY_WARISAN"
  | "HEALTH_MEDICAL"
  | "CRITICAL_ILLNESS"
  | "CANCER"
  | "EDUCATION"
  | "HAJI_UMRAH"
  | "RIDER_PAYOR"
  | "ACCIDENT"
  | "SME_GROUP"
  | "TRAVEL"
  | "VEHICLE"
  | "PROPERTY"
  | "RETIREMENT_DPLK";

export interface RiplayRule {
  minEntryAgeYears: number;
  maxEntryAgeYears: number;
  maxCoverageAgeYears?: number;
  needTags: ProductNeedTag[];
  minParticipants?: number;
  riplayNotes: string[];
}

/**
 * Structured RIPLAY (Ringkasan Informasi Produk dan Layanan) rules
 * mapped by product ID from ALLIANZ_PRODUCTS.
 */
export const PRODUCT_RIPLAY_RULES: Record<string, RiplayRule> = {
  "allianz-legacypro": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 70,
    needTags: ["LEGACY_WARISAN", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Asuransi jiwa tradisional non-unit link dengan Booster Uang Pertanggungan.",
      "Tersedia fasilitas pembebasan premi asuransi dasar sesuai ketentuan polis.",
      "Cocok untuk kepastian nilai warisan bebas fluktuasi pasar.",
    ],
  },
  "smartlink-protection-life": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    maxCoverageAgeYears: 100,
    needTags: ["INCOME_REPLACEMENT", "LEGACY_WARISAN", "EDUCATION"],
    riplayNotes: [
      "PAYDI (Unit Link) premi berkala dengan masa perlindungan hingga usia 100 tahun.",
      "Nilai investasi tidak dijamin dan mengikuti kinerja subdana yang dipilih.",
      "Dapat menampung rider kesehatan (HSCP), penyakit kritis (Flexi CI), dan Payor.",
    ],
  },
  "smartlink-guard-investa": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 70,
    maxCoverageAgeYears: 100,
    needTags: ["LEGACY_WARISAN", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Masa pembayaran premi singkat (2 tahun atau 3 tahun) dengan proteksi s.d. usia 100 tahun.",
      "Kenaikan UP bertahap 100% setiap 10 tahun hingga maksimal 500% UP awal.",
      "Tersedia pilihan subdana IDR & USD termasuk strategi emas.",
    ],
  },
  "smartlink-flexi-account-plus": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    needTags: ["INCOME_REPLACEMENT", "EDUCATION", "RETIREMENT_DPLK"],
    riplayNotes: [
      "PAYDI fleksibel untuk kombinasi proteksi jiwa, rider, dan akumulasi dana jangka panjang.",
      "Biaya akuisisi dan biaya asuransi berlaku sesuai ringkasan produk.",
    ],
  },
  "allianz-pasti": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    needTags: ["INCOME_REPLACEMENT", "CRITICAL_ILLNESS"],
    riplayNotes: [
      "Asuransi jiwa tradisional dengan premi tetap dan manfaat pasti (meninggal & sakit kritis).",
      "Tidak bergantung pada fluktuasi pasar investasi.",
    ],
  },
  "allianz-future-income": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["EDUCATION", "RETIREMENT_DPLK", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Asuransi jiwa tradisional dengan manfaat tunai tahunan berkala yang pasti.",
      "Memberikan manfaat baik saat Tertanggung hidup hingga akhir masa polis maupun meninggal dunia.",
    ],
  },
  "allianz-flexi-medical": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan murni (standalone) tanpa harus membeli unit link.",
      "Fitur Flexi Benefit rewards hingga 20% dari biaya asuransi jika tidak ada klaim.",
      "Berlaku masa tunggu standar klaim penyakit tertentu dan pengecualian pre-existing condition.",
    ],
  },
  "allianz-preferred-medical": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 65,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan individu komprehensif dengan tambahan batas manfaat tahunan untuk penyakit major.",
      "Mendukung layanan cashless di jaringan rumah sakit rekanan.",
    ],
  },
  "smartmed-premier": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 65,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan premium dengan jangkauan hingga seluruh dunia (sesuai plan).",
      "Menanggung kemoterapi, hemodialisis, dan evakuasi medis darurat.",
    ],
  },
  "hscp-premier": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Rider kesehatan as-charged pada polis PAYDI dengan batas kamar berbasis jumlah tempat tidur (bed).",
      "Pilihan wilayah pertanggungan: Indonesia-Malaysia, Asia, hingga Seluruh Dunia.",
    ],
  },
  "hospital-surgical-care-plus": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 65,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Rider rawat inap, ICU, bedah, kanker, dialisis, dan fisioterapi pada polis jiwa.",
      "Berlaku masa tunggu dan ketentuan jaringan cashless Allianz.",
    ],
  },
  "allianz-critical-plus": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    maxCoverageAgeYears: 90,
    needTags: ["CRITICAL_ILLNESS"],
    riplayNotes: [
      "Tradisional penyakit kritis dari Early CI hingga Advanced CI.",
      "Pembebasan premi sejak terdiagnosis Early CI + pengembalian 100% premi di tahun polis ke-20.",
      "Perpanjangan otomatis tanpa medical check-up hingga usia 90 tahun.",
    ],
  },
  "flexi-ci": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    maxCoverageAgeYears: 100,
    needTags: ["CRITICAL_ILLNESS", "CANCER"],
    riplayNotes: [
      "Rider penyakit kritis hingga 168 kondisi (Early s.d. Catastrophic) tanpa masa tunggu bertahan hidup (survival period).",
      "Total UP dapat dibayarkan hingga 150% dengan usia masuk hingga 70 tahun.",
    ],
  },
  "ci-100": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 65,
    needTags: ["CRITICAL_ILLNESS"],
    riplayNotes: [
      "Rider 100 kondisi penyakit kritis multi-tahap tanpa mengurangi UP asuransi jiwa dasar.",
    ],
  },
  "smartmed-cancer": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 60,
    maxCoverageAgeYears: 75,
    needTags: ["CANCER", "HEALTH_MEDICAL"],
    riplayNotes: [
      "Rider khusus biaya medis kanker dengan cashless global (kecuali AS).",
      "Usia masuk maksimal 60 tahun dengan masa perlindungan hingga usia 75 tahun.",
    ],
  },
  "allisya-legacymax": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 70,
    maxCoverageAgeYears: 120,
    needTags: ["LEGACY_WARISAN", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Asuransi jiwa dwiguna tradisional syariah dengan masa perlindungan hingga usia 120 tahun.",
      "Mendukung fitur Booster Santunan Asuransi dan fitur Wakaf.",
    ],
  },
  "allisya-protection-life": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    maxCoverageAgeYears: 100,
    needTags: ["INCOME_REPLACEMENT", "LEGACY_WARISAN", "EDUCATION"],
    riplayNotes: [
      "Unit link syariah dengan prinsip Dana Tabarru' dan subdana syariah hingga usia 100 tahun.",
      "Dapat dikombinasikan dengan rider syariah.",
    ],
  },
  "allisya-flexi-medical": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 70,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan murni (standalone) syariah dengan pengelolaan Iuran Tabarru' & Ujrah.",
      "Dilengkapi fitur Flexi Benefit dan layanan konsultasi kesehatan online.",
    ],
  },
  "allisya-care-premier-plus": {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 65,
    needTags: ["HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan individu syariah komprehensif dengan jaringan cashless luas.",
    ],
  },
  "allisya-ci-hasanah": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["CRITICAL_ILLNESS"],
    riplayNotes: [
      "Asuransi jiwa syariah tradisional untuk proteksi penyakit kritis dengan fitur Hasanah Booster.",
    ],
  },
  "allianz-tasbih": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["HAJI_UMRAH", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Dirancang khusus untuk perencanaan dana ibadah haji/umrah sekaligus perlindungan jiwa syariah.",
    ],
  },
  "allisya-cerdas": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 55,
    needTags: ["EDUCATION"],
    riplayNotes: [
      "Perencanaan dana pendidikan anak berbasis syariah yang menjaga kepastian biaya sekolah.",
    ],
  },
  "payung-keluarga-syariah": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["INCOME_REPLACEMENT"],
    riplayNotes: [
      "Asuransi mikro syariah dengan kontribusi sangat terjangkau untuk proteksi dasar.",
    ],
  },
  "payor-benefit": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["RIDER_PAYOR", "EDUCATION"],
    riplayNotes: [
      "Wajib dipertimbangkan untuk polis anak/pasangan: membebaskan premi jika Pembayar Premi meninggal/CACAT/Early CI.",
    ],
  },
  "addb-rider": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    needTags: ["ACCIDENT"],
    riplayNotes: [
      "Santunan tambahan jika meninggal atau cacat akibat kecelakaan.",
    ],
  },
  "tpd-rider": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 60,
    needTags: ["ACCIDENT", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Santunan hingga 100% UP apabila mengalami cacat tetap total akibat sakit atau kecelakaan.",
    ],
  },
  travelpro: {
    minEntryAgeYears: 0,
    maxEntryAgeYears: 85,
    needTags: ["TRAVEL"],
    riplayNotes: [
      "Tersedia Single Trip, Annual TravelPRO, dan Group TravelPRO; memenuhi syarat Visa Schengen.",
    ],
  },
  "allianz-mobilku": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 80,
    needTags: ["VEHICLE"],
    riplayNotes: [
      "Tersedia pilihan Comprehensive (All Risk) dan TLO dengan layanan darurat 24 jam Allianz RodA.",
    ],
  },
  "rumahku-plus": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 80,
    needTags: ["PROPERTY"],
    riplayNotes: [
      "Melindungi bangunan rumah tinggal dan isi rumah tangga dari kebakaran, pencurian, dan bencana alam.",
    ],
  },
  "allianz-usahaku": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 80,
    needTags: ["PROPERTY", "SME_GROUP"],
    riplayNotes: [
      "Melindungi tempat usaha, stok barang, dan aset UMKM dari risiko operasional & kebakaran.",
    ],
  },
  "personal-care": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    needTags: ["ACCIDENT"],
    riplayNotes: [
      "Proteksi kecelakaan diri 24 jam standalone dengan premi sangat ringan.",
    ],
  },
  "marine-cargo": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 80,
    needTags: ["SME_GROUP", "PROPERTY"],
    riplayNotes: [
      "Melindungi pengiriman barang via darat, laut, dan udara (single shipment / open policy).",
    ],
  },
  "smarthealth-enterprise": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    minParticipants: 5,
    needTags: ["SME_GROUP", "HEALTH_MEDICAL"],
    riplayNotes: [
      "Asuransi kesehatan kumpulan perusahaan dengan syarat minimum hanya 5 peserta (karyawan).",
    ],
  },
  "smarthealth-blue-sapphire-titanium": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    minParticipants: 10,
    needTags: ["SME_GROUP", "HEALTH_MEDICAL"],
    riplayNotes: [
      "Paket kesehatan kumpulan korporasi dengan variasi plan per level jabatan.",
    ],
  },
  "smartprotection-group-term-life": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    minParticipants: 5,
    needTags: ["SME_GROUP", "INCOME_REPLACEMENT"],
    riplayNotes: [
      "Asuransi jiwa kumpulan karyawan dengan premi kolektif yang efisien.",
    ],
  },
  "smartprotection-group-pa": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    minParticipants: 5,
    needTags: ["SME_GROUP", "ACCIDENT"],
    riplayNotes: [
      "Proteksi kecelakaan kerja & luar jam kerja 24 jam untuk karyawan perusahaan.",
    ],
  },
  "allianz-global-benefits": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    needTags: ["SME_GROUP", "HEALTH_MEDICAL"],
    riplayNotes: [
      "Solusi employee benefit lintas negara untuk ekspatriat dan perusahaan multinasional.",
    ],
  },
  "dplk-allianz": {
    minEntryAgeYears: 18,
    maxEntryAgeYears: 65,
    needTags: ["RETIREMENT_DPLK", "SME_GROUP"],
    riplayNotes: [
      "Tersedia PPIP (perorangan/karyawan) dan PDKP (dana kompensasi pascakerja/pesangon perusahaan).",
    ],
  },
};
