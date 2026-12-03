export type CiStage =
  | "Early Stage"
  | "Intermediate Stage"
  | "Advanced Stage"
  | "Catastrophic Stage"
  | "Manfaat Khusus";

export type CiProductName =
  | "Flexi CI"
  | "CI 100"
  | "Allianz Critical Plus"
  | "AlliSya CI Hasanah";

export interface CiProductMatrix {
  product: CiProductName;
  totalConditions: string;
  earlyCount: string;
  intermediateCount: string;
  advancedCount: string;
  catastrophicCount: string;
  extraFeatures: string;
}

export interface CiConditionItem {
  id: string;
  name: string;
  stage: CiStage;
  organGroup: "Jantung & Pembuluh Darah" | "Kanker" | "Saraf & Otak" | "Organ Vital" | "Metabolik & Lainnya";
  simpleExplanation: string;
  medicalContext: string;
  coveredBy: Array<{
    product: CiProductName;
    planNote: string;
  }>;
}

export const CI_STAGES: CiStage[] = [
  "Early Stage",
  "Intermediate Stage",
  "Advanced Stage",
  "Catastrophic Stage",
  "Manfaat Khusus",
];

export const CI_PRODUCTS_LIST: CiProductName[] = [
  "Flexi CI",
  "CI 100",
  "Allianz Critical Plus",
  "AlliSya CI Hasanah",
];

export const CI_PRODUCT_COMPARISON: CiProductMatrix[] = [
  {
    product: "Flexi CI",
    totalConditions: "Hingga 168 Kondisi",
    earlyCount: "Gold: 30 | Platinum: 60",
    intermediateCount: "Gold: 10 | Platinum: 20",
    advancedCount: "Semua Plan (Silver/Gold/Platinum): 77",
    catastrophicCount: "Semua Plan: 6",
    extraFeatures:
      "Tanpa survival period; tersedia Angioplasty, Komplikasi Diabetes, Gender Specific Cancer, Power Reset Early Cancer, & Continuous Cancer Benefit.",
  },
  {
    product: "CI 100",
    totalConditions: "100 Kondisi",
    earlyCount: "32 Kondisi",
    intermediateCount: "13 Kondisi",
    advancedCount: "48 Kondisi",
    catastrophicCount: "5 Kondisi",
    extraFeatures:
      "Tidak mengurangi UP Jiwa dasar; mencakup tindakan Angioplasty & penanganan komplikasi diabetes.",
  },
  {
    product: "Allianz Critical Plus",
    totalConditions: "Tradisional (Basis 49 Kondisi Utama)",
    earlyCount: "Tersedia Early CI (termasuk bebas premi)",
    intermediateCount: "Tercakup sesuai klasifikasi tahapan",
    advancedCount: "49 Kondisi Kritis Utama",
    catastrophicCount: "Tercakup pada kondisi stadium lanjut/vital",
    extraFeatures:
      "Produk tradisional: bebas premi sejak Early CI, Booster UP, & pengembalian 100% premi di tahun polis ke-20.",
  },
  {
    product: "AlliSya CI Hasanah",
    totalConditions: "Syariah (Basis CI49 Accelerated)",
    earlyCount: "Opsi Hasanah Early CI",
    intermediateCount: "Sesuai ketentuan tambahan syariah",
    advancedCount: "49 Kondisi Kritis Utama Syariah",
    catastrophicCount: "Tercakup pada kondisi vital utama",
    extraFeatures:
      "Berbasis prinsip syariah (Tabarru'), dilengkapi fitur Hasanah Booster & opsi fitur kebaikan/wakaf.",
  },
];

export const CI_STAGE_SUMMARY: Record<CiStage, string> = {
  "Early Stage":
    "Tahap awal ketika penyakit baru terdeteksi dan belum menyebar luas. Klaim cair lebih cepat untuk biaya terapi dini tanpa menunggu kondisi memburuk.",
  "Intermediate Stage":
    "Tahap menengah yang membutuhkan tindakan medis lebih serius (seperti pembedahan radikal atau pemasangan alat jantung khusus), namun belum masuk stadium akhir.",
  "Advanced Stage":
    "Tahap lanjut/parah sesuai definisi medis polis (seperti serangan jantung berat, stroke dengan defisit neurologis, kanker invasif/metastasis, atau gagal ginjal kronis).",
  "Catastrophic Stage":
    "Tahap katastropik/sangat berat yang mengancam fungsi hidup utama atau memerlukan transplantasi organ vital, dengan santunan tambahan maksimal.",
  "Manfaat Khusus":
    "Manfaat spesifik di luar skema standar yang dapat diklaim sesuai indikasi medis (seperti Angioplasty, Komplikasi Diabetes, atau Reset Kanker Dini).",
};

export const CI_CONDITIONS: CiConditionItem[] = [
  // ==================== EARLY STAGE ====================
  {
    id: "ci-early-carcinoma-insitu",
    name: "Karsinoma In Situ (Kanker Stadium 0 / Tahap Awal)",
    stage: "Early Stage",
    organGroup: "Kanker",
    simpleExplanation:
      "Sel kanker ditemukan masih sangat dini dan belum menyebar menembus jaringan sekitar (misalnya di payudara, serviks, kolon, paru, atau prostat/tiroid tahap awal).",
    medicalContext:
      "Banyak polis lama hanya membayar kanker jika sudah menyebar (invasif). Dengan Early CI, nasabah sudah mendapat dana tunai sejak stadium 0 untuk biaya operasi/terapi dini.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di 32 Early Stage" },
      { product: "Allianz Critical Plus", planNote: "Tercakup di manfaat Early CI" },
      { product: "AlliSya CI Hasanah", planNote: "Dengan opsi Hasanah Early CI" },
    ],
  },
  {
    id: "ci-early-pacemaker",
    name: "Pemasangan Alat Pacu Jantung (Pacemaker)",
    stage: "Early Stage",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Tindakan pemasangan alat pacu jantung permanen akibat gangguan irama jantung serius.",
    medicalContext:
      "Membantu menanggung biaya tindakan dan masa pemulihan sebelum kondisi jantung berkembang menjadi gagal jantung berat.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di 32 Early Stage" },
    ],
  },
  {
    id: "ci-early-prostate-thyroid",
    name: "Kanker Prostat / Tiroid / Kandung Kemih Tahap Awal",
    stage: "Early Stage",
    organGroup: "Kanker",
    simpleExplanation:
      "Diagnosis kanker stadium awal (T1a/T1b atau klasifikasi dini setara) pada prostat, kelenjar tiroid, atau kandung kemih.",
    medicalContext:
      "Memberikan dana cepat untuk tindakan medis awal dan menjaga penghasilan selama istirahat kerja.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di 32 Early Stage" },
      { product: "Allianz Critical Plus", planNote: "Tercakup di manfaat Early CI" },
    ],
  },
  {
    id: "ci-early-cerebral-aneurysm",
    name: "Operasi Aneurisma Otak / Intervensi Endovaskular Dini",
    stage: "Early Stage",
    organGroup: "Saraf & Otak",
    simpleExplanation:
      "Tindakan pembedahan atau pemasangan koil/stent untuk memperbaiki pelebaran pembuluh darah otak sebelum pecah menjadi stroke berat.",
    medicalContext:
      "Tindakan preventif berbiaya tinggi yang sudah bisa diklaim di tahap awal tanpa harus menunggu pasien mengalami kelumpuhan.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di Early Stage" },
    ],
  },

  // ==================== INTERMEDIATE STAGE ====================
  {
    id: "ci-inter-radical-cis",
    name: "Karsinoma In Situ dengan Pembedahan Radikal / Terapi Lanjutan",
    stage: "Intermediate Stage",
    organGroup: "Kanker",
    simpleExplanation:
      "Kanker tahap awal yang membutuhkan tindakan operasi besar/radikal (mis. mastektomi atau pengangkatan organ terkait) atau terapi lanjutan.",
    medicalContext:
      "Nilai persentase santunan lebih besar dibanding Early Stage untuk menutup biaya pemulihan yang lebih panjang.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold (10) & Platinum (20)" },
      { product: "CI 100", planNote: "Tercakup di 13 Intermediate Stage" },
    ],
  },
  {
    id: "ci-inter-icd",
    name: "Pemasangan Defibrilator Jantung (ICD)",
    stage: "Intermediate Stage",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Pemasangan alat kejut jantung implan (Implantable Cardioverter Defibrillator) untuk mencegah henti jantung mendadak.",
    medicalContext:
      "Menandakan risiko aritmia fatal yang lebih tinggi daripada pemasangan pacemaker biasa.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di 13 Intermediate Stage" },
    ],
  },
  {
    id: "ci-inter-minimally-invasive-valve",
    name: "Operasi Katup Jantung Invasif Minimal / Perbaikan Aorta",
    stage: "Intermediate Stage",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Tindakan perbaikan katup jantung atau pembuluh darah utama tanpa bedah dada terbuka penuh (mis. metode kateter/keyhole).",
    medicalContext:
      "Teknologi medis modern makin sering memakai metode minimal invasif; Intermediate Stage memastikan tindakan ini tetap tercover.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Plan Gold & Platinum" },
      { product: "CI 100", planNote: "Tercakup di Intermediate Stage" },
    ],
  },

  // ==================== ADVANCED STAGE ====================
  {
    id: "ci-adv-cancer",
    name: "Kanker Stadium Lanjut / Invasif (Dengan Metastasis)",
    stage: "Advanced Stage",
    organGroup: "Kanker",
    simpleExplanation:
      "Pertumbuhan sel kanker ganas yang sudah menyusup/menyebar ke jaringan sekitar atau organ lain (metastasis), dibuktikan melalui hasil patologi.",
    medicalContext:
      "Salah satu penyebab klaim sakit kritis tertinggi. Membayarkan 100% UP Advanced CI sebagai pengganti penghasilan saat kemoterapi/radioterapi.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-heart-attack",
    name: "Serangan Jantung Pertama / Ekstensif (Myocardial Infarction)",
    stage: "Advanced Stage",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Kematian sebagian otot jantung akibat tersumbatnya aliran darah koroner, disertai gejala khas, perubahan EKG, dan kenaikan enzim jantung.",
    medicalContext:
      "Kondisi darurat yang sering membuat pencari nafkah harus berhenti bekerja berbulan-bulan untuk rehabilitasi jantung.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-stroke",
    name: "Stroke Berat (Dengan Defisit Neurologis Permanen)",
    stage: "Advanced Stage",
    organGroup: "Saraf & Otak",
    simpleExplanation:
      "Gangguan pembuluh darah otak (sumbatan atau perdarahan) yang menyebabkan kelumpuhan atau gangguan saraf menetap setelah periode evaluasi medis.",
    medicalContext:
      "Sering membutuhkan biaya fisioterapi jangka panjang, perawat rumah, dan penyesuaian aktivitas kerja.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-cabg",
    name: "Operasi Bypass Jantung Koroner (CABG) & Penggantian Katup Jantung",
    stage: "Advanced Stage",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Bedah jantung terbuka untuk membuat jalur pintas pembuluh koroner yang tersumbat atau mengganti katup jantung yang rusak.",
    medicalContext:
      "Termasuk operasi besar dengan masa pemulihan panjang dan biaya tinggi.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-kidney-failure",
    name: "Gagal Ginjal Kronis Stadium Akhir (Cuci Darah Rutin)",
    stage: "Advanced Stage",
    organGroup: "Organ Vital",
    simpleExplanation:
      "Kerusakan kedua ginjal secara permanen sehingga pasien harus menjalani hemodialisis (cuci darah) rutin atau transplantasi ginjal.",
    medicalContext:
      "Mengganggu produktivitas kerja secara drastis karena jadwal cuci darah rutin seumur hidup.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-liver-lung",
    name: "Gagal Hati Kronis & Penyakit Paru Stadium Akhir",
    stage: "Advanced Stage",
    organGroup: "Organ Vital",
    simpleExplanation:
      "Kerusakan permanen fungsi hati (sirosis berat/gagal hati) atau paru-paru stadium akhir yang memerlukan terapi oksigen terus-menerus.",
    medicalContext:
      "Melindungi keluarga dari hilangnya penghasilan akibat kegagalan fungsi organ vital.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-neuro-degenerative",
    name: "Alzheimer, Parkinson & Multiple Sclerosis",
    stage: "Advanced Stage",
    organGroup: "Saraf & Otak",
    simpleExplanation:
      "Penyakit saraf progresif yang menyebabkan penurunan daya ingat berat (Alzheimer), gangguan gerak berat (Parkinson), atau kerusakan selubung saraf (Multiple Sclerosis).",
    medicalContext:
      "Membutuhkan pendampingan jangka panjang dan menghentikan kemampuan bekerja aktif.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-adv-coma-paralysis-trauma",
    name: "Koma, Kelumpuhan, Trauma Kepala Berat & Luka Bakar Berat",
    stage: "Advanced Stage",
    organGroup: "Saraf & Otak",
    simpleExplanation:
      "Kondisi kritis akibat kecelakaan atau penyakit berat yang mengakibatkan koma berkepanjangan, kelumpuhan anggota gerak, cedera otak berat, atau luka bakar derajat 3 luas.",
    medicalContext:
      "Menunjukkan bahwa penyakit kritis tidak hanya soal penyakit dalam, tetapi juga risiko trauma/kecelakaan parah.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Silver, Gold, Platinum)" },
      { product: "CI 100", planNote: "Tercakup di 48 Advanced Stage" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },

  // ==================== CATASTROPHIC STAGE ====================
  {
    id: "ci-cat-organ-transplant",
    name: "Transplantasi Organ Vital Tubuh (Jantung, Paru, Hati, Ginjal, Sumsum Tulang)",
    stage: "Catastrophic Stage",
    organGroup: "Organ Vital",
    simpleExplanation:
      "Tindakan pencangkokan organ vital utama atau sumsum tulang akibat kegagalan organ stadium akhir.",
    medicalContext:
      "Memiliki biaya medis dan pasca-operasi tertinggi di dunia kedokteran, sehingga mendapat porsi santunan katastropik.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (6 Catastrophic CI)" },
      { product: "CI 100", planNote: "Tercakup di 5 Catastrophic CI" },
      { product: "Allianz Critical Plus", planNote: "49 Kondisi Utama" },
      { product: "AlliSya CI Hasanah", planNote: "CI49 Accelerated Syariah" },
    ],
  },
  {
    id: "ci-cat-severe-cancer-stroke",
    name: "Kanker Katastropik / Stroke Katastropik / Penyakit Jantung Stadium Akhir",
    stage: "Catastrophic Stage",
    organGroup: "Kanker",
    simpleExplanation:
      "Kondisi stadium sangat berat dengan komplikasi ekstrem atau ketergantungan total pada alat bantu kehidupan.",
    medicalContext:
      "Pada Flexi CI, total Uang Pertanggungan yang dapat dibayarkan hingga 150% jika mencapai tahap katastropik.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Semua Plan (Total UP hingga 150%)" },
      { product: "CI 100", planNote: "Tercakup di 5 Catastrophic CI" },
    ],
  },

  // ==================== MANFAAT KHUSUS ====================
  {
    id: "ci-spec-angioplasty",
    name: "Tindakan Angioplasty (Pemasangan Ring / Stent Jantung)",
    stage: "Manfaat Khusus",
    organGroup: "Jantung & Pembuluh Darah",
    simpleExplanation:
      "Tindakan kateterisasi balon atau pemasangan stent/ring untuk membuka pembuluh darah koroner jantung yang menyempit.",
    medicalContext:
      "Salah satu tindakan jantung paling sering terjadi di usia produktif. Tidak menunggu serangan jantung parah untuk bisa klaim.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Manfaat Tambahan Angioplasty" },
      { product: "CI 100", planNote: "Manfaat Tambahan Angioplasty" },
      { product: "AlliSya CI Hasanah", planNote: "Tercakup di CI49 Syariah" },
    ],
  },
  {
    id: "ci-spec-diabetes",
    name: "Manfaat Komplikasi Diabetes",
    stage: "Manfaat Khusus",
    organGroup: "Metabolik & Lainnya",
    simpleExplanation:
      "Perlindungan atas komplikasi serius akibat diabetes melitus (seperti retinopati diabetik, nefropati, atau amputasi).",
    medicalContext:
      "Sangat relevan mengingat tingginya prevalensi diabetes di Indonesia.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Manfaat Tambahan Komplikasi Diabetes" },
      { product: "CI 100", planNote: "Manfaat Tambahan Komplikasi Diabetes" },
    ],
  },
  {
    id: "ci-spec-cancer-reset",
    name: "Power Reset Early Cancer, Gender Specific & Continuous Cancer Benefit",
    stage: "Manfaat Khusus",
    organGroup: "Kanker",
    simpleExplanation:
      "Fitur opsional khusus kanker di Flexi CI: perlindungan ekstra kanker khusus pria/wanita, reset manfaat kanker dini, serta santunan berkelanjutan bila kanker berlanjut.",
    medicalContext:
      "Membantu nasabah menghadapi risiko kanker yang sering berulang atau membutuhkan terapi bertahun-tahun tanpa memotong UP utama.",
    coveredBy: [
      { product: "Flexi CI", planNote: "Manfaat Opsional Flexi CI" },
    ],
  },
];
