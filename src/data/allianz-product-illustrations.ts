export type TimelineTone = "start" | "payment" | "milestone" | "claim" | "maturity";

export interface IllustrationMetric {
  label: string;
  value: string;
  sub?: string;
  accent?: "blue" | "emerald" | "rose" | "amber" | "indigo" | "teal";
}

export interface TimelineStep {
  phase: string;
  ageOrPeriod?: string;
  title: string;
  description: string;
  amountHighlight: string;
  tone: TimelineTone;
}

export interface ScenarioComparison {
  title: string;
  badge: string;
  outcome: string;
  tone: "positive" | "risk";
}

export interface ProductIllustration {
  productId: string;
  personaTitle: string;
  personaDetail: string;
  premiumLabel: string;
  premiumAmount: string;
  paymentSummary: string;
  coverageSummary: string;
  benefitMetrics: IllustrationMetric[];
  timelineTitle: string;
  timeline: TimelineStep[];
  scenarios: ScenarioComparison[];
  disclaimer: string;
}

const DEFAULT_DISCLAIMER =
  "Angka di atas merupakan contoh ilustrasi simulasi untuk keperluan edukasi cara kerja produk. Premi, santunan, dan ketentuan aktual mengacu pada RIPLAY & ilustrasi resmi eAZy Proposal Allianz Indonesia sesuai usia, profil kesehatan, dan plan yang dipilih.";

export const PRODUCT_ILLUSTRATIONS: Record<string, ProductIllustration> = {
  // ==================== ASURANSI JIWA ====================
  "allianz-legacypro": {
    productId: "allianz-legacypro",
    personaTitle: "Pak Andi (35 thn) — Pemilik Bisnis / Kepala Keluarga",
    personaDetail: "Pria, tidak merokok, ingin menyiapkan dana warisan pasti bebas sengketa untuk keluarga.",
    premiumLabel: "Contoh Premi Berkala",
    premiumAmount: "Rp 2.500.000 / bulan",
    paymentSummary: "Masa bayar 10 tahun (Total setor ± Rp 300 Juta)",
    coverageSummary: "Perlindungan jiwa jangka panjang hingga usia 100 tahun",
    benefitMetrics: [
      {
        label: "Uang Pertanggungan Awal",
        value: "Rp 1.000.000.000",
        sub: "Pasti & non-unit link",
        accent: "blue",
      },
      {
        label: "Booster UP (Ilustrasi +50%)",
        value: "+Rp 500.000.000",
        sub: "Total proteksi Rp 1,5 Miliar",
        accent: "emerald",
      },
      {
        label: "Leverage Dana Waris",
        value: "± 5x Total Premi",
        sub: "Setor Rp 300 Jt → Waris Rp 1,5 M",
        accent: "indigo",
      },
      {
        label: "Pembebasan Premi",
        value: "Tersedia",
        sub: "Sesuai ketentuan polis dasar",
        accent: "amber",
      },
    ],
    timelineTitle: "Alur Ilustrasi Warisan Allianz LegacyPro",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 35 thn",
        title: "Polis Aktif & Proteksi Langsung Berjalan",
        description:
          "Begitu polis terbit dan premi pertama dibayar, dana warisan Rp 1 Miliar langsung terbentuk untuk ahli waris.",
        amountHighlight: "Premi Rp 30 Jt/thn · UP Rp 1 M",
        tone: "start",
      },
      {
        phase: "Tahun ke-2 – ke-5",
        ageOrPeriod: "Usia 36–39 thn",
        title: "Fitur Booster UP Aktif",
        description:
          "Dengan memenuhi ketentuan polis (mis. kelancaran premi), Booster menambah nilai Uang Pertanggungan hingga Rp 1,5 Miliar.",
        amountHighlight: "Total UP → Rp 1,5 Miliar",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-10",
        ageOrPeriod: "Usia 45 thn",
        title: "Selesai Bayar Premi (Paid-Up)",
        description:
          "Kewajiban pembayaran premi selesai dengan total setor ± Rp 300 Juta. Polis tetap aktif melindungi tanpa bayar premi lagi.",
        amountHighlight: "Premi Rp 0 · Proteksi Tetap Aktif",
        tone: "payment",
      },
      {
        phase: "Kapan Saja Terjadi Risiko",
        ageOrPeriod: "Usia 46–99 thn",
        title: "Santunan Warisan Cair ke Ahli Waris",
        description:
          "Jika Tertanggung meninggal dunia, 100% UP + Booster cair tunai langsung ke ahli waris sesuai penunjukan polis.",
        amountHighlight: "Cair Rp 1,5 Miliar",
        tone: "claim",
      },
      {
        phase: "Akhir Masa Polis",
        ageOrPeriod: "Usia 100 thn",
        title: "Manfaat Akhir Masa Asuransi",
        description:
          "Jika Tertanggung tetap hidup hingga akhir masa pertanggungan, Manfaat Akhir Masa Asuransi dibayarkan sesuai polis.",
        amountHighlight: "100% UP + Booster",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Risiko di Tahun ke-6 (Usia 41)",
        badge: "Total setor baru Rp 180 Juta",
        outcome:
          "Ahli waris menerima penuh Rp 1,5 Miliar tunai untuk melunasi kewajiban bisnis & biaya hidup keluarga.",
        tone: "risk",
      },
      {
        title: "Skenario Hidup Sehat & Panjang Umur",
        badge: "Selesai bayar di usia 45",
        outcome:
          "Tidak ada premi lanjutan sejak usia 45; dana warisan Rp 1,5 Miliar tetap terjaga pasti tanpa risiko fluktuasi saham.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smartlink-protection-life": {
    productId: "smartlink-protection-life",
    personaTitle: "Ibu Rina (30 thn) — Profesional Muda & Ibu 1 Anak",
    personaDetail: "Ingin satu polis lengkap (Jiwa + Kartu RS + Penyakit Kritis) sekaligus nilai tunai jangka panjang.",
    premiumLabel: "Contoh Premi Berkala (PAYDI)",
    premiumAmount: "Rp 1.500.000 / bulan",
    paymentSummary: "Rp 18 Juta / tahun (fleksibel dengan potensi nilai investasi)",
    coverageSummary: "Perlindungan hingga usia 100 tahun + rider komprehensif",
    benefitMetrics: [
      {
        label: "UP Jiwa Dasar",
        value: "Rp 750.000.000",
        sub: "+ Nilai Investasi terbentuk",
        accent: "blue",
      },
      {
        label: "Rider Kesehatan (Opsional)",
        value: "As-Charged HSCP",
        sub: "Kamar 1 Bed Cashless",
        accent: "emerald",
      },
      {
        label: "Rider Sakit Kritis (Opsional)",
        value: "Rp 500.000.000",
        sub: "Flexi CI hingga 168 kondisi",
        accent: "rose",
      },
      {
        label: "Potensi Nilai Investasi",
        value: "Mengikuti Subdana",
        sub: "Konservatif / Moderat / Agresif",
        accent: "amber",
      },
    ],
    timelineTitle: "Alur Ilustrasi One-Stop Policy SmartLink Protection Life",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 30 thn",
        title: "Aktivasi Polis & Penempatan Subdana",
        description:
          "Polis dasar + rider kesehatan & CI aktif setelah masa tunggu. Sebagian premi membiayai proteksi, sisanya dialokasikan ke subdana.",
        amountHighlight: "Setor Rp 1,5 Jt/bln · UP Rp 750 Jt",
        tone: "start",
      },
      {
        phase: "Tahun ke-4",
        ageOrPeriod: "Usia 34 thn",
        title: "Skenario Klaim Rawat Inap (Rider HSCP)",
        description:
          "Tertanggung dirawat 5 hari di RS dengan tagihan Rp 65 Juta. Rider HSCP membayar sesuai tagihan secara cashless tanpa memotong UP Jiwa.",
        amountHighlight: "RS Dibayar Rp 65 Jt (Cashless)",
        tone: "claim",
      },
      {
        phase: "Tahun ke-10",
        ageOrPeriod: "Usia 40 thn",
        title: "Review Alokasi & Akumulasi Nilai Tunai",
        description:
          "Nasabah dapat melakukan switching subdana atau top-up berkala untuk menjaga keberlangsungan biaya asuransi di usia lanjut.",
        amountHighlight: "Polis & Nilai Unit Bertumbuh",
        tone: "milestone",
      },
      {
        phase: "Usia 60–100 thn",
        ageOrPeriod: "Masa Pensiun",
        title: "Proteksi Tetap Jalan & Manfaat Akhir",
        description:
          "Jika terjadi risiko meninggal dunia, ahli waris menerima 100% UP Rp 750 Juta + seluruh Nilai Investasi yang terbentuk.",
        amountHighlight: "UP Rp 750 Jt + Nilai Investasi",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Klaim Kesehatan & CI",
        badge: "Polis tetap aktif",
        outcome:
          "Tagihan RS dibayar cashless oleh rider, sementara UP Jiwa Rp 750 Juta tetap utuh untuk keluarga.",
        tone: "risk",
      },
      {
        title: "Skenario Sehat Jangka Panjang",
        badge: "Akumulasi unit link",
        outcome:
          "Nilai investasi yang terbentuk dapat membantu menopang biaya asuransi atau ditarik sebagian sesuai kebutuhan darurat.",
        tone: "positive",
      },
    ],
    disclaimer:
      "Khusus produk Unit Link (PAYDI), nilai investasi tidak dijamin dan bergantung pada kinerja subdana pasar modal. Ilustrasi di atas hanya simulasi edukasi.",
  },

  "smartlink-guard-investa": {
    productId: "smartlink-guard-investa",
    personaTitle: "Pak Hendra (42 thn) — Eksekutif dengan Bonus Tahunan",
    personaDetail: "Tidak ingin terikat bayar premi panjang, pilih bayar singkat 3 tahun dengan UP bertumbuh otomatis.",
    premiumLabel: "Contoh Premi Singkat (3 Tahun)",
    premiumAmount: "Rp 100.000.000 / tahun",
    paymentSummary: "Bayar hanya 3 kali (Total setor Rp 300 Juta)",
    coverageSummary: "Proteksi jiwa hingga usia 100 thn dengan eskalasi UP hingga 500%",
    benefitMetrics: [
      {
        label: "UP Awal (Thn 1–10)",
        value: "Rp 500.000.000",
        sub: "100% UP Awal",
        accent: "blue",
      },
      {
        label: "Kenaikan UP Berkala",
        value: "+100% / 10 Tahun",
        sub: "Otomatis tanpa medical check-up",
        accent: "indigo",
      },
      {
        label: "Maksimum UP (Thn 41+)",
        value: "Rp 2.500.000.000",
        sub: "Hingga 500% dari UP awal",
        accent: "emerald",
      },
      {
        label: "Pilihan Subdana",
        value: "IDR / USD / Emas",
        sub: "Termasuk opsi income tunai",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Eskalasi Uang Pertanggungan hingga 500%",
    timeline: [
      {
        phase: "Tahun ke-1 – ke-3",
        ageOrPeriod: "Usia 42–44 thn",
        title: "Periode Setor Singkat (3 Tahun Selesai)",
        description:
          "Nasabah menyetor premi Rp 100 Juta/tahun selama 3 tahun (total Rp 300 Juta). Proteksi awal Rp 500 Juta + Nilai Investasi langsung berjalan.",
        amountHighlight: "Total Setor Rp 300 Jt · UP 100%",
        tone: "payment",
      },
      {
        phase: "Tahun ke-11",
        ageOrPeriod: "Usia 52 thn",
        title: "Eskalasi UP Pertama (+100%)",
        description:
          "Tanpa tambah premi, Uang Pertanggungan naik otomatis menjadi 200% UP awal untuk melawan inflasi.",
        amountHighlight: "UP Naik → Rp 1.000.000.000 (200%)",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-21",
        ageOrPeriod: "Usia 62 thn",
        title: "Eskalasi UP Kedua (+100%)",
        description:
          "Memasuki usia pensiun, Uang Pertanggungan kembali naik otomatis menjadi 300% UP awal.",
        amountHighlight: "UP Naik → Rp 1.500.000.000 (300%)",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-31 – ke-41+",
        ageOrPeriod: "Usia 72–82+ thn",
        title: "Puncak Proteksi hingga 500% UP Awal",
        description:
          "UP terus bertumbuh hingga 400% (Rp 2 M) di tahun ke-31 dan mencapai puncak 500% (Rp 2,5 M) + Nilai Investasi hingga usia 100.",
        amountHighlight: "UP Maks → Rp 2,5 Miliar (500%)",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Risiko di Usia 65 Tahun",
        badge: "Sudah bebas setor 20 thn",
        outcome:
          "Ahli waris menerima UP 300% (Rp 1,5 Miliar) ditambah seluruh saldo Nilai Investasi yang terbentuk.",
        tone: "risk",
      },
      {
        title: "Skenario Strategi Aset USD / Emas",
        badge: "Lindung nilai mata uang",
        outcome:
          "Nasabah mendapat diversifikasi subdana USD/komoditas emas sekaligus warisan bertumbuh hingga 5x lipat.",
        tone: "positive",
      },
    ],
    disclaimer:
      "Kinerja subdana PAYDI tidak dijamin dan dapat berfluktuasi. Kenaikan UP mengikuti ketentuan RIPLAY SmartLink Guard Investa.",
  },

  "smartlink-flexi-account-plus": {
    productId: "smartlink-flexi-account-plus",
    personaTitle: "Pak Dimas & Ibu Sari (33 thn) — Keluarga Muda",
    personaDetail: "Membutuhkan fleksibilitas mengatur porsi proteksi jiwa dan porsi investasi untuk dana masa depan.",
    premiumLabel: "Contoh Premi Berkala",
    premiumAmount: "Rp 1.250.000 / bulan",
    paymentSummary: "Premi Dasar Rp 750 Rb + Top-Up Berkala Rp 500 Rb / bulan",
    coverageSummary: "Proteksi jiwa jangka panjang + fleksibilitas top-up & rider",
    benefitMetrics: [
      {
        label: "Uang Pertanggungan Jiwa",
        value: "Rp 500.000.000",
        sub: "+ Nilai Investasi",
        accent: "blue",
      },
      {
        label: "Alokasi Top-Up Berkala",
        value: "Rp 6.000.000 / thn",
        sub: "Mempercepat akumulasi unit",
        accent: "emerald",
      },
      {
        label: "Fleksibilitas Rider",
        value: "Kesehatan / CI / Payor",
        sub: "Dapat disesuaikan tahap hidup",
        accent: "indigo",
      },
      {
        label: "Akses Dana Darurat",
        value: "Withdrawal Parsial",
        sub: "Sesuai syarat saldo minimum",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Fleksibilitas SmartLink Flexi Account Plus",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 33 thn",
        title: "Mulai Proteksi & Akumulasi Dana",
        description:
          "Premi dasar membentuk proteksi Rp 500 Juta, sementara top-up berkala langsung ditempatkan ke subdana pilihan.",
        amountHighlight: "Setor Rp 15 Jt/thn · UP Rp 500 Jt",
        tone: "start",
      },
      {
        phase: "Tahun ke-5",
        ageOrPeriod: "Usia 38 thn",
        title: "Penyesuaian Profil & Top-Up Tunggal",
        description:
          "Saat penghasilan meningkat, nasabah dapat melakukan top-up tunggal atau mengubah komposisi subdana secara fleksibel.",
        amountHighlight: "Alokasi Subdana Fleksibel",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-15",
        ageOrPeriod: "Usia 48 thn",
        title: "Pemanfaatan Sebagian Nilai Investasi",
        description:
          "Sebagian nilai investasi yang terbentuk dapat ditarik untuk membantu dana masuk kuliah anak sambil menjaga polis tetap aktif.",
        amountHighlight: "Withdrawal Parsial Tanpa Tutup Polis",
        tone: "payment",
      },
      {
        phase: "Risiko / Akhir Masa",
        ageOrPeriod: "Hingga Akhir Polis",
        title: "Santunan Jiwa + Saldo Investasi",
        description:
          "Jika terjadi risiko meninggal dunia, keluarga menerima 100% UP Rp 500 Juta + sisa Nilai Investasi.",
        amountHighlight: "Rp 500 Jt + Saldo Unit",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Kebutuhan Dana Pendidikan",
        badge: "Tahun ke-15",
        outcome:
          "Nilai investasi dapat dicairkan sebagian sesuai performa pasar tanpa menghentikan proteksi jiwa dasar.",
        tone: "positive",
      },
      {
        title: "Skenario Risiko Pencari Nafkah",
        badge: "Kapan saja saat polis aktif",
        outcome:
          "Keluarga langsung menerima UP Rp 500 Juta + seluruh nilai investasi untuk menjaga stabilitas ekonomi.",
        tone: "risk",
      },
    ],
    disclaimer:
      "Produk PAYDI memiliki biaya akuisisi, biaya asuransi (COI), dan risiko pasar. Nilai investasi tidak dijamin.",
  },

  "allianz-pasti": {
    productId: "allianz-pasti",
    personaTitle: "Pak Wahyu (34 thn) — Karyawan Swasta",
    personaDetail: "Mencari asuransi tradisional murni dengan premi tetap yang melindungi jiwa dan sakit kritis sekaligus.",
    premiumLabel: "Contoh Premi Tetap (Tradisional)",
    premiumAmount: "Rp 850.000 / bulan",
    paymentSummary: "Rp 10,2 Juta / tahun · Premi flat & manfaat pasti",
    coverageSummary: "Proteksi jiwa + risiko penyakit kritis tanpa fluktuasi investasi",
    benefitMetrics: [
      {
        label: "Santunan Meninggal Dunia",
        value: "Rp 500.000.000",
        sub: "100% UP Pasti",
        accent: "blue",
      },
      {
        label: "Santunan Penyakit Kritis",
        value: "Hingga Rp 500.000.000",
        sub: "Sesuai ketentuan polis PASTI",
        accent: "rose",
      },
      {
        label: "Kepastian Premi",
        value: "Flat / Tetap",
        sub: "Tidak terpengaruh IHSG",
        accent: "emerald",
      },
      {
        label: "Proses Pengajuan",
        value: "Sederhana & Jelas",
        sub: "Cocok untuk polis pertama",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi Pasti Allianz PASTI",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 34 thn",
        title: "Polis Terbit dengan Manfaat Pasti",
        description:
          "Premi tetap Rp 850 Rb/bulan langsung mengunci proteksi jiwa dan risiko penyakit kritis sesuai ketentuan polis.",
        amountHighlight: "Premi Flat Rp 850 Rb/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-5",
        ageOrPeriod: "Usia 39 thn",
        title: "Skenario Terdiagnosis Penyakit Kritis",
        description:
          "Jika Tertanggung terdiagnosis kondisi kritis yang dijamin, santunan tunai cair untuk biaya pemulihan & pengganti gaji.",
        amountHighlight: "Cair Santunan Sakit Kritis",
        tone: "claim",
      },
      {
        phase: "Tahun ke-10",
        ageOrPeriod: "Usia 44 thn",
        title: "Premi Tetap Stabil Meski Usia Bertambah",
        description:
          "Tidak ada kejutan kenaikan biaya akuisisi atau penurunan nilai unit karena produk bersifat tradisional murni.",
        amountHighlight: "Proteksi Stabil Rp 500 Juta",
        tone: "milestone",
      },
      {
        phase: "Risiko Meninggal Dunia",
        ageOrPeriod: "Masa Pertanggungan",
        title: "100% Uang Pertanggungan ke Ahli Waris",
        description:
          "Ahli waris menerima santunan pasti sesuai ketentuan polis untuk menjaga kelangsungan hidup keluarga.",
        amountHighlight: "Cair 100% UP Pasti",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Terdiagnosis Sakit Kritis",
        badge: "Perlindungan Penghasilan",
        outcome:
          "Santunan tunai cair langsung ke rekening nasabah untuk menutup kebutuhan hidup dan pengobatan non-medis.",
        tone: "risk",
      },
      {
        title: "Skenario Nasabah Anti-Fluktuasi Pasar",
        badge: "Kepastian Tradisional",
        outcome:
          "Premi jelas sejak hari pertama dan nilai santunan tertulis pasti di dalam polis tanpa bergantung kinerja saham.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-future-income": {
    productId: "allianz-future-income",
    personaTitle: "Ibu Nadia (35 thn) — Perencana Dana Pendidikan & Pensiun",
    personaDetail: "Ingin mendapatkan arus kas tahunan yang pasti di masa depan sekaligus proteksi jiwa.",
    premiumLabel: "Contoh Premi Berkala",
    premiumAmount: "Rp 3.000.000 / bulan",
    paymentSummary: "Rp 36 Juta / tahun selama 5 tahun (Total setor Rp 180 Juta)",
    coverageSummary: "Manfaat tunai tahunan berkala + manfaat akhir masa polis",
    benefitMetrics: [
      {
        label: "Manfaat Tunai Tahunan",
        value: "Rp 18.000.000 / thn",
        sub: "Cair rutin setiap tahun (ilustrasi)",
        accent: "emerald",
      },
      {
        label: "Manfaat Akhir Polis",
        value: "100% Total Premi+",
        sub: "Pasti saat jatuh tempo",
        accent: "blue",
      },
      {
        label: "Manfaat Meninggal Dunia",
        value: "Santunan Jiwa Pasti",
        sub: "Melindungi ahli waris",
        accent: "indigo",
      },
      {
        label: "Risiko Pasar Modal",
        value: "0% (Tradisional)",
        sub: "Jadwal cair tertulis di polis",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Arus Kas Pasti Allianz Future Income",
    timeline: [
      {
        phase: "Tahun ke-1 – ke-5",
        ageOrPeriod: "Usia 35–39 thn",
        title: "Periode Menabung / Bayar Premi",
        description:
          "Nasabah disiplin menyetor premi berkala Rp 36 Juta/tahun selama 5 tahun sambil otomatis terlindungi asuransi jiwa.",
        amountHighlight: "Setor Rp 36 Jt/thn (5x)",
        tone: "payment",
      },
      {
        phase: "Tahun ke-6 – ke-14",
        ageOrPeriod: "Usia 40–48 thn",
        title: "Pencairan Manfaat Tunai Tahunan Rutin",
        description:
          "Setiap ulang tahun polis, Allianz membayarkan manfaat tunai berkala yang pasti (bisa untuk uang pangkal sekolah atau passive income).",
        amountHighlight: "+Rp 18 Juta Cair Tiap Tahun",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-15",
        ageOrPeriod: "Usia 50 thn",
        title: "Jatuh Tempo & Manfaat Akhir Polis",
        description:
          "Di akhir masa asuransi, nasabah menerima Manfaat Akhir Masa Asuransi secara lump sum sesuai jadwal polis.",
        amountHighlight: "Cair Manfaat Akhir Lump Sum",
        tone: "maturity",
      },
      {
        phase: "Jika Terjadi Risiko",
        ageOrPeriod: "Kapan Saja di Masa Polis",
        title: "Proteksi Jiwa untuk Ahli Waris",
        description:
          "Apabila Tertanggung meninggal dunia dalam masa pertanggungan, santunan jiwa dibayarkan kepada ahli waris.",
        amountHighlight: "Santunan Jiwa Terjamin",
        tone: "claim",
      },
    ],
    scenarios: [
      {
        title: "Skenario Hidup Hingga Jatuh Tempo",
        badge: "Passive Income Pasti",
        outcome:
          "Menerima arus kas tahunan rutin ditambah Manfaat Akhir Masa Asuransi tanpa khawatir gejolak pasar.",
        tone: "positive",
      },
      {
        title: "Skenario Risiko Meninggal Dunia",
        badge: "Proteksi Keluarga",
        outcome:
          "Ahli waris menerima manfaat meninggal dunia sesuai ketentuan polis agar rencana masa depan keluarga tetap aman.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== ASURANSI KESEHATAN ====================
  "allianz-flexi-medical": {
    productId: "allianz-flexi-medical",
    personaTitle: "Mas Fajar (28 thn) — Profesional Lajang",
    personaDetail: "Ingin kartu kesehatan murni (standalone) tanpa unit link dengan kamar 1 bed & bonus jika sehat.",
    premiumLabel: "Contoh Premi Kesehatan Murni",
    premiumAmount: "Rp 580.000 / bulan",
    paymentSummary: "± Rp 6,96 Juta / tahun (Plan Classic/Essential Indonesia)",
    coverageSummary: "Rawat inap & bedah cashless + Flexi Benefit rewards s.d. 20%",
    benefitMetrics: [
      {
        label: "Limit Manfaat Tahunan",
        value: "Rp 10 Miliar / thn",
        sub: "Sesuai plan (as-charged)",
        accent: "emerald",
      },
      {
        label: "Fasilitas Kamar",
        value: "1 Bed (Private Room)",
        sub: "Cashless RS Rekanan",
        accent: "blue",
      },
      {
        label: "Flexi Benefit (No-Claim)",
        value: "Hingga 20%",
        sub: "Saldo reward untuk pencegahan/klaim",
        accent: "teal",
      },
      {
        label: "Layanan Tambahan",
        value: "Konsultasi Online",
        sub: "Termasuk Gizi & Kesehatan Mental",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Manfaat & Bonus Sehat Flexi Medical Plan",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Polis Aktif",
        title: "Perlindungan Kecelakaan Langsung Aktif",
        description:
          "Kartu kesehatan digital (e-card) aktif. Rawat inap akibat kecelakaan langsung dijamin sejak hari pertama.",
        amountHighlight: "Premi Rp 580 Rb/bln · Cashless",
        tone: "start",
      },
      {
        phase: "Hari ke-30 – Bulan ke-12",
        ageOrPeriod: "Masa Tunggu Selesai",
        title: "Perlindungan Penyakit Umum & Penyakit Khusus",
        description:
          "Hari ke-31 penyakit umum (DBD, tipes, usus buntu) aktif; setelah 12 bulan penyakit khusus sesuai RIPLAY sepenuhnya aktif.",
        amountHighlight: "Limit s.d. Rp 10 Miliar / thn",
        tone: "milestone",
      },
      {
        phase: "Akhir Tahun ke-1 (Sehat)",
        ageOrPeriod: "Tanpa Klaim",
        title: "Bonus Flexi Benefit Masuk (+20%)",
        description:
          "Karena tidak ada klaim di tahun pertama, nasabah mendapat apresiasi Flexi Benefit hingga 20% dari biaya asuransi.",
        amountHighlight: "Reward Saldo ± Rp 1,39 Juta",
        tone: "maturity",
      },
      {
        phase: "Tahun ke-2 (Sakit/Operasi)",
        ageOrPeriod: "Skenario Rawat Inap",
        title: "Klaim Operasi Usus Buntu Cashless",
        description:
          "Biaya RS 4 hari kamar 1 bed sebesar Rp 48 Juta dibayar penuh sesuai tagihan oleh Allianz (cashless di kasir RS).",
        amountHighlight: "Tagihan Rp 48 Jt → Nasabah Rp 0",
        tone: "claim",
      },
    ],
    scenarios: [
      {
        title: "Skenario Tetap Sehat (No Claim)",
        badge: "Tidak merasa rugi",
        outcome:
          "Mendapat Flexi Benefit hingga 20% + akses konsultasi online kesehatan mental & gizi.",
        tone: "positive",
      },
      {
        title: "Skenario Operasi Mendadak di RS Swasta",
        badge: "Cashless As-Charged",
        outcome:
          "Cukup tunjukkan kartu Allianz; tagihan puluhan hingga ratusan juta dibayar sesuai tagihan sesuai plan.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-preferred-medical": {
    productId: "allianz-preferred-medical",
    personaTitle: "Pak Bima (38 thn) — Manajer Senior",
    personaDetail: "Ingin proteksi medis standalone komprehensif dengan ekstra limit besar saat menghadapi penyakit major.",
    premiumLabel: "Contoh Premi Tahunan",
    premiumAmount: "Rp 1.150.000 / bulan",
    paymentSummary: "± Rp 13,8 Juta / tahun (Standalone Kesehatan)",
    coverageSummary: "Rawat inap komprehensif + booster limit penyakit major",
    benefitMetrics: [
      {
        label: "Limit Tahunan Utama",
        value: "Rp 15 Miliar / thn",
        sub: "Rawat inap & pembedahan",
        accent: "emerald",
      },
      {
        label: "Tambahan Limit Major",
        value: "+Rp 15 Miliar",
        sub: "Aktif saat penyakit tahap lanjut",
        accent: "rose",
      },
      {
        label: "Perawatan Darurat",
        value: "Dijamin 24 Jam",
        sub: "IGD & pembedahan darurat",
        accent: "blue",
      },
      {
        label: "Opsi Hemat Premi",
        value: "Tersedia Deductible",
        sub: "Bisa koordinasi dgn asuransi kantor",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Perlindungan Allianz Preferred Medical",
    timeline: [
      {
        phase: "Bulan ke-1",
        ageOrPeriod: "Aktivasi Polis",
        title: "Kartu Medis Aktif & Pilihan Deductible",
        description:
          "Nasabah memilih plan kamar 1 bed. Jika punya asuransi kantor, opsi hemat premi bisa dipakai sebagai top-up limit.",
        amountHighlight: "Premi Rp 1,15 Jt/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-2",
        ageOrPeriod: "Rawat Inap Standar",
        title: "Klaim Rawat Inap & Bedah Cashless",
        description:
          "Tagihan rawat inap dan tindakan medis Rp 95 Juta diselesaikan secara cashless di jaringan RS rekanan.",
        amountHighlight: "Limit Tahunan Rp 15 Miliar",
        tone: "claim",
      },
      {
        phase: "Tahun ke-4",
        ageOrPeriod: "Kondisi Penyakit Major",
        title: "Booster Limit Tahunan Otomatis Aktif",
        description:
          "Saat terdiagnosis kondisi medis tahap lanjut (mis. kanker/jantung), tambahan batas manfaat tahunan aktif melindungi biaya terapi panjang.",
        amountHighlight: "Total Limit → Rp 30 Miliar",
        tone: "milestone",
      },
      {
        phase: "Perpanjangan Tahunan",
        ageOrPeriod: "Guaranteed Renewal",
        title: "Limit Terisi Ulang Setiap Tahun Polis",
        description:
          "Memasuki tahun polis baru, limit tahunan kembali penuh sehingga pemulihan jangka panjang tetap aman.",
        amountHighlight: "Limit Reset Penuh Tiap Tahun",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Penyakit Berat Berbiaya Tinggi",
        badge: "Tambahan Limit Major",
        outcome:
          "Biaya kemoterapi, bedah, dan rawat intensif tidak terhenti karena adanya ekstra limit penyakit tahap lanjut.",
        tone: "risk",
      },
      {
        title: "Skenario Sudah Punya Asuransi Kantor",
        badge: "Fitur Hemat Premi",
        outcome:
          "Premi jadi lebih hemat dengan memilih skema deductible, sekaligus mengamankan proteksi saat pindah kerja/pensiun.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smartmed-premier": {
    productId: "smartmed-premier",
    personaTitle: "Pak Gunawan (45 thn) — Direktur & Frequent Traveler",
    personaDetail: "Mengutamakan akses RS terbaik di Singapura, Eropa, hingga seluruh dunia dengan limit kelas atas.",
    premiumLabel: "Contoh Premi Kelas Dunia",
    premiumAmount: "Rp 3.200.000 / bulan",
    paymentSummary: "± Rp 38,4 Juta / tahun (Plan Asia / Worldwide)",
    coverageSummary: "Pengobatan kelas dunia, kemoterapi, dialisis & evakuasi medis",
    benefitMetrics: [
      {
        label: "Limit Tahunan Global",
        value: "Rp 20 M – Rp 60 M+",
        sub: "Sesuai plan (hingga Seluruh Dunia)",
        accent: "blue",
      },
      {
        label: "Kanker & Hemodialisis",
        value: "Sesuai Tagihan",
        sub: "Termasuk terapi & obat modern",
        accent: "rose",
      },
      {
        label: "Evakuasi Medis Darurat",
        value: "Termasuk",
        sub: "Air ambulance & repatriasi",
        accent: "emerald",
      },
      {
        label: "Manfaat Pemakaman",
        value: "Termasuk",
        sub: "Santunan tambahan sesuai plan",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Akses Pengobatan Global SmartMed Premier",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Polis Aktif",
        title: "Akses Jaringan RS Internasional Aktif",
        description:
          "Nasabah memegang kartu kesehatan premium dengan cakupan RS unggulan di dalam negeri maupun luar negeri.",
        amountHighlight: "Limit Global s.d. Rp 60 M/thn",
        tone: "start",
      },
      {
        phase: "Skenario Second Opinion",
        ageOrPeriod: "Pengobatan Luar Negeri",
        title: "Berobat ke Singapura / Malaysia Cashless",
        description:
          "Saat membutuhkan operasi jantung di Singapura senilai Rp 850 Juta, Allianz mengurus surat jaminan RS rekanan.",
        amountHighlight: "Tagihan Rp 850 Jt Ditanggung",
        tone: "claim",
      },
      {
        phase: "Pasca Operasi",
        ageOrPeriod: "Terapi Lanjutan",
        title: "Kemoterapi / Dialisis & Kontrol Rawat Jalan",
        description:
          "Biaya rawat jalan pasca rawat inap, terapi lanjutan, dan obat-obatan khusus tetap ditanggung sesuai plan.",
        amountHighlight: "As-Charged Sesuai Plan",
        tone: "milestone",
      },
      {
        phase: "Kondisi Darurat Luar Kota/Negeri",
        ageOrPeriod: "24/7 Medical Assistance",
        title: "Evakuasi Medis Darurat",
        description:
          "Jika RS lokal tidak memiliki fasilitas memadai, layanan evakuasi medis darurat memindahkan pasien ke RS rujukan terbaik.",
        amountHighlight: "Evakuasi & Repatriasi Dijamin",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Berobat ke RS Rujukan Luar Negeri",
        badge: "Singapura / Global",
        outcome:
          "Tidak perlu menjual properti atau menguras tabungan USD; tagihan ratusan juta hingga miliaran di-cover sesuai plan.",
        tone: "risk",
      },
      {
        title: "Skenario Perlindungan Eksekutif",
        badge: "Kenyamanan Maksimal",
        outcome:
          "Kamar 1 bed kelas atas, akses layanan bantuan medis internasional 24 jam, dan limit tahunan sangat lega.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "hscp-premier": {
    productId: "hscp-premier",
    personaTitle: "Keluarga Pak Reza (35 thn) — Pemegang Polis SmartLink",
    personaDetail: "Menambahkan rider kesehatan as-charged berbasis jumlah bed (1 Bed) di dalam polis unit link.",
    premiumLabel: "Contoh Tambahan Biaya Rider",
    premiumAmount: "± Rp 750.000 / bulan",
    paymentSummary: "Bagian dari polis PAYDI (Plan Classic / Essential 1 Bed)",
    coverageSummary: "As-charged sesuai tagihan, berbasis jumlah tempat tidur (1 Bed)",
    benefitMetrics: [
      {
        label: "Sistem Batas Kamar",
        value: "1 Tempat Tidur",
        sub: "Kebal inflasi tarif kamar RS",
        accent: "blue",
      },
      {
        label: "Batas Manfaat Tahunan",
        value: "Rp 15 M + Booster",
        sub: "Sesuai plan (Silver–Titanium)",
        accent: "emerald",
      },
      {
        label: "Wilayah Perlindungan",
        value: "ID & MY s.d. Global",
        sub: "Bisa pilih sesuai kebutuhan",
        accent: "indigo",
      },
      {
        label: "Pra & Pasca Rawat Inap",
        value: "30 & 90 Hari",
        sub: "Termasuk lab, MRI & kontrol",
        accent: "teal",
      },
    ],
    timelineTitle: "Timeline Proteksi Anti-Inflasi Kamar HSCP Premier",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Tarif Kamar Rp 1,5 Jt/mlm",
        title: "Rider HSCP Aktif di Polis SmartLink",
        description:
          "Nasabah mengambil Plan 1 Bed (Indonesia & Malaysia). Kartu cashless langsung aktif setelah masa tunggu.",
        amountHighlight: "Hak Kamar: 1 Bed (As-Charged)",
        tone: "start",
      },
      {
        phase: "Tahun ke-5",
        ageOrPeriod: "Tarif Kamar Naik Rp 2,5 Jt/mlm",
        title: "Tetap Dapat Kamar 1 Bed Tanpa Tombokan",
        description:
          "Meski inflasi menaikkan harga kamar RS 65%, batas kamar tetap mengikuti '1 Bed' — bukan nominal rupiah lama.",
        amountHighlight: "0% Risiko Prorata Kamar",
        tone: "milestone",
      },
      {
        phase: "Skenario Klaim",
        ageOrPeriod: "Operasi & ICU 7 Hari",
        title: "Total Tagihan RS Rp 220 Juta Dibayar Penuh",
        description:
          "Biaya dokter spesialis, kamar 1 bed, ICU, lab pra-rawat, dan kontrol pasca-rawat dibayar sesuai tagihan.",
        amountHighlight: "Allianz Bayar Rp 220 Juta",
        tone: "claim",
      },
      {
        phase: "Usia Lanjut",
        ageOrPeriod: "Hingga Usia 99 thn",
        title: "Perlindungan Medis Jangka Panjang",
        description:
          "Selama polis dasar aktif dan nilai polis mencukupi, perlindungan rumah sakit terus mendampingi hingga usia senja.",
        amountHighlight: "Proteksi s.d. Usia 99 thn",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Inflasi Medis 10 Tahun Mendatang",
        badge: "Keunggulan Berbasis Bed",
        outcome:
          "Tidak terkena denda prorata meski tarif kamar RS naik drastis, karena hak kamar dijamin berdasarkan 1 tempat tidur.",
        tone: "positive",
      },
      {
        title: "Skenario Operasi Besar + Kontrol 3 Bulan",
        badge: "Cashless As-Charged",
        outcome:
          "Dari tes lab 30 hari sebelum masuk RS hingga kontrol 90 hari setelah pulang RS ditanggung sesuai plan.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "hospital-surgical-care-plus": {
    productId: "hospital-surgical-care-plus",
    personaTitle: "Ibu Maya (32 thn) — Pemegang Polis Jiwa Allianz",
    personaDetail: "Ingin melengkapi polis jiwa dengan proteksi rawat inap, ICU, bedah, dialisis, dan fisioterapi yang ekonomis.",
    premiumLabel: "Contoh Tambahan Biaya Rider",
    premiumAmount: "± Rp 450.000 / bulan",
    paymentSummary: "Melekat pada polis jiwa dasar Allianz (Plan Kamar 1 Jt – 2 Jt/hari)",
    coverageSummary: "Santunan rawat inap, ICU, bedah, kanker, dialisis & fisioterapi",
    benefitMetrics: [
      {
        label: "Kamar Rawat Inap",
        value: "Rp 1.500.000 / hari",
        sub: "Sesuai plan HSCP+",
        accent: "blue",
      },
      {
        label: "Kamar ICU",
        value: "Rp 3.000.000 / hari",
        sub: "Hingga 30 hari / tahun",
        accent: "rose",
      },
      {
        label: "Kanker & Dialisis",
        value: "Dijamin",
        sub: "Termasuk perawatan lanjutan",
        accent: "emerald",
      },
      {
        label: "Fisioterapi Pasca Rawat",
        value: "Dijamin",
        sub: "Membantu pemulihan gerak",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Klaim Hospital & Surgical Care+ (HSCP+)",
    timeline: [
      {
        phase: "Aktivasi Rider",
        ageOrPeriod: "Melekat di Polis Jiwa",
        title: "Satu Polis Untuk Jiwa & Rumah Sakit",
        description:
          "Rider HSCP+ ditambahkan dengan biaya ekonomis agar polis jiwa juga memiliki kartu cashless rumah sakit.",
        amountHighlight: "Tambahan ± Rp 450 Rb/bln",
        tone: "start",
      },
      {
        phase: "Rawat Inap & Bedah",
        ageOrPeriod: "Saat Terjadi Sakit",
        title: "Penggantian Kamar, Dokter & Operasi",
        description:
          "Biaya kamar rawat inap, kunjungan dokter, ruang operasi, dan ICU diganti sesuai tabel manfaat plan yang dipilih.",
        amountHighlight: "Cashless RS Rekanan",
        tone: "claim",
      },
      {
        phase: "Masa Pemulihan",
        ageOrPeriod: "Pasca Rawat Inap",
        title: "Manfaat Fisioterapi / Terapi Kanker / Dialisis",
        description:
          "Jika membutuhkan fisioterapi pasca kecelakaan atau sesi cuci darah/kanker, manfaat lanjutan tetap membantu biaya.",
        amountHighlight: "Terapi Lanjutan Ter-cover",
        tone: "milestone",
      },
      {
        phase: "Setiap Tahun Polis",
        ageOrPeriod: "Selama Polis Aktif",
        title: "Perlindungan Berkelanjutan",
        description:
          "Klaim rumah sakit tidak mengurangi Uang Pertanggungan jiwa dasar di polis utama.",
        amountHighlight: "UP Jiwa Tetap 100% Utuh",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Budget Terbatas tapi Butuh Kartu RS",
        badge: "Efisien & Praktis",
        outcome:
          "Nasabah mendapat perlindungan rawat inap + bedah + fisioterapi tanpa premi semahal plan global.",
        tone: "positive",
      },
      {
        title: "Skenario Rawat Inap + Fisioterapi",
        badge: "Klaim Cashless",
        outcome:
          "Biaya rawat inap dibayar sesuai tabel plan, dan fisioterapi lanjutan tetap mendapat penggantian.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== PENYAKIT KRITIS ====================
  "allianz-critical-plus": {
    productId: "allianz-critical-plus",
    personaTitle: "Pak Doni (35 thn) — Pencari Nafkah Utama",
    personaDetail: "Ingin dana tunai sakit kritis dengan kepastian premi kembali 100% jika sehat sampai tahun ke-20.",
    premiumLabel: "Contoh Premi Tradisional (20 Tahun)",
    premiumAmount: "Rp 1.200.000 / bulan",
    paymentSummary: "Rp 14,4 Juta / tahun × 20 tahun (Total setor Rp 288 Juta)",
    coverageSummary: "Early CI – Advanced CI · Bebas Premi · Premi Kembali 100% Thn ke-20",
    benefitMetrics: [
      {
        label: "UP Awal + Booster (+50%)",
        value: "Rp 750.000.000",
        sub: "UP Rp 500 Jt + Booster Rp 250 Jt",
        accent: "rose",
      },
      {
        label: "Klaim Early CI",
        value: "Cair + Bebas Premi",
        sub: "Polis tetap jalan gratis",
        accent: "amber",
      },
      {
        label: "No-Claim Tahun ke-20",
        value: "100% Premi Kembali",
        sub: "± Rp 288 Juta kembali utuh",
        accent: "emerald",
      },
      {
        label: "Perpanjangan Otomatis",
        value: "Hingga Usia 90 thn",
        sub: "Tanpa medical check-up ulang",
        accent: "blue",
      },
    ],
    timelineTitle: "Timeline Allianz Critical Plus (Klaim vs Premi Kembali 100%)",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 35 thn",
        title: "Polis Aktif dengan UP Rp 500 Juta",
        description:
          "Dengan aktivasi autodebet & e-policy, nasabah langsung memenuhi syarat untuk fitur Booster UP mulai tahun ke-2.",
        amountHighlight: "Premi Rp 1,2 Jt/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-2",
        ageOrPeriod: "Usia 36 thn",
        title: "Booster UP +50% Aktif Otomatis",
        description:
          "Uang Pertanggungan meningkat 50% menjadi Rp 750 Juta tanpa tambahan premi apa pun.",
        amountHighlight: "Total UP → Rp 750 Juta",
        tone: "milestone",
      },
      {
        phase: "Skenario A: Tahun ke-7 (Early CI)",
        ageOrPeriod: "Usia 42 thn",
        title: "Klaim Tahap Awal + Pembebasan Premi",
        description:
          "Terdiagnosis Early CI: santunan tahap awal cair, premi tahun ke-8 s.d. ke-20 DIBEBASKAN (Rp 0), proteksi tahap lanjut tetap aktif!",
        amountHighlight: "Cair Early CI + Premi Rp 0",
        tone: "claim",
      },
      {
        phase: "Skenario B: Tahun ke-20 (Sehat)",
        ageOrPeriod: "Usia 55 thn",
        title: "Pengembalian 100% Premi Asuransi Dasar",
        description:
          "Jika tetap sehat tanpa klaim hingga akhir tahun ke-20, 100% premi dasar (± Rp 288 Juta) dikembalikan ke nasabah.",
        amountHighlight: "Premi Kembali Rp 288 Juta (100%)",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Tetap Sehat 20 Tahun",
        badge: "Uang Tidak Hangus",
        outcome:
          "100% total premi dasar kembali di usia 55 (± Rp 288 Juta) dan polis bisa diperpanjang otomatis s.d. usia 90 tanpa MCU.",
        tone: "positive",
      },
      {
        title: "Skenario Terdiagnosis Early lalu Advanced CI",
        badge: "Bebas Premi Sejak Awal",
        outcome:
          "Santunan cair sejak stadium awal, langsung bebas bayar premi, dan sisa UP tetap melindungi jika berkembang ke stadium lanjut.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "flexi-ci": {
    productId: "flexi-ci",
    personaTitle: "Ibu Clara (34 thn) — Pemegang Polis SmartLink",
    personaDetail: "Menginginkan proteksi penyakit kritis terlengkap (168 kondisi) yang cair cepat tanpa masa tunggu bertahan hidup.",
    premiumLabel: "Contoh Tambahan Biaya Rider",
    premiumAmount: "± Rp 550.000 / bulan",
    paymentSummary: "Rider pada polis PAYDI (Plan Platinum · 168 Kondisi)",
    coverageSummary: "Hingga 168 kondisi (Early–Catastrophic), total UP s.d. 150%, 0 hari survival period",
    benefitMetrics: [
      {
        label: "Jumlah Kondisi Dijamin",
        value: "168 Kondisi CI",
        sub: "Early, Intermediate, Advanced, Catastrophic",
        accent: "rose",
      },
      {
        label: "Total Maksimum Klaim",
        value: "Hingga 150% UP",
        sub: "Contoh UP Rp 1 M → s.d. Rp 1,5 M",
        accent: "emerald",
      },
      {
        label: "Survival Period",
        value: "0 Hari (Tanpa Tunggu)",
        sub: "Langsung klaim pasca diagnosis",
        accent: "blue",
      },
      {
        label: "Opsi Kanker Tambahan",
        value: "Power Reset & Continuous",
        sub: "Tidak memotong UP utama",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Multi-Stage Klaim Flexi CI (UP Rp 1 Miliar)",
    timeline: [
      {
        phase: "Polis Aktif + 90 Hari",
        ageOrPeriod: "Usia 34 thn",
        title: "Proteksi 168 Kondisi Siap Melindungi",
        description:
          "Setelah masa tunggu standar 90 hari, seluruh 168 kondisi dari stadium awal hingga catastrophic aktif hingga usia 100.",
        amountHighlight: "UP Flexi CI: Rp 1 Miliar",
        tone: "start",
      },
      {
        phase: "Klaim Tahap 1 (Early CI)",
        ageOrPeriod: "Mis. Karsinoma In Situ",
        title: "Cair 50% UP di Stadium Awal (Tanpa Survival Period)",
        description:
          "Dana tunai Rp 500 Juta langsung cair begitu diagnosis tegak untuk pengganti penghasilan & biaya pemulihan.",
        amountHighlight: "Cair Rp 500 Juta (50%)",
        tone: "claim",
      },
      {
        phase: "Klaim Tahap 2 (Advanced CI)",
        ageOrPeriod: "Jika Kondisi Berlanjut",
        title: "Cair Sisa 50% UP Utama",
        description:
          "Jika penyakit berlanjut ke stadium lanjut atau muncul sakit kritis lain, sisa 50% (Rp 500 Juta) cair tanpa memotong UP Jiwa dasar.",
        amountHighlight: "Cair +Rp 500 Juta (Total 100%)",
        tone: "claim",
      },
      {
        phase: "Tahap Catastrophic / Add-On",
        ageOrPeriod: "Kondisi Sangat Berat",
        title: "Tambahan Manfaat hingga Total 150% UP",
        description:
          "Pada kondisi catastrophic (atau manfaat opsional kanker seperti Power Reset), total santunan dapat mencapai Rp 1,5 Miliar.",
        amountHighlight: "Total Cair s.d. Rp 1,5 Miliar (150%)",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Kanker Stadium Awal (Early)",
        badge: "Cair Cepat Tanpa Tunggu",
        outcome:
          "Tidak harus menunggu stadium akhir; Rp 500 Juta langsung cair agar nasabah bisa fokus sembuh tanpa stres cicilan.",
        tone: "risk",
      },
      {
        title: "Skenario Proteksi Hingga Usia 100 Tahun",
        badge: "Usia Masuk s.d. 70 thn",
        outcome:
          "Melindungi jangka panjang termasuk usia pensiun ketika risiko penyakit degeneratif meningkat tajam.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "ci-100": {
    productId: "ci-100",
    personaTitle: "Pak Arif (36 thn) — Pemegang Polis Jiwa SmartLink",
    personaDetail: "Menambahkan rider 100 kondisi penyakit kritis yang tidak mengurangi Uang Pertanggungan warisan keluarga.",
    premiumLabel: "Contoh Tambahan Biaya Rider",
    premiumAmount: "± Rp 420.000 / bulan",
    paymentSummary: "Rider pada polis jiwa dasar Allianz (UP CI Rp 500 Juta)",
    coverageSummary: "100 kondisi CI (Early–Catastrophic) + manfaat angioplasti, tanpa potong UP Jiwa",
    benefitMetrics: [
      {
        label: "Cakupan Kondisi",
        value: "100 Kondisi CI",
        sub: "Early, Intermediate, Advanced",
        accent: "rose",
      },
      {
        label: "UP Rider CI 100",
        value: "Rp 500.000.000",
        sub: "Terpisah dari UP Jiwa dasar",
        accent: "blue",
      },
      {
        label: "Manfaat Angioplasti",
        value: "Ekstra 10% UP",
        sub: "Hingga batas ketentuan polis",
        accent: "amber",
      },
      {
        label: "Dampak ke UP Warisan",
        value: "0% Pemotongan",
        sub: "UP Jiwa tetap utuh 100%",
        accent: "emerald",
      },
    ],
    timelineTitle: "Timeline Klaim CI 100 Tanpa Memotong UP Jiwa",
    timeline: [
      {
        phase: "Polis Aktif",
        ageOrPeriod: "UP Jiwa Rp 1 M + CI Rp 500 Jt",
        title: "Dua Kantong Dana Terpisah",
        description:
          "Polis memiliki 2 proteksi terpisah: Rp 1 Miliar untuk warisan keluarga dan Rp 500 Juta khusus untuk dana sakit kritis.",
        amountHighlight: "Jiwa Rp 1 M | CI Rp 500 Jt",
        tone: "start",
      },
      {
        phase: "Tindakan Angioplasti",
        ageOrPeriod: "Mis. Pasang Ring Jantung",
        title: "Tambahan Manfaat Angioplasti",
        description:
          "Saat menjalani pemasangan ring jantung (angioplasti), manfaat tambahan cair sesuai ketentuan polis.",
        amountHighlight: "Cair Tambahan Angioplasti",
        tone: "claim",
      },
      {
        phase: "Terdiagnosis Advanced CI",
        ageOrPeriod: "Mis. Stroke / Serangan Jantung",
        title: "Cair 100% UP CI 100 (Rp 500 Juta)",
        description:
          "Santunan tunai Rp 500 Juta dibayarkan penuh untuk biaya hidup & rehabilitasi selama tidak bisa bekerja.",
        amountHighlight: "Cair Rp 500 Juta Tunai",
        tone: "claim",
      },
      {
        phase: "Status Polis Jiwa Dasar",
        ageOrPeriod: "Pasca Klaim CI",
        title: "UP Warisan Keluarga Tetap Utuh Rp 1 Miliar",
        description:
          "Meski CI 100 sudah diklaim penuh, Uang Pertanggungan jiwa dasar Rp 1 Miliar tetap utuh bagi ahli waris.",
        amountHighlight: "UP Jiwa Tetap Rp 1 Miliar",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Klaim Penyakit Kritis",
        badge: "Standalone Rider",
        outcome:
          "Nasabah menerima uang tunai Rp 500 Juta tanpa mengorbankan hak warisan Rp 1 Miliar untuk anak dan pasangan.",
        tone: "risk",
      },
      {
        title: "Skenario Multi-Tahap",
        badge: "100 Kondisi",
        outcome:
          "Klaim bisa diajukan mulai tahap awal (Early/Intermediate) sehingga penanganan medis dapat dilakukan sedini mungkin.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smartmed-cancer": {
    productId: "smartmed-cancer",
    personaTitle: "Ibu Melisa (37 thn) — Punya Riwayat Keluarga Kanker",
    personaDetail: "Ingin rider khusus biaya medis kanker menyeluruh (termasuk gizi, psikolog & cashless luar negeri).",
    premiumLabel: "Contoh Tambahan Biaya Rider",
    premiumAmount: "± Rp 380.000 / bulan",
    paymentSummary: "Rider khusus kanker pada polis Allianz (Usia masuk s.d. 60 thn)",
    coverageSummary: "Biaya diagnostik, terapi medis/tradisional, konseling gizi & psikologis, cashless global (non-AS)",
    benefitMetrics: [
      {
        label: "Fokus Perlindungan",
        value: "Khusus Kanker",
        sub: "Diagnostik hingga pemulihan",
        accent: "rose",
      },
      {
        label: "Wilayah Cashless",
        value: "Seluruh Dunia*",
        sub: "Kecuali Amerika Serikat",
        accent: "blue",
      },
      {
        label: "Terapi Pendukung",
        value: "Gizi & Psikologis",
        sub: "Plus pengobatan tradisional diakui",
        accent: "emerald",
      },
      {
        label: "Masa Perlindungan",
        value: "Hingga Usia 75 thn",
        sub: "Usia masuk 1 bln – 60 thn",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Pendampingan Penuh SmartMed Cancer",
    timeline: [
      {
        phase: "Fase Diagnostik",
        ageOrPeriod: "Deteksi & Biopsi",
        title: "Penggantian Biaya Pemeriksaan Diagnostik",
        description:
          "Biaya biopsi, PET-Scan, dan pemeriksaan patologi untuk memastikan jenis & stadium kanker ditanggung sesuai plan.",
        amountHighlight: "Diagnostik Ter-cover",
        tone: "start",
      },
      {
        phase: "Fase Pengobatan Utama",
        ageOrPeriod: "Operasi / Kemo / Radioterapi",
        title: "Cashless di RS Kanker Dalam & Luar Negeri",
        description:
          "Perawatan kemoterapi, imunoterapi, dan radioterapi dapat dilakukan secara cashless di jaringan Allianz-AdMedika (termasuk Singapura/Malaysia).",
        amountHighlight: "Cashless Global (Non-AS)",
        tone: "claim",
      },
      {
        phase: "Fase Pendampingan Holistik",
        ageOrPeriod: "Selama Terapi",
        title: "Konseling Psikologis, Gizi & Terapi Tradisional",
        description:
          "Menanggung sesi konsultasi ahli gizi onkologi, konseling psikologis pasien, hingga terapi tradisional yang diakui.",
        amountHighlight: "Dukungan Fisik & Mental",
        tone: "milestone",
      },
      {
        phase: "Fase Pemulihan",
        ageOrPeriod: "Pasca Terapi",
        title: "Rawat Jalan Lanjutan & Monitoring",
        description:
          "Kontrol rutin pasca terapi dan obat-obatan pemulihan tetap dilindungi sesuai ketentuan plan hingga usia 75 tahun.",
        amountHighlight: "Kontrol Pasca Terapi Dijamin",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Terapi Kanker Jangka Panjang",
        badge: "Hemat Limit Kesehatan Utama",
        outcome:
          "Biaya kanker yang bisa mencapai ratusan juta hingga miliaran ditanggung khusus oleh SmartMed Cancer secara holistik.",
        tone: "risk",
      },
      {
        title: "Skenario Berobat ke RS Kanker Luar Negeri",
        badge: "Allianz-AdMedika Global",
        outcome:
          "Kemudahan cashless di pusat kanker unggulan Asia/Eropa (kecuali AS) dengan pendampingan gizi & psikolog.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== ASURANSI SYARIAH ====================
  "allisya-legacymax": {
    productId: "allisya-legacymax",
    personaTitle: "Pak Ust. Salman (38 thn) — Pengusaha Muslim",
    personaDetail: "Ingin mewariskan dana pasti sesuai syariah sekaligus menunaikan wakaf amal jariyah.",
    premiumLabel: "Contoh Kontribusi Berkala",
    premiumAmount: "Rp 2.200.000 / bulan",
    paymentSummary: "Kontribusi 10 tahun (Total ± Rp 264 Juta) · Akad Tabarru' & Wakalah",
    coverageSummary: "Proteksi hingga usia 120 tahun + Booster Santunan + Fitur Wakaf",
    benefitMetrics: [
      {
        label: "Santunan Asuransi Awal",
        value: "Rp 1.000.000.000",
        sub: "Prinsip Syariah murni",
        accent: "teal",
      },
      {
        label: "Porsi Wakaf (Opsional s.d. 45%)",
        value: "Rp 450.000.000",
        sub: "Disalurkan ke Nazhir resmi",
        accent: "emerald",
      },
      {
        label: "Hak Keluarga / Ahli Waris",
        value: "Rp 550.000.000+",
        sub: "Plus Booster Santunan Asuransi",
        accent: "blue",
      },
      {
        label: "Masa Kepesertaan",
        value: "Hingga Usia 120 thn",
        sub: "Ada Manfaat Hidup di akhir masa",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Warisan & Wakaf AlliSya LegacyMax",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 38 thn",
        title: "Akad Syariah & Ikrar Wakaf",
        description:
          "Peserta menandatangani akad Tabarru' (tolong-menolong) dan dapat langsung menetapkan alokasi wakaf hingga 45% santunan ke lembaga Nazhir resmi.",
        amountHighlight: "Kontribusi Rp 2,2 Jt/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-2 – ke-10",
        ageOrPeriod: "Usia 39–48 thn",
        title: "Booster Santunan Asuransi & Selesai Bayar",
        description:
          "Santunan asuransi bertumbuh dengan fitur Booster berkala. Di akhir tahun ke-10, pembayaran kontribusi selesai.",
        amountHighlight: "Selesai Setor · Proteksi Jalan",
        tone: "payment",
      },
      {
        phase: "Ketika Terjadi Risiko",
        ageOrPeriod: "Hingga Usia 120 thn",
        title: "Santunan Cair untuk Keluarga & Wakaf Jariyah",
        description:
          "Misal 55% cair langsung untuk kesejahteraan keluarga dan 45% disalurkan sebagai wakaf produktif atas nama peserta.",
        amountHighlight: "Keluarga + Amal Jariyah",
        tone: "claim",
      },
      {
        phase: "Akhir Masa Kepesertaan",
        ageOrPeriod: "Usia 120 thn",
        title: "Manfaat Hidup (Dwiguna Syariah)",
        description:
          "Apabila peserta masih hidup hingga akhir masa kepesertaan, Manfaat Hidup dibayarkan sesuai ketentuan polis.",
        amountHighlight: "100% Santunan + Booster",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Mewariskan Harta + Pahala Jariyah",
        badge: "Fitur Wakaf Syariah",
        outcome:
          "Dengan kontribusi bertahap Rp 264 Juta, peserta meninggalkan Rp 550 Jt+ untuk keluarga dan Rp 450 Jt wakaf abadi.",
        tone: "positive",
      },
      {
        title: "Skenario Risiko di Awal Kepesertaan",
        badge: "Tolong-Menolong Tabarru'",
        outcome:
          "Meskipun baru menyetor beberapa tahun, seluruh Santunan Asuransi Rp 1 Miliar langsung dibayarkan penuh.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allisya-protection-life": {
    productId: "allisya-protection-life",
    personaTitle: "Keluarga Pak Ridwan (32 thn) — Profesional Muslim",
    personaDetail: "Ingin proteksi lengkap (Jiwa + Kartu RS + CI) dalam satu polis berbasis subdana 100% syariah.",
    premiumLabel: "Contoh Kontribusi Berkala",
    premiumAmount: "Rp 1.500.000 / bulan",
    paymentSummary: "Rp 18 Juta / tahun · Diawasi Dewan Pengawas Syariah (DPS)",
    coverageSummary: "Santunan jiwa hingga usia 100 thn + investasi syariah + rider syariah",
    benefitMetrics: [
      {
        label: "Santunan Asuransi Jiwa",
        value: "Rp 750.000.000",
        sub: "+ Nilai Investasi Syariah",
        accent: "teal",
      },
      {
        label: "Instrumen Subdana",
        value: "100% Halal (DPS)",
        sub: "Bebas riba, gharar & maysir",
        accent: "emerald",
      },
      {
        label: "Rider Syariah",
        value: "RS, CI & Payor",
        sub: "Terintegrasi dalam 1 polis",
        accent: "blue",
      },
      {
        label: "Masa Kepesertaan",
        value: "Hingga Usia 100 thn",
        sub: "Potensi surplus underwriting",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi & Investasi AlliSya Protection Life",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 32 thn",
        title: "Kepesertaan Syariah & Proteksi Keluarga Aktif",
        description:
          "Kontribusi dikelola melalui Dana Tabarru' (tolong-menolong antar peserta) dan Dana Investasi pada efek syariah.",
        amountHighlight: "Kontribusi Rp 1,5 Jt/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-3",
        ageOrPeriod: "Usia 35 thn",
        title: "Skenario Klaim Rider Kesehatan Syariah",
        description:
          "Jika anggota keluarga dirawat inap, rider kesehatan syariah menanggung tagihan RS secara cashless tanpa mengganggu santunan jiwa.",
        amountHighlight: "Klaim RS Cashless Syariah",
        tone: "claim",
      },
      {
        phase: "Tahun ke-10",
        ageOrPeriod: "Usia 42 thn",
        title: "Pertumbuhan Nilai Dana Investasi Syariah",
        description:
          "Dana investasi di subdana saham/pendapatan tetap syariah berkembang mengikuti pasar syariah dan bisa di-switching gratis sesuai ketentuan.",
        amountHighlight: "Nilai Investasi Syariah Terbentuk",
        tone: "milestone",
      },
      {
        phase: "Risiko / Usia 100",
        ageOrPeriod: "Masa Perlindungan",
        title: "Santunan Asuransi + Nilai Investasi",
        description:
          "Saat terjadi risiko meninggal dunia, ahli waris menerima Rp 750 Juta + seluruh nilai investasi syariah yang terbentuk.",
        amountHighlight: "Rp 750 Jt + Saldo Investasi",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Ketenangan Finansial & Spiritual",
        badge: "Prinsip Sharing Risk",
        outcome:
          "Seluruh dana ditempatkan di instrumen halal berlabel syariah yang diawasi Dewan Pengawas Syariah MUI.",
        tone: "positive",
      },
      {
        title: "Skenario Risiko Meninggal Dunia / Sakit",
        badge: "One-Stop Syariah",
        outcome:
          "Keluarga terlindungi secara menyeluruh dari tagihan RS hingga santunan jiwa dalam satu polis syariah.",
        tone: "risk",
      },
    ],
    disclaimer:
      "AlliSya Protection Life merupakan produk PAYDI syariah; kinerja nilai investasi mengikuti pergerakan subdana syariah dan tidak dijamin.",
  },

  "allisya-flexi-medical": {
    productId: "allisya-flexi-medical",
    personaTitle: "Ibu Aisyah (29 thn) — Dokter / Karyawan",
    personaDetail: "Mencari kartu kesehatan murni syariah tanpa unit link, fleksibel, dengan fitur Flexi Benefit.",
    premiumLabel: "Contoh Kontribusi Kesehatan Murni",
    premiumAmount: "Rp 590.000 / bulan",
    paymentSummary: "± Rp 7,08 Juta / tahun · Iuran Tabarru' & Ujrah transparan",
    coverageSummary: "Rawat inap & bedah cashless syariah + Flexi Benefit & konsultasi online",
    benefitMetrics: [
      {
        label: "Limit Tahunan Medis",
        value: "Rp 10 Miliar / thn",
        sub: "As-charged sesuai plan",
        accent: "teal",
      },
      {
        label: "Kamar Perawatan",
        value: "1 Bed (Private)",
        sub: "Cashless jaringan RS rekanan",
        accent: "emerald",
      },
      {
        label: "Flexi Benefit",
        value: "Hingga 20%",
        sub: "Apresiasi saat tidak ada klaim",
        accent: "blue",
      },
      {
        label: "Pengelolaan Dana",
        value: "Akad Syariah",
        sub: "Tabarru' & Ujrah transparan",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline AlliSya Flexi Medical (Standalone Syariah)",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Polis Terbit",
        title: "Kartu Kesehatan Syariah Aktif",
        description:
          "Perlindungan rawat inap akibat kecelakaan langsung aktif; konsultasi kesehatan online tersedia di aplikasi.",
        amountHighlight: "Kontribusi Rp 590 Rb/bln",
        tone: "start",
      },
      {
        phase: "Hari ke-31",
        ageOrPeriod: "Pasca Masa Tunggu",
        title: "Perlindungan Penyakit Umum Aktif Penuh",
        description:
          "Rawat inap akibat penyakit infeksi, demam berdarah, hingga pembedahan darurat ditanggung sesuai tagihan.",
        amountHighlight: "Limit Rp 10 Miliar / thn",
        tone: "milestone",
      },
      {
        phase: "Akhir Tahun ke-1",
        ageOrPeriod: "Jika Tidak Ada Klaim",
        title: "Bonus Flexi Benefit hingga 20%",
        description:
          "Apabila sehat sepanjang tahun, peserta memperoleh manfaat Flexi Benefit yang bisa dimanfaatkan sesuai ketentuan.",
        amountHighlight: "Apresiasi s.d. 20%",
        tone: "maturity",
      },
      {
        phase: "Skenario Rawat Inap",
        ageOrPeriod: "Tahun ke-2",
        title: "Klaim Cashless Tanpa Menguras Tabungan",
        description:
          "Tagihan rawat inap dan tindakan operasi Rp 55 Juta langsung dibayarkan dari Dana Tabarru' peserta Allianz Syariah.",
        amountHighlight: "RS Rp 55 Jt → Peserta Rp 0",
        tone: "claim",
      },
    ],
    scenarios: [
      {
        title: "Skenario Tetap Sehat",
        badge: "Bernilai Tolong-Menolong",
        outcome:
          "Iuran Tabarru' membantu sesama peserta yang sedang sakit (bernilai sedekah/ta'awun) sekaligus mendapat Flexi Benefit.",
        tone: "positive",
      },
      {
        title: "Skenario Rawat Inap Mendadak",
        badge: "Cashless As-Charged",
        outcome:
          "Biaya kamar 1 bed, dokter, dan operasi dibayar sesuai tagihan hingga limit miliaran per tahun.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allisya-care-premier-plus": {
    productId: "allisya-care-premier-plus",
    personaTitle: "Pak Firdaus (40 thn) — Kepala Keluarga",
    personaDetail: "Mengutamakan perlindungan kesehatan syariah komprehensif dengan jaringan cashless luas.",
    premiumLabel: "Contoh Kontribusi Tahunan",
    premiumAmount: "Rp 1.050.000 / bulan",
    paymentSummary: "± Rp 12,6 Juta / tahun (Standalone Kesehatan Syariah)",
    coverageSummary: "Rawat inap, pembedahan & perawatan penyakit serius berbasis syariah",
    benefitMetrics: [
      {
        label: "Manfaat Rawat Inap",
        value: "Komprehensif",
        sub: "Kamar, ICU & tindakan bedah",
        accent: "teal",
      },
      {
        label: "Perawatan Khusus",
        value: "Kanker & Dialisis",
        sub: "Sesuai plan kepesertaan",
        accent: "rose",
      },
      {
        label: "Sistem Klaim",
        value: "Cashless Luas",
        sub: "RS rekanan Allianz Indonesia",
        accent: "emerald",
      },
      {
        label: "Prinsip Pengelolaan",
        value: "Tabarru' & Ujrah",
        sub: "Sesuai Fatwa DSN-MUI",
        accent: "blue",
      },
    ],
    timelineTitle: "Timeline Proteksi AlliSya Care Premier Plus",
    timeline: [
      {
        phase: "Pendaftaran",
        ageOrPeriod: "Usia 40 thn",
        title: "Pemilihan Plan & Penerbitan Kartu",
        description:
          "Peserta memilih tingkatan plan kamar & wilayah sesuai kebutuhan keluarga dengan akad syariah yang transparan.",
        amountHighlight: "Kontribusi Rp 1,05 Jt/bln",
        tone: "start",
      },
      {
        phase: "Masa Pertanggungan",
        ageOrPeriod: "Rawat Inap & Bedah",
        title: "Klaim Cashless di RS Rekanan",
        description:
          "Cukup menunjukkan kartu kepesertaan saat masuk RS; biaya kamar, obat, dan tindakan operasi dibayarkan langsung.",
        amountHighlight: "Cashless Tanpa Ribet",
        tone: "claim",
      },
      {
        phase: "Perawatan Penyakit Serius",
        ageOrPeriod: "Jika Dibutuhkan",
        title: "Perlindungan Terapi Berkelanjutan",
        description:
          "Mendukung pembiayaan perawatan medis intensif maupun terapi lanjutan sesuai tabel manfaat polis.",
        amountHighlight: "Biaya Terapi Ter-cover",
        tone: "milestone",
      },
      {
        phase: "Perpanjangan Tahunan",
        ageOrPeriod: "Tahunan",
        title: "Evaluasi & Potensi Surplus Underwriting",
        description:
          "Pengelolaan Dana Tabarru' diaudit berkala; apabila terjadi surplus underwriting, dibagikan sesuai ketentuan syariah.",
        amountHighlight: "Transparan & Sesuai Syariah",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Rawat Inap Keluarga",
        badge: "Cashless Syariah",
        outcome:
          "Tagihan RS langsung ditanggung tanpa perlu khawatir unsur riba dalam pengelolaan dana asuransi.",
        tone: "risk",
      },
      {
        title: "Skenario Manfaat Sosial Ta'awun",
        badge: "Prinsip Syariah",
        outcome:
          "Peserta merasa tenang secara finansial dan spiritual karena pengelolaan sesuai kaidah DSN-MUI.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allisya-ci-hasanah": {
    productId: "allisya-ci-hasanah",
    personaTitle: "Pak Yusuf (36 thn) — Karyawan & Tulang Punggung Keluarga",
    personaDetail: "Ingin menjaga nafkah keluarga jika terdiagnosis sakit kritis dengan produk syariah tradisional + Hasanah Booster.",
    premiumLabel: "Contoh Kontribusi Tradisional Syariah",
    premiumAmount: "Rp 950.000 / bulan",
    paymentSummary: "Rp 11,4 Juta / tahun · Fokus kepastian santunan sakit kritis",
    coverageSummary: "Santunan tunai penyakit kritis + Hasanah Booster + opsi wakaf",
    benefitMetrics: [
      {
        label: "Santunan Sakit Kritis",
        value: "Rp 500.000.000",
        sub: "Cair tunai saat terdiagnosis",
        accent: "teal",
      },
      {
        label: "Hasanah Booster",
        value: "Ekstra Santunan",
        sub: "Optimalkan nilai manfaat",
        accent: "emerald",
      },
      {
        label: "Opsi Kebaikan / Wakaf",
        value: "Tersedia",
        sub: "Sesuai prinsip syariah",
        accent: "blue",
      },
      {
        label: "Struktur Produk",
        value: "Tradisional Syariah",
        sub: "Tanpa fluktuasi unit link",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi Nafkah AlliSya CI Hasanah",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 36 thn",
        title: "Ikhtiar Proteksi Nafkah Dimulai",
        description:
          "Kontribusi rutin Rp 950 Rb/bulan mengunci santunan penyakit kritis syariah tanpa terpengaruh naik-turun pasar saham.",
        amountHighlight: "Kontribusi Rp 950 Rb/bln",
        tone: "start",
      },
      {
        phase: "Masa Pertanggungan",
        ageOrPeriod: "Fitur Hasanah Booster",
        title: "Optimasi Nilai Santunan Asuransi",
        description:
          "Fitur Hasanah Booster memperkuat nilai santunan sehingga daya beli dana darurat sakit kritis tetap terjaga.",
        amountHighlight: "Santunan + Hasanah Booster",
        tone: "milestone",
      },
      {
        phase: "Skenario Terdiagnosis CI",
        ageOrPeriod: "Mis. Tahun ke-6 (Usia 42)",
        title: "Santunan Tunai Cair Menjaga Nafkah Keluarga",
        description:
          "Saat terdiagnosis penyakit kritis yang dijamin, santunan Rp 500 Juta+ cair tunai untuk biaya hidup keluarga selama 2–3 tahun pemulihan.",
        amountHighlight: "Cair Rp 500 Juta+ Tunai",
        tone: "claim",
      },
      {
        phase: "Opsi Wakaf / Manfaat Jiwa",
        ageOrPeriod: "Sesuai Ketentuan Polis",
        title: "Kebaikan Berkelanjutan untuk Keluarga & Sesama",
        description:
          "Polis juga dapat dikombinasikan dengan niat wakaf sesuai ketentuan Allianz Syariah.",
        amountHighlight: "Proteksi & Amal Kebaikan",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Sakit Kritis di Usia Produktif",
        badge: "Income Replacement Syariah",
        outcome:
          "Penghasilan yang berhenti sementara langsung digantikan oleh santunan tunai Rp 500 Juta+ agar cicilan & sekolah anak aman.",
        tone: "risk",
      },
      {
        title: "Skenario Memilih Produk Tradisional Syariah",
        badge: "Pasti & Halal",
        outcome:
          "Kontribusi terukur dan seluruh pengelolaan mengikuti prinsip syariah tanpa risiko investasi pasar.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-tasbih": {
    productId: "allianz-tasbih",
    personaTitle: "Pak Ahmad & Ibu Fatimah (35 thn) — Rencana Ibadah Haji/Umrah",
    personaDetail: "Ingin mempersiapkan dana keberangkatan ibadah secara disiplin sekaligus proteksi jiwa syariah.",
    premiumLabel: "Contoh Kontribusi Perencanaan Ibadah",
    premiumAmount: "Rp 1.000.000 / bulan",
    paymentSummary: "Rp 12 Juta / tahun selama 5–10 tahun (terencana)",
    coverageSummary: "Akumulasi dana ibadah haji/umrah + santunan jiwa syariah",
    benefitMetrics: [
      {
        label: "Target Dana Ibadah",
        value: "± Rp 75 – Rp 120 Jt",
        sub: "Tercapai bertahap sesuai rencana",
        accent: "teal",
      },
      {
        label: "Santunan Jiwa Syariah",
        value: "Rp 200.000.000+",
        sub: "Jika terjadi risiko di jalan",
        accent: "emerald",
      },
      {
        label: "Badal Haji / Ahli Waris",
        value: "Niat Tetap Terjaga",
        sub: "Dana santunan bisa untuk badal",
        accent: "blue",
      },
      {
        label: "Prinsip Pengelolaan",
        value: "100% Syariah",
        sub: "Akad tolong-menolong",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Perencanaan Ibadah Allianz Tasbih",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Mulai Niat & Akad",
        title: "Disiplin Menyisihkan Dana Ibadah",
        description:
          "Peserta mulai menyisihkan Rp 1 Juta/bulan secara otomatis untuk rencana haji/umrah sekaligus terlindungi santunan jiwa.",
        amountHighlight: "Setor Rp 1 Jt/bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-5",
        ageOrPeriod: "Evaluasi Dana",
        title: "Akumulasi Dana Mendekati Target",
        description:
          "Dana terkumpul terpisah dari rekening harian sehingga tidak terpakai untuk kebutuhan konsumtif.",
        amountHighlight: "Dana Ibadah Terkumpul Disiplin",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-8 / Jatuh Tempo",
        ageOrPeriod: "Waktunya Berangkat",
        title: "Pencairan Dana Pelunasan Haji / Umrah",
        description:
          "Manfaat polis dicairkan untuk pelunasan biaya perjalanan ibadah haji/umrah bersama keluarga.",
        amountHighlight: "Siap Pelunasan Ibadah",
        tone: "maturity",
      },
      {
        phase: "Jika Terjadi Risiko",
        ageOrPeriod: "Sebelum Berangkat",
        title: "Santunan Jiwa Syariah Cair ke Keluarga",
        description:
          "Jika Allah memanggil lebih dulu, santunan jiwa syariah cair ke keluarga (dapat digunakan untuk badal haji & nafkah).",
        amountHighlight: "Santunan Cair ke Ahli Waris",
        tone: "claim",
      },
    ],
    scenarios: [
      {
        title: "Skenario Sehat Hingga Jadwal Berangkat",
        badge: "Ibadah Terwujud",
        outcome:
          "Dana pelunasan haji/umrah siap tepat waktu tanpa mengganggu tabungan operasional keluarga.",
        tone: "positive",
      },
      {
        title: "Skenario Terjadi Risiko Sebelum Berangkat",
        badge: "Proteksi Niat Mulia",
        outcome:
          "Keluarga menerima santunan jiwa syariah untuk keberlangsungan hidup dan pelaksanaan badal ibadah.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allisya-cerdas": {
    productId: "allisya-cerdas",
    personaTitle: "Pak Reza & Ibu Dini (31 thn) — Anak Usia 2 Tahun",
    personaDetail: "Menyiapkan dana kuliah anak 16 tahun lagi dengan proteksi syariah jika orang tua mengalami risiko.",
    premiumLabel: "Contoh Kontribusi Dana Pendidikan",
    premiumAmount: "Rp 1.200.000 / bulan",
    paymentSummary: "Rp 14,4 Juta / tahun hingga anak masuk perguruan tinggi",
    coverageSummary: "Perencanaan dana pendidikan syariah + proteksi keberlanjutan biaya sekolah",
    benefitMetrics: [
      {
        label: "Horizon Pendidikan",
        value: "15 – 16 Tahun",
        sub: "Dari usia anak 2 thn → 18 thn",
        accent: "teal",
      },
      {
        label: "Target Akumulasi Dana",
        value: "Rp 250 – Rp 350 Jt*",
        sub: "Ilustrasi dana masuk kuliah",
        accent: "emerald",
      },
      {
        label: "Proteksi Orang Tua",
        value: "Santunan + Payor",
        sub: "Kuliah anak tetap aman",
        accent: "blue",
      },
      {
        label: "Pengelolaan Syariah",
        value: "Halal & Diawasi DPS",
        sub: "Instrumen syariah",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Dana Pendidikan Anak AlliSya Cerdas",
    timeline: [
      {
        phase: "Anak Usia 2 thn",
        ageOrPeriod: "Tahun ke-1",
        title: "Mulai Pos Khusus Pendidikan Anak",
        description:
          "Orang tua mulai menyisihkan Rp 1,2 Juta/bulan agar inflasi biaya kuliah (10%/thn) dapat diantisipasi sejak dini.",
        amountHighlight: "Kontribusi Rp 1,2 Jt/bln",
        tone: "start",
      },
      {
        phase: "Anak Usia 12 thn (SMP)",
        ageOrPeriod: "Tahun ke-10",
        title: "Akumulasi Dana Pendidikan Bertumbuh",
        description:
          "Dana terus terakumulasi di instrumen syariah. Jika orang tua mengalami risiko di sini, proteksi memastikan biaya sekolah tidak putus.",
        amountHighlight: "Dana Terproteksi Syariah",
        tone: "milestone",
      },
      {
        phase: "Anak Usia 18 thn (Kuliah)",
        ageOrPeriod: "Tahun ke-16",
        title: "Pencairan Dana Masuk Perguruan Tinggi",
        description:
          "Dana yang terkumpul siap digunakan untuk uang pangkal dan biaya kuliah anak sesuai rencana orang tua.",
        amountHighlight: "Siap Dana Kuliah Anak",
        tone: "maturity",
      },
      {
        phase: "Skenario Risiko Orang Tua",
        ageOrPeriod: "Kapan Saja",
        title: "Masa Depan Sekolah Anak Tetap Terjaga",
        description:
          "Apabila terjadi risiko pada pencari nafkah, manfaat asuransi syariah menjaga keberlangsungan dana pendidikan anak.",
        amountHighlight: "Santunan Pendidikan Cair",
        tone: "claim",
      },
    ],
    scenarios: [
      {
        title: "Skenario Orang Tua Sehat & Lancar",
        badge: "Target Kuliah Tercapai",
        outcome:
          "Saat anak berusia 18 tahun, dana kuliah sudah tersedia tanpa perlu meminjam atau menjual aset rumah.",
        tone: "positive",
      },
      {
        title: "Skenario Pencari Nafkah Mengalami Risiko",
        badge: "Jaminan Keberlanjutan",
        outcome:
          "Berbeda dengan tabungan bank biasa, proteksi asuransi memastikan cita-cita pendidikan anak tetap terwujud.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "payung-keluarga-syariah": {
    productId: "payung-keluarga-syariah",
    personaTitle: "Pak Slamet (35 thn) — Pekerja Mandiri / UMKM Mikro",
    personaDetail: "Baru pertama kali memiliki asuransi, mencari proteksi dasar syariah dengan kontribusi sangat ringan.",
    premiumLabel: "Contoh Kontribusi Mikro Syariah",
    premiumAmount: "Rp 50.000 / tahun",
    paymentSummary: "Sangat terjangkau (± Rp 4.200 / bulan) · Proses cepat & mudah",
    coverageSummary: "Santunan dasar meninggal dunia sesuai ketentuan polis mikro syariah",
    benefitMetrics: [
      {
        label: "Kontribusi Tahunan",
        value: "Mulai Rp 50.000",
        sub: "Sekali bayar untuk 1 tahun",
        accent: "teal",
      },
      {
        label: "Santunan Meninggal (Sakit)",
        value: "Rp 5.000.000",
        sub: "Ilustrasi plan mikro dasar",
        accent: "blue",
      },
      {
        label: "Santunan Kecelakaan",
        value: "Hingga Rp 25.000.000",
        sub: "Sesuai ketentuan plan mikro",
        accent: "emerald",
      },
      {
        label: "Syarat Kepesertaan",
        value: "Tanpa MCU",
        sub: "Cukup KTP & data singkat",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Simpel Payung Keluarga Syariah",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Pendaftaran Cepat",
        title: "Aktivasi Sertifikat Mikro Syariah",
        description:
          "Dengan kontribusi ringan mulai Rp 50 Ribu/tahun, peserta langsung terdaftar dalam program tolong-menolong mikro syariah.",
        amountHighlight: "Kontribusi Rp 50 Rb / thn",
        tone: "start",
      },
      {
        phase: "Bulan ke-1 – ke-12",
        ageOrPeriod: "Masa Perlindungan 1 Tahun",
        title: "Proteksi 24 Jam Sepanjang Tahun",
        description:
          "Peserta terlindungi dari risiko meninggal dunia akibat kecelakaan maupun sakit sesuai ketentuan sertifikat.",
        amountHighlight: "Santunan s.d. Rp 25 Juta",
        tone: "milestone",
      },
      {
        phase: "Jika Terjadi Risiko",
        ageOrPeriod: "Klaim Sederhana",
        title: "Santunan Cair Membantu Keluarga Ditinggalkan",
        description:
          "Santunan tunai membantu biaya pemakaman dan pegangan darurat keluarga tanpa membebani hutang.",
        amountHighlight: "Cair ke Ahli Waris",
        tone: "claim",
      },
      {
        phase: "Akhir Tahun ke-1",
        ageOrPeriod: "Perpanjangan / Upgrade",
        title: "Perpanjang atau Upgrade ke Proteksi Lebih Besar",
        description:
          "Setelah teredukasi manfaat asuransi, peserta dapat memperpanjang atau naik kelas ke polis jiwa/kesehatan lebih lengkap.",
        amountHighlight: "Pintu Masuk Literasi Asuransi",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Keluarga Baru Kenal Asuransi",
        badge: "Super Terjangkau",
        outcome:
          "Dengan biaya setara 2 gelas kopi per tahun, keluarga sudah punya payung finansial darurat berbasis syariah.",
        tone: "positive",
      },
      {
        title: "Skenario Risiko Kecelakaan Kerja/Jalan",
        badge: "Leverage Tinggi",
        outcome:
          "Kontribusi puluhan ribu dapat menghasilkan santunan hingga puluhan juta bagi keluarga yang ditinggalkan.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== ASURANSI TAMBAHAN (RIDER) ====================
  "payor-benefit": {
    productId: "payor-benefit",
    personaTitle: "Pak Bintang (36 thn) — Pembayar Premi Polis Anak (Usia 4 thn)",
    personaDetail: "Memastikan polis kesehatan & pendidikan anak tetap dibayar Allianz jika ayah sakit kritis / meninggal.",
    premiumLabel: "Contoh Biaya Rider Payor",
    premiumAmount: "± Rp 180.000 / bulan",
    paymentSummary: "Tambahan kecil untuk mengamankan premi polis utama Rp 1,5 Jt/bln",
    coverageSummary: "Allianz menabung/membayar premi polis hingga anak usia dewasa/polis sesuai ketentuan",
    benefitMetrics: [
      {
        label: "Premi Polis Yang Diamankan",
        value: "Rp 18.000.000 / thn",
        sub: "Diambil alih oleh Allianz",
        accent: "indigo",
      },
      {
        label: "Pemicu Pembebasan Premi",
        value: "Meninggal / TPD / CI",
        sub: "Tersedia hingga Payor Early CI",
        accent: "rose",
      },
      {
        label: "Potensi Total Premi Dibayarkan",
        value: "Hingga Rp 300+ Juta",
        sub: "Jika risiko terjadi di awal",
        accent: "emerald",
      },
      {
        label: "Status Polis Anak/Pasangan",
        value: "Tetap 100% Aktif",
        sub: "Kartu RS & dana terus berjalan",
        accent: "blue",
      },
    ],
    timelineTitle: "Timeline Cara Kerja Payor Benefit (Polis Anak)",
    timeline: [
      {
        phase: "Anak Usia 4 thn",
        ageOrPeriod: "Tahun ke-1",
        title: "Ayah Membayar Polis Anak + Rider Payor",
        description:
          "Ayah menyetor premi polis anak Rp 1,5 Jt/bulan dan menambahkan Rider Payor (± Rp 180 Rb/bln) sebagai 'asuransi atas premi'.",
        amountHighlight: "Biaya Rider ± Rp 180 Rb/bln",
        tone: "start",
      },
      {
        phase: "Anak Usia 7 thn (Risiko Terjadi)",
        ageOrPeriod: "Tahun ke-3",
        title: "Ayah Terdiagnosis Penyakit Kritis / Meninggal",
        description:
          "Klaim Payor Benefit disetujui! Ibu tidak perlu lagi memikirkan setoran premi bulanan polis anak.",
        amountHighlight: "Kewajiban Bayar Keluarga = Rp 0",
        tone: "claim",
      },
      {
        phase: "Anak Usia 8 – 25 thn",
        ageOrPeriod: "18 Tahun Ditanggung Allianz",
        title: "Allianz Mengambil Alih Pembayaran Premi Rutin",
        description:
          "Setiap tahun Allianz menyetorkan Rp 18 Juta ke polis anak (total ± Rp 324 Juta selama 18 tahun) secara otomatis.",
        amountHighlight: "Allianz Bayar Rp 18 Jt/thn",
        tone: "milestone",
      },
      {
        phase: "Anak Dewasa",
        ageOrPeriod: "Usia 25 thn",
        title: "Polis & Nilai Investasi Anak Tetap Utuh",
        description:
          "Kartu kesehatan anak tidak pernah putus selama masa pertumbuhan dan dana masa depannya tetap terbentuk.",
        amountHighlight: "Polis Anak 100% Selamat",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Tanpa Rider Payor",
        badge: "Risiko Polis Lapse",
        outcome:
          "Jika ayah berhenti bekerja karena sakit kritis, keluarga sering terpaksa menutup polis anak tepat saat paling dibutuhkan.",
        tone: "risk",
      },
      {
        title: "Skenario Dengan Rider Payor Benefit",
        badge: "Auto-Pilot Oleh Allianz",
        outcome:
          "Allianz otomatis menggantikan posisi ayah sebagai pembayar premi hingga anak mandiri sesuai ketentuan polis.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "addb-rider": {
    productId: "addb-rider",
    personaTitle: "Pak Anton (33 thn) — Sales Manager Mobilitas Tinggi",
    personaDetail: "Sering menyetir antar kota dan perjalanan dinas; menambah proteksi kecelakaan berbiaya sangat murah.",
    premiumLabel: "Contoh Biaya Rider ADDB",
    premiumAmount: "± Rp 120.000 / bulan",
    paymentSummary: "Biaya rider ringan untuk ekstra UP Kecelakaan Rp 1 Miliar",
    coverageSummary: "Tambahan 100% UP jika meninggal kecelakaan + santunan cacat kecelakaan",
    benefitMetrics: [
      {
        label: "UP Jiwa Dasar",
        value: "Rp 1.000.000.000",
        sub: "Dari polis utama",
        accent: "blue",
      },
      {
        label: "Ekstra UP ADDB",
        value: "+Rp 1.000.000.000",
        sub: "Total Rp 2 Miliar jika kecelakaan",
        accent: "rose",
      },
      {
        label: "Cacat Tetap Sebagian",
        value: "Persentase Tabel UP",
        sub: "Cair tunai sesuai derajat cacat",
        accent: "amber",
      },
      {
        label: "Efisiensi Biaya",
        value: "Sangat Ekonomis",
        sub: "Melipatgandakan santunan",
        accent: "emerald",
      },
    ],
    timelineTitle: "Timeline Proteksi Ganda Rider ADDB",
    timeline: [
      {
        phase: "Polis Aktif",
        ageOrPeriod: "Hari ke-1",
        title: "Proteksi Kecelakaan Langsung Aktif Tanpa Masa Tunggu",
        description:
          "Rider ADDB aktif sejak hari pertama polis diterbitkan, melipatgandakan santunan jiwa khusus risiko kecelakaan.",
        amountHighlight: "Tambahan UP +Rp 1 Miliar",
        tone: "start",
      },
      {
        phase: "Skenario A: Cacat Sebagian",
        ageOrPeriod: "Kecelakaan Lalu Lintas",
        title: "Santunan Tunai Sesuai Tabel Cacat",
        description:
          "Jika mengalami kehilangan fungsi anggota tubuh akibat kecelakaan, persentase UP (mis. 50% = Rp 500 Juta) langsung cair.",
        amountHighlight: "Cair Sesuai % Tabel Cacat",
        tone: "claim",
      },
      {
        phase: "Skenario B: Meninggal Kecelakaan",
        ageOrPeriod: "Risiko Fatal",
        title: "Double Indemnity (UP Dasar + UP ADDB)",
        description:
          "Ahli waris menerima UP Jiwa Dasar Rp 1 Miliar + UP ADDB Rp 1 Miliar = Total Rp 2 Miliar tunai.",
        amountHighlight: "Total Cair Rp 2 Miliar",
        tone: "claim",
      },
      {
        phase: "Sepanjang Masa Kerja",
        ageOrPeriod: "Hingga Usia 65 thn",
        title: "Perlindungan 24 Jam di Mana Saja",
        description:
          "Melindungi baik saat berkendara pribadi, perjalanan dinas, maupun aktivitas harian 24 jam.",
        amountHighlight: "Aktif 24 Jam Nonstop",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Meninggal Akibat Kecelakaan",
        badge: "Santunan 2x Lipat",
        outcome:
          "Dengan tambahan biaya rider kecil, keluarga menerima total Rp 2 Miliar (UP Dasar + UP ADDB).",
        tone: "risk",
      },
      {
        title: "Skenario Pekerja Lapangan / Mobilitas Tinggi",
        badge: "Value for Money",
        outcome:
          "Cara paling hemat untuk menaikkan nilai proteksi jiwa pada usia produktif yang aktif di jalan raya.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "tpd-rider": {
    productId: "tpd-rider",
    personaTitle: "Pak Kevin (35 thn) — Dokter Bedah / Profesional",
    personaDetail: "Mengamankan risiko kehilangan kemampuan bekerja permanen akibat sakit berat maupun kecelakaan.",
    premiumLabel: "Contoh Biaya Rider TPD",
    premiumAmount: "± Rp 150.000 / bulan",
    paymentSummary: "Rider pada polis jiwa dasar (UP TPD Rp 1 Miliar)",
    coverageSummary: "Santunan 100% UP jika mengalami cacat tetap total (sakit atau kecelakaan)",
    benefitMetrics: [
      {
        label: "Santunan Cacat Tetap Total",
        value: "Rp 1.000.000.000",
        sub: "100% UP cair saat masih hidup",
        accent: "rose",
      },
      {
        label: "Penyebab yang Dijamin",
        value: "Sakit & Kecelakaan",
        sub: "Bukan hanya kecelakaan saja",
        accent: "blue",
      },
      {
        label: "Fungsi Dana",
        value: "Pengganti Penghasilan",
        sub: "Biaya hidup & perawatan jangka panjang",
        accent: "emerald",
      },
      {
        label: "Struktur Rider",
        value: "Accelerated / Tambahan",
        sub: "Sesuai desain polis",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Proteksi Cacat Tetap Total (TPD)",
    timeline: [
      {
        phase: "Polis Aktif",
        ageOrPeriod: "Usia 35 thn",
        title: "Proteksi Kemampuan Bekerja Aktif",
        description:
          "Rider TPD melindungi aset terbesar seorang profesional: kemampuan tubuh untuk menghasilkan penghasilan.",
        amountHighlight: "UP TPD: Rp 1 Miliar",
        tone: "start",
      },
      {
        phase: "Terjadi Risiko (Sakit/Kecelakaan)",
        ageOrPeriod: "Mis. Kelumpuhan / Kehilangan Penglihatan",
        title: "Evaluasi Medis Cacat Tetap Total",
        description:
          "Dokter menyatakan kondisi cacat tetap total (tidak mampu bekerja mencari nafkah secara permanen selama 6 bulan berturut-turut sesuai polis).",
        amountHighlight: "Verifikasi Medis TPD",
        tone: "milestone",
      },
      {
        phase: "Pencairan Manfaat",
        ageOrPeriod: "Saat Masih Hidup",
        title: "Santunan 100% UP Cair Tunai (Rp 1 Miliar)",
        description:
          "Dana Rp 1 Miliar cair saat Tertanggung masih hidup untuk membiayai perawat, modifikasi rumah, dan kebutuhan hidup keluarga.",
        amountHighlight: "Cair Rp 1 Miliar Tunai",
        tone: "claim",
      },
      {
        phase: "Keberlanjutan Ekonomi",
        ageOrPeriod: "Pasca Klaim",
        title: "Keluarga Terhindar dari Krisis Finansial",
        description:
          "Biaya hidup yang tetap berjalan meski penghasilan berhenti telah tertopang oleh dana santunan TPD.",
        amountHighlight: "Aset Keluarga Aman",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Hidup Tapi Tidak Bisa Bekerja Lagi",
        badge: "Risiko Lebih Berat Dari Meninggal",
        outcome:
          "Penghasilan berhenti sementara biaya makan & perawat bertambah; TPD mencairkan Rp 1 Miliar saat nasabah masih hidup.",
        tone: "risk",
      },
      {
        title: "Skenario Perlindungan Profesi Khusus",
        badge: "Wajib untuk Pencari Nafkah",
        outcome:
          "Sangat krusial bagi dokter, arsitek, pengusaha, dan karyawan yang pendapatannya bergantung pada kerja aktif.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== ASURANSI UMUM (ALLIANZ UTAMA) ====================
  travelpro: {
    productId: "travelpro",
    personaTitle: "Keluarga Pak Rio (4 Orang) — Liburan ke Jepang 10 Hari",
    personaDetail: "Membutuhkan jaminan medis cashless luar negeri, delay pesawat, dan kehilangan bagasi.",
    premiumLabel: "Contoh Premi Single Trip (10 Hari)",
    premiumAmount: "± Rp 850.000 / keluarga",
    paymentSummary: "± Rp 212 Rb per orang untuk 10 hari (Plan Superior Asia)",
    coverageSummary: "Medis darurat luar negeri cashless, delay pesawat, bagasi & syarat Visa Schengen",
    benefitMetrics: [
      {
        label: "Biaya Medis Luar Negeri",
        value: "Hingga Rp 2,5 Miliar",
        sub: "Cashless via Allianz Assistance",
        accent: "emerald",
      },
      {
        label: "Delay Penerbangan",
        value: "Mulai dari 4 Jam",
        sub: "Kompensasi tunai per blok jam",
        accent: "blue",
      },
      {
        label: "Bagasi & Pembatalan",
        value: "Hingga Rp 30 – 50 Jt",
        sub: "Kerusakan/hilang & batal trip",
        accent: "amber",
      },
      {
        label: "Standar Visa",
        value: "Sah Visa Schengen",
        sub: "Polis terbit instan (e-policy)",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Perlindungan Perjalanan TravelPRO (10 Hari)",
    timeline: [
      {
        phase: "H-14 Sebelum Berangkat",
        ageOrPeriod: "Beli Polis Online",
        title: "Proteksi Pembatalan Perjalanan Langsung Aktif",
        description:
          "Jika anggota keluarga mendadak sakit berat sebelum berangkat, biaya tiket/hotel non-refundable dapat diklaim sesuai ketentuan.",
        amountHighlight: "Premi ± Rp 850 Rb (4 org)",
        tone: "start",
      },
      {
        phase: "Hari ke-1 (Transit)",
        ageOrPeriod: "Pesawat Delay 6 Jam",
        title: "Kompensasi Keterlambatan Penerbangan",
        description:
          "Cukup simpan surat keterangan delay dari maskapai; kompensasi penundaan penerbangan (mulai 4 jam) langsung bisa diklaim.",
        amountHighlight: "Kompensasi Delay Pesawat",
        tone: "milestone",
      },
      {
        phase: "Hari ke-5 (Di Tokyo)",
        ageOrPeriod: "Anak Demam Tinggi / Rawat Inap",
        title: "Biaya RS Luar Negeri Rp 75 Juta Ditanggung",
        description:
          "Hubungi hotline 24 jam Allianz Assistance; biaya UGD & rawat inap 2 malam di Jepang dibayar sesuai polis tanpa menguras kartu kredit.",
        amountHighlight: "Medis LN Rp 75 Jt Ter-cover",
        tone: "claim",
      },
      {
        phase: "Pulang ke Indonesia",
        ageOrPeriod: "Selesai Liburan",
        title: "Klaim Mudah via Portal Digital",
        description:
          "Dokumen delay/bagasi diajukan online dan dana penggantian ditransfer langsung ke rekening nasabah.",
        amountHighlight: "Liburan Tenang & Aman",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Sakit / Kecelakaan di Luar Negeri",
        badge: "Biaya RS LN Sangat Mahal",
        outcome:
          "Biaya rumah sakit di Jepang/Eropa yang mencapai puluhan hingga ratusan juta ditanggung hingga miliaran rupiah.",
        tone: "risk",
      },
      {
        title: "Skenario Frequent Flyer (Annual TravelPRO)",
        badge: "Opsi Tahunan Hemat",
        outcome:
          "Jika bepergian >3x setahun, Annual TravelPRO lebih hemat dan otomatis melindungi setiap perjalanan sepanjang tahun.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-mobilku": {
    productId: "allianz-mobilku",
    personaTitle: "Pak Bagas — Pemilik SUV Keluarga Rp 350 Juta (Jakarta)",
    personaDetail: "Memilih perlindungan Comprehensive (All Risk) + perluasan Banjir, Gempa & TJH Pihak Ketiga.",
    premiumLabel: "Contoh Premi Tahunan (Comprehensive)",
    premiumAmount: "± Rp 7.800.000 / tahun",
    paymentSummary: "± Rp 650 Rb / bulan (All Risk + Banjir + TJH III Rp 50 Juta)",
    coverageSummary: "Kerusakan sebagian/total + layanan darurat 24 jam Allianz RodA",
    benefitMetrics: [
      {
        label: "Nilai Pertanggungan Mobil",
        value: "Rp 350.000.000",
        sub: "Sesuai harga pasar kendaraan",
        accent: "blue",
      },
      {
        label: "Perluasan Banjir & Gempa",
        value: "Aktif",
        sub: "Aman saat musim hujan kota besar",
        accent: "emerald",
      },
      {
        label: "TJH Pihak Ketiga (TJH III)",
        value: "Hingga Rp 50.000.000",
        sub: "Jika menabrak mobil orang lain",
        accent: "rose",
      },
      {
        label: "Allianz RodA 24 Jam",
        value: "Derek & Darurat",
        sub: "Plus santunan taksi saat perbaikan",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi Kendaraan Allianz MobilKu",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Survei & Polis Aktif",
        title: "Mobil Terlindungi 1 Tahun Penuh",
        description:
          "Setelah survei foto kendaraan dan polis terbit, mobil otomatis terlindungi di seluruh jaringan bengkel rekanan resmi.",
        amountHighlight: "Premi ± Rp 7,8 Jt / thn",
        tone: "start",
      },
      {
        phase: "Bulan ke-4 (Mogok/Ban Pecah)",
        ageOrPeriod: "Darurat di Tol",
        title: "Bantuan Darurat 24 Jam Allianz RodA",
        description:
          "Telepon call center Allianz RodA untuk layanan derek (towing), jumper aki, atau ganti ban darurat 24 jam.",
        amountHighlight: "Layanan Derek 24 Jam",
        tone: "milestone",
      },
      {
        phase: "Bulan ke-8 (Kecelakaan + TJH III)",
        ageOrPeriod: "Tabrakan Beruntun",
        title: "Perbaikan Bengkel Resmi + Ganti Rugi Mobil Lawan",
        description:
          "Kerusakan mobil sendiri Rp 28 Juta + ganti rugi bumper mobil orang lain Rp 15 Juta ditanggung Allianz (nasabah hanya bayar risiko sendiri/OR Rp 300 Rb/kejadian).",
        amountHighlight: "Allianz Bayar Rp 43 Jt · OR Rp 300 Rb",
        tone: "claim",
      },
      {
        phase: "Bulan ke-11 (Banjir)",
        ageOrPeriod: "Perluasan Banjir",
        title: "Perlindungan Mesin & Interior Terendam Banjir",
        description:
          "Dengan perluasan banjir, biaya overhaul mesin dan perbaikan kelistrikan akibat genangan tinggi tetap dijamin.",
        amountHighlight: "Risiko Banjir Aman",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Tabrakan di Jalan Tol",
        badge: "Comprehensive + TJH III",
        outcome:
          "Biaya perbaikan di bengkel resmi & tuntutan pihak ketiga puluhan juta ditanggung; nasabah hanya bayar OR standar.",
        tone: "risk",
      },
      {
        title: "Skenario Mobil Berusia >5 Tahun (Opsi TLO)",
        badge: "Hemat Premi",
        outcome:
          "Bisa memilih paket Total Loss Only (TLO) dengan premi jauh lebih murah untuk proteksi kehilangan/kerusakan >75%.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "rumahku-plus": {
    productId: "rumahku-plus",
    personaTitle: "Keluarga Ibu Dewi — Rumah Tinggal Nilai Rp 1,5 Miliar",
    personaDetail: "Mengamankan bangunan rumah + isi rumah tangga (elektronik & furnitur) dari kebakaran, pencurian, dan bencana.",
    premiumLabel: "Contoh Premi Tahunan Properti",
    premiumAmount: "± Rp 1.850.000 / tahun",
    paymentSummary: "± Rp 155 Rb / bulan (Sangat kecil dibanding nilai aset Rp 1,8 M)",
    coverageSummary: "Bangunan Rp 1,5 M + Isi Rumah Rp 300 Jt + santunan akomodasi sementara",
    benefitMetrics: [
      {
        label: "Proteksi Bangunan",
        value: "Rp 1.500.000.000",
        sub: "Kebakaran, petir, ledakan, bencana",
        accent: "blue",
      },
      {
        label: "Proteksi Isi Rumah",
        value: "Rp 300.000.000",
        sub: "Perabotan, elektronik & pencurian",
        accent: "emerald",
      },
      {
        label: "Akomodasi Sementara",
        value: "Termasuk",
        sub: "Biaya sewa saat rumah direnovasi",
        accent: "amber",
      },
      {
        label: "Rasio Premi vs Aset",
        value: "± 0,1% / tahun",
        sub: "Biaya minimal, proteksi maksimal",
        accent: "indigo",
      },
    ],
    timelineTitle: "Timeline Perlindungan Aset RumahKu Plus",
    timeline: [
      {
        phase: "Polis Aktif",
        ageOrPeriod: "1 Tahun Pertanggungan",
        title: "Aset Rp 1,8 Miliar Terlindungi dengan Rp 155 Rb/bln",
        description:
          "Bangunan fisik rumah tinggal dan seluruh isi rumah tangga terlindungi dari risiko FLEXAS, pencurian, serta perluasan bencana.",
        amountHighlight: "Premi ± Rp 1,85 Jt / thn",
        tone: "start",
      },
      {
        phase: "Skenario Risiko Korsleting/Kebakaran",
        ageOrPeriod: "Musibah Tak Terduga",
        title: "Kerusakan Bangunan & Perabotan Rp 450 Juta",
        description:
          "Allianz melakukan survei kerugian dan mengganti biaya perbaikan bangunan serta penggantian isi rumah sesuai ketentuan polis.",
        amountHighlight: "Ganti Rugi Rp 450 Juta",
        tone: "claim",
      },
      {
        phase: "Masa Renovasi Rumah",
        ageOrPeriod: "3–6 Bulan Perbaikan",
        title: "Santunan Biaya Akomodasi Sementara",
        description:
          "Selama rumah belum layak huni, keluarga mendapat penggantian biaya tinggal sementara sesuai batas ketentuan polis.",
        amountHighlight: "Biaya Tempat Tinggal Dibantu",
        tone: "milestone",
      },
      {
        phase: "Pasca Pemulihan",
        ageOrPeriod: "Aset Kembali Utuh",
        title: "Tabungan Keluarga Tidak Habis untuk Bangun Ulang",
        description:
          "Aset terbesar keluarga tetap terjaga tanpa perlu berhutang baru untuk renovasi besar.",
        amountHighlight: "Aset Properti Terselamatkan",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Kebakaran atau Pencurian",
        badge: "Leverage 900x+",
        outcome:
          "Premi di bawah Rp 2 Juta/tahun melindungi aset bangunan & isi rumah senilai Rp 1,8 Miliar.",
        tone: "risk",
      },
      {
        title: "Skenario Pemilik Rumah Sewaan / Investasi",
        badge: "Tenang Sewakan Properti",
        outcome:
          "Pemilik properti terlindungi dari risiko kelalaian penyewa seperti korsleting listrik atau kebakaran dapur.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-usahaku": {
    productId: "allianz-usahaku",
    personaTitle: "Pak Jaya — Pemilik Kafe & Ruko UMKM (Aset Rp 1,2 Miliar)",
    personaDetail: "Seluruh modal usaha ada di bangunan ruko, mesin kopi, dan stok barang; butuh proteksi praktis UMKM.",
    premiumLabel: "Contoh Premi Tahunan UMKM",
    premiumAmount: "± Rp 2.900.000 / tahun",
    paymentSummary: "± Rp 240 Rb / bulan (Biaya operasional sangat ringan)",
    coverageSummary: "Bangunan usaha, peralatan/mesin, stok dagangan & risiko gangguan usaha",
    benefitMetrics: [
      {
        label: "Bangunan / Ruko",
        value: "Rp 800.000.000",
        sub: "Kebakaran, petir, ledakan",
        accent: "blue",
      },
      {
        label: "Mesin & Stok Barang",
        value: "Rp 400.000.000",
        sub: "Inventaris & modal dagang",
        accent: "emerald",
      },
      {
        label: "Risiko Pencurian / Rusuh",
        value: "Dapat Diperluas",
        sub: "Sesuai paket UsahaKu",
        accent: "rose",
      },
      {
        label: "Kelangsungan Bisnis",
        value: "Modal Terjaga",
        sub: "Cepat bangkit pasca musibah",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi Bisnis UMKM Allianz UsahaKu",
    timeline: [
      {
        phase: "Polis Aktif",
        ageOrPeriod: "Perlindungan 1 Tahun",
        title: "Ruko, Mesin & Stok Usaha Terproteksi",
        description:
          "Satu polis praktis melindungi aset bangunan, peralatan operasional, dan persediaan barang dagangan UMKM.",
        amountHighlight: "Total Aset Terjamin Rp 1,2 M",
        tone: "start",
      },
      {
        phase: "Skenario Musibah Kebakaran Ruko",
        ageOrPeriod: "Kejadian di Dapur / Ruko Tetangga",
        title: "Kerugian Peralatan & Stok Rp 380 Juta",
        description:
          "Meski musibah berasal dari ruko sebelah, kerusakan bangunan, mesin, dan stok barang tetap diganti sesuai ketentuan polis.",
        amountHighlight: "Ganti Rugi Rp 380 Juta",
        tone: "claim",
      },
      {
        phase: "Fase Pemulihan Bisnis",
        ageOrPeriod: "Buka Usaha Kembali",
        title: "Modal Kerja Terselamatkan",
        description:
          "Pengusaha bisa segera membeli ulang stok dan mesin baru tanpa kehilangan usaha yang telah dibangun bertahun-tahun.",
        amountHighlight: "Bisnis Cepat Beroperasi Lagi",
        tone: "maturity",
      },
      {
        phase: "Evaluasi Tahunan",
        ageOrPeriod: "Saat Bisnis Tumbuh",
        title: "Nilai Pertanggungan Dapat Ditingkatkan",
        description:
          "Setiap tahun saat cabang atau stok barang bertambah, nilai pertanggungan mudah disesuaikan.",
        amountHighlight: "Skalabel Mengikuti Omzet",
        tone: "milestone",
      },
    ],
    scenarios: [
      {
        title: "Skenario Musibah Kebakaran / Pencurian Toko",
        badge: "Lindungi Modal Usaha",
        outcome:
          "Modal yang tertanam di stok & mesin diganti sehingga pengusaha tidak jatuh bangkrut dari nol.",
        tone: "risk",
      },
      {
        title: "Skenario Operasional Aman",
        badge: "Biaya Kecil",
        outcome:
          "Premi setara ± Rp 8.000/hari sangat ringan dibandingkan omzet harian toko/kafe/klinik.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "personal-care": {
    productId: "personal-care",
    personaTitle: "Mas Galih (26 thn) — Teknisi Lapangan / Pengendara Motor",
    personaDetail: "Membutuhkan asuransi kecelakaan diri murni 24 jam dengan premi super ringan.",
    premiumLabel: "Contoh Premi Kecelakaan Diri",
    premiumAmount: "Rp 450.000 / tahun",
    paymentSummary: "± Rp 37.500 / bulan (Proteksi 24 jam di seluruh dunia)",
    coverageSummary: "Santunan meninggal/cacat kecelakaan + biaya medis & santunan rawat inap kecelakaan",
    benefitMetrics: [
      {
        label: "Santunan Meninggal / Cacat",
        value: "Rp 250.000.000",
        sub: "Akibat kecelakaan 24 jam",
        accent: "rose",
      },
      {
        label: "Biaya Medis Kecelakaan",
        value: "Hingga Rp 25.000.000",
        sub: "UGD, rontgen, operasi & obat",
        accent: "emerald",
      },
      {
        label: "Santunan Harian Rawat Inap",
        value: "Rp 500.000 / hari",
        sub: "Pengganti uang makan/harian",
        accent: "blue",
      },
      {
        label: "Wilayah Berlaku",
        value: "24 Jam Seluruh Dunia",
        sub: "Saat kerja maupun libur",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Manfaat Personal Care (Kecelakaan Diri)",
    timeline: [
      {
        phase: "Hari ke-1",
        ageOrPeriod: "Polis Terbit",
        title: "Proteksi 24 Jam Langsung Aktif",
        description:
          "Tanpa masa tunggu penyakit; perlindungan kecelakaan berlaku 24 jam di jalan raya, tempat kerja, maupun saat olahraga.",
        amountHighlight: "Premi Rp 450 Rb / thn",
        tone: "start",
      },
      {
        phase: "Skenario Kecelakaan Ringan–Sedang",
        ageOrPeriod: "Patah Tulang Saat Berkendara",
        title: "Penggantian Biaya Medis + Santunan Harian",
        description:
          "Biaya UGD & operasi Rp 18 Juta diganti hingga limit medis, ditambah santunan tunai Rp 500 Rb/hari selama dirawat inap.",
        amountHighlight: "Medis + Rp 500 Rb/hari",
        tone: "claim",
      },
      {
        phase: "Skenario Kecelakaan Fatal / Cacat Tetap",
        ageOrPeriod: "Risiko Berat",
        title: "Santunan Penuh Rp 250 Juta",
        description:
          "Santunan tunai cair kepada tertanggung (jika cacat tetap) atau ahli waris (jika meninggal dunia akibat kecelakaan).",
        amountHighlight: "Santunan Rp 250 Juta",
        tone: "claim",
      },
      {
        phase: "Perpanjangan Tahunan",
        ageOrPeriod: "Setiap Tahun",
        title: "Proses Perpanjangan Praktis",
        description:
          "Premi tetap sangat terjangkau dan cocok dijadikan proteksi awal sebelum melengkapi asuransi kesehatan menyeluruh.",
        amountHighlight: "Rp 1.250 / hari",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Kecelakaan di Luar Jam Kerja",
        badge: "Lengkapi BPJS TK",
        outcome:
          "BPJS Ketenagakerjaan fokus pada kecelakaan kerja; Personal Care menanggung 24 jam termasuk akhir pekan & liburan.",
        tone: "risk",
      },
      {
        title: "Skenario Budget Pemula",
        badge: "Entry-Level Terbaik",
        outcome:
          "Dengan Rp 37 Ribuan per bulan, pekerja aktif sudah memiliki pegangan biaya medis & santunan kecelakaan.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "marine-cargo": {
    productId: "marine-cargo",
    personaTitle: "PT Logistik Nusantara — Pengiriman Barang Rp 2 Miliar (Laut/Darat)",
    personaDetail: "Distributor alat elektronik yang rutin mengirim barang antar pulau dan ekspor-impor.",
    premiumLabel: "Contoh Premi Per Pengiriman",
    premiumAmount: "± Rp 3.000.000 / shipment",
    paymentSummary: "Ilustrasi rate ± 0,15% dari nilai kargo (Tersedia kontrak Open Policy tahunan)",
    coverageSummary: "Perlindungan barang selama transit darat, laut, udara (Institute Cargo Clauses A/B/C)",
    benefitMetrics: [
      {
        label: "Nilai Kargo Dilindungi",
        value: "Rp 2.000.000.000",
        sub: "Invoice + biaya kirim (CIF+10%)",
        accent: "blue",
      },
      {
        label: "Jalur Pengangkutan",
        value: "Darat, Laut & Udara",
        sub: "Domestik maupun ekspor-impor",
        accent: "emerald",
      },
      {
        label: "Cakupan Risiko (ICC A)",
        value: "All Risks Transit",
        sub: "Kecelakaan, kebakaran, bongkar muat",
        accent: "indigo",
      },
      {
        label: "Skema Polis",
        value: "Single / Open Policy",
        sub: "Efisien untuk pengiriman rutin",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi Pengiriman Marine Cargo",
    timeline: [
      {
        phase: "Sebelum Muat (Gudang Asal)",
        ageOrPeriod: "Deklarasi Shipment",
        title: "Penerbitan Sertifikat Marine Cargo",
        description:
          "Perusahaan mendaftarkan invoice & rute pengiriman. Proteksi mulai aktif sejak barang keluar dari gudang asal (warehouse-to-warehouse).",
        amountHighlight: "Premi ± Rp 3 Jt (0,15%)",
        tone: "start",
      },
      {
        phase: "Selama Transit Laut / Darat",
        ageOrPeriod: "Dalam Perjalanan",
        title: "Barang Terlindungi dari Risiko Kecelakaan & Cuaca",
        description:
          "Menjamin kerusakan/kehilangan akibat kapal karam, truk terguling, kebakaran, hingga kerusakan saat bongkar muat pelabuhan.",
        amountHighlight: "Jaminan Nilai Rp 2 Miliar",
        tone: "milestone",
      },
      {
        phase: "Skenario Kerusakan Kontainer",
        ageOrPeriod: "Saat Bongkar Muat",
        title: "Survei Independen & Ganti Rugi Kerugian",
        description:
          "Jika sebagian kargo senilai Rp 600 Juta rusak parah akibat insiden transit, Allianz mengganti kerugian sesuai ketentuan polis.",
        amountHighlight: "Klaim Ganti Rugi Rp 600 Jt",
        tone: "claim",
      },
      {
        phase: "Tiba di Gudang Tujuan",
        ageOrPeriod: "Serah Terima Aman",
        title: "Cashflow & Profit Margin Perusahaan Terjaga",
        description:
          "Pengiriman selesai aman; untuk eksportir/distributor rutin, skema Open Policy otomatis meng-cover semua jadwal kirim bulanan.",
        amountHighlight: "Supply Chain Aman",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Truk Terguling / Kontainer Jatuh",
        badge: "Lindungi Margin Laba",
        outcome:
          "Kerugian ratusan juta hingga miliaran tidak langsung menghabiskan laba perusahaan satu tahun penuh.",
        tone: "risk",
      },
      {
        title: "Skenario Pengiriman Rutin Bulanan",
        badge: "Open Policy",
        outcome:
          "Kontrak tahunan menyederhanakan administrasi deklarasi dan mendapatkan rate korporasi yang lebih kompetitif.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  // ==================== KUMPULAN & PENSIUN ====================
  "smarthealth-enterprise": {
    productId: "smarthealth-enterprise",
    personaTitle: "PT Kreasi Digital — Startup / UKM dengan 10 Karyawan",
    personaDetail: "Ingin memberikan fasilitas kartu kesehatan cashless karyawan meski tim baru 10 orang (min. 5 peserta).",
    premiumLabel: "Contoh Premi Group Tahunan",
    premiumAmount: "± Rp 3.800.000 / karyawan / thn",
    paymentSummary: "Total perusahaan ± Rp 38 Juta / tahun untuk 10 karyawan (Rawat Inap + Rawat Jalan)",
    coverageSummary: "Rawat inap utama + opsi Rawat Jalan, Gigi, Persalinan, Kacamata + eAZy Med",
    benefitMetrics: [
      {
        label: "Minimum Kepesertaan",
        value: "Mulai 5 Orang",
        sub: "Ramah untuk Startup & UKM",
        accent: "blue",
      },
      {
        label: "Rawat Inap Karyawan",
        value: "Cashless eAZy Med",
        sub: "Kamar Rp 1 Jt / hari (contoh plan)",
        accent: "emerald",
      },
      {
        label: "Add-On Fleksibel",
        value: "RJ, Gigi & Kacamata",
        sub: "Sesuai anggaran HR",
        accent: "indigo",
      },
      {
        label: "Manfaat Bagi Perusahaan",
        value: "Retensi Talenta",
        sub: "Biaya operasional (deductible tax*)",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Implementasi SmartHealth Enterprise (10 Karyawan)",
    timeline: [
      {
        phase: "Bulan ke-1",
        ageOrPeriod: "Onboarding Perusahaan",
        title: "Aktivasi Polis Group & Kartu Digital eAZy Med",
        description:
          "HR mendaftarkan minimal 5 karyawan. Setiap karyawan langsung mendapatkan kartu peserta digital untuk berobat cashless.",
        amountHighlight: "± Rp 316 Rb / org / bln",
        tone: "start",
      },
      {
        phase: "Bulan ke-3",
        ageOrPeriod: "Klaim Rawat Jalan / Gigi",
        title: "Karyawan Berobat Cepat via eAZy Med",
        description:
          "Karyawan menggunakan fasilitas rawat jalan & gigi di klinik rekanan tanpa perlu kasbon atau reimburs manual HR.",
        amountHighlight: "Klaim Digital Praktis",
        tone: "milestone",
      },
      {
        phase: "Bulan ke-7",
        ageOrPeriod: "Karyawan Operasi Rawat Inap",
        title: "Tagihan RS Rp 45 Juta Ditanggung Allianz",
        description:
          "Perusahaan tidak perlu mengeluarkan dana talangan mendadak saat karyawan mengalami sakit berat atau kecelakaan.",
        amountHighlight: "Perusahaan Hemat Rp 45 Jt",
        tone: "claim",
      },
      {
        phase: "Akhir Tahun Polis",
        ageOrPeriod: "Review & Renewal",
        title: "Laporan Utilisasi & Penambahan Karyawan Baru",
        description:
          "HR dapat menambah/mengurangi daftar peserta (endorsement) secara fleksibel seiring pertumbuhan bisnis.",
        amountHighlight: "Retensi Karyawan Meningkat",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario UKM Ingin Bersaing Rekrut Talenta",
        badge: "Min. Hanya 5 Orang",
        outcome:
          "Startup & UKM bisa menawarkan benefit kesehatan setara korporasi besar dengan anggaran sangat terukur.",
        tone: "positive",
      },
      {
        title: "Skenario Karyawan Dirawat Inap Berat",
        badge: "Cashflow Bisnis Aman",
        outcome:
          "Kas perusahaan terlindungi dari biaya bantuan medis tak terduga karena risiko dialihkan ke Allianz.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smarthealth-blue-sapphire-titanium": {
    productId: "smarthealth-blue-sapphire-titanium",
    personaTitle: "PT Maju Bersama — Perusahaan Menengah (50 Karyawan)",
    personaDetail: "Membutuhkan tier plan berbeda untuk Staf (Blue Sapphire) dan Manajer/Direksi (Light Titanium).",
    premiumLabel: "Contoh Premi Group Berjenjang",
    premiumAmount: "Rp 4 Jt – Rp 11 Jt / org / thn",
    paymentSummary: "Disesuaikan per jenjang jabatan agar budget HR optimal",
    coverageSummary: "Paket kesehatan korporasi bertingkat + layanan digital klaim & RS rekanan luas",
    benefitMetrics: [
      {
        label: "Plan Staf (Blue Sapphire)",
        value: "Kamar 2 Bed / Standar",
        sub: "Kompetitif untuk populasi besar",
        accent: "blue",
      },
      {
        label: "Plan Manajer (Light Titanium)",
        value: "Kamar 1 Bed / VIP",
        sub: "Limit tahunan lebih tinggi",
        accent: "indigo",
      },
      {
        label: "Ekosistem Digital",
        value: "eAZy Med & Portal HR",
        sub: "Monitoring klaim transparan",
        accent: "emerald",
      },
      {
        label: "Add-On Lengkap",
        value: "RJ, Gigi, Melahirkan",
        sub: "Dapat dibedakan per level",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Program Kesehatan Korporasi Berjenjang",
    timeline: [
      {
        phase: "Perancangan Plan",
        ageOrPeriod: "Konsultasi HR",
        title: "Segmentasi Plan per Level Jabatan",
        description:
          "Perusahaan membagi 40 Staf di plan Blue Sapphire dan 10 Manajer di plan Light Titanium agar anggaran tepat sasaran.",
        amountHighlight: "Efisiensi Budget HR",
        tone: "start",
      },
      {
        phase: "Pelaksanaan Tahunan",
        ageOrPeriod: "Operasional 12 Bulan",
        title: "Layanan Cashless di Ribuan RS Rekanan",
        description:
          "Karyawan dan keluarga (bila diikutsertakan) menikmati kemudahan klaim non-tunai dan reimbursement digital cepat.",
        amountHighlight: "50+ Karyawan Terlindungi",
        tone: "milestone",
      },
      {
        phase: "Klaim Kasus Besar",
        ageOrPeriod: "Rawat Inap & Operasi",
        title: "Perlindungan Optimal Sesuai Jenjang Plan",
        description:
          "Kasus medis berbiaya tinggi ditangani lancar tanpa mengganggu produktivitas tim HR maupun kas perusahaan.",
        amountHighlight: "Beban Administrasi HR Turun",
        tone: "claim",
      },
      {
        phase: "Evaluasi Tahunan",
        ageOrPeriod: "Laporan Claim Ratio",
        title: "Analitik Klaim & Wellness Karyawan",
        description:
          "Perusahaan menerima ringkasan laporan utilisasi untuk merancang program kesehatan preventif di tahun berikutnya.",
        amountHighlight: "Data-Driven Renewal",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Perusahaan 10–500 Karyawan",
        badge: "Fleksibel per Grade",
        outcome:
          "Struktur benefit adil sesuai jenjang karier dan menjadi nilai tambah besar saat rekrutmen eksekutif.",
        tone: "positive",
      },
      {
        title: "Skenario Efisiensi Tim HR",
        badge: "Digitalisasi Klaim",
        outcome:
          "Proses klaim digital mengurangi tumpukan kuitansi kertas dan mempercepat pencairan reimburse karyawan.",
        tone: "risk",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smartprotection-group-term-life": {
    productId: "smartprotection-group-term-life",
    personaTitle: "PT Karya Mandiri — 25 Karyawan Tetap",
    personaDetail: "Ingin memberikan jaminan santunan jiwa karyawan yang kolektif dan sangat ekonomis.",
    premiumLabel: "Contoh Premi Group Term Life",
    premiumAmount: "± Rp 450.000 / karyawan / thn",
    paymentSummary: "Total perusahaan ± Rp 11,25 Juta / tahun untuk 25 karyawan (UP Rp 100 Jt/org)",
    coverageSummary: "Santunan meninggal dunia (sakit/kecelakaan) + opsi medis kecelakaan",
    benefitMetrics: [
      {
        label: "Santunan Jiwa / Karyawan",
        value: "Rp 100.000.000",
        sub: "Atau kelipatan 12–24x gaji",
        accent: "blue",
      },
      {
        label: "Efisiensi Premi Kolektif",
        value: "± Rp 37,5 Rb / bln",
        sub: "Jauh lebih murah dari polis individu",
        accent: "emerald",
      },
      {
        label: "Opsi Tambahan",
        value: "Medis Kecelakaan & TPD",
        sub: "Bisa dikombinasikan",
        accent: "indigo",
      },
      {
        label: "Perlindungan",
        value: "24 Jam Penuh",
        sub: "Di dalam & luar jam kerja",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline SmartProtection Group Term Life Plus",
    timeline: [
      {
        phase: "Pendaftaran Grup",
        ageOrPeriod: "Min. 5 Peserta",
        title: "Aktivasi Perlindungan Jiwa Kolektif",
        description:
          "Perusahaan mendaftarkan daftar karyawan dengan skema UP tetap (mis. Rp 100 Jt) atau kelipatan gaji bulanan.",
        amountHighlight: "Total UP Grup Rp 2,5 Miliar",
        tone: "start",
      },
      {
        phase: "Masa Pertanggungan",
        ageOrPeriod: "12 Bulan Aktif",
        title: "Ketenangan Bagi Karyawan & Keluarga",
        description:
          "Karyawan bekerja lebih tenang karena mengetahui keluarga mereka terlindungi apabila terjadi risiko tak terduga.",
        amountHighlight: "Premi Hanya ± Rp 11,25 Jt/thn",
        tone: "milestone",
      },
      {
        phase: "Jika Karyawan Mengalami Risiko",
        ageOrPeriod: "Meninggal Dunia",
        title: "Santunan Rp 100 Juta Cair ke Ahli Waris",
        description:
          "Allianz membayarkan santunan jiwa ke ahli waris karyawan; perusahaan tidak terbebani biaya duka cita besar mendadak.",
        amountHighlight: "Cair Rp 100 Juta ke Keluarga",
        tone: "claim",
      },
      {
        phase: "Perpanjangan Tahunan",
        ageOrPeriod: "Renewal Mudah",
        title: "Penyesuaian Data Karyawan Masuk/Keluar",
        description:
          "Daftar peserta mudah diperbarui setiap tahun atau secara prorata mengikuti turnover karyawan.",
        amountHighlight: "Administrasi Sangat Mudah",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Karyawan Meninggal Dunia",
        badge: "Tanggung Jawab Sosial & Kas Aman",
        outcome:
          "Keluarga karyawan menerima santunan layak Rp 100 Juta+ sementara arus kas perusahaan tetap stabil.",
        tone: "risk",
      },
      {
        title: "Skenario Paket Benefit Lengkap",
        badge: "Bundling SmartHealth",
        outcome:
          "Sangat ideal digabungkan dengan SmartHealth Enterprise untuk paket kesejahteraan karyawan yang paripurna.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "smartprotection-group-pa": {
    productId: "smartprotection-group-pa",
    personaTitle: "PT Distribusi Cepat — 30 Teknisi & Kurir Lapangan",
    personaDetail: "Membutuhkan proteksi kecelakaan 24 jam penuh (di dalam & luar jam kerja) melengkapi BPJS TK.",
    premiumLabel: "Contoh Premi Group PA",
    premiumAmount: "± Rp 300.000 / karyawan / thn",
    paymentSummary: "Total ± Rp 9 Juta / tahun untuk 30 karyawan (UP Rp 150 Jt/org)",
    coverageSummary: "Santunan meninggal, cacat tetap & biaya medis kecelakaan 24 jam nonstop",
    benefitMetrics: [
      {
        label: "Santunan Kecelakaan / Org",
        value: "Rp 150.000.000",
        sub: "Meninggal / cacat tetap total",
        accent: "rose",
      },
      {
        label: "Biaya Medis Kecelakaan",
        value: "Hingga Rp 15.000.000",
        sub: "Per kejadian kecelakaan",
        accent: "emerald",
      },
      {
        label: "Jam Perlindungan",
        value: "24 Jam × 7 Hari",
        sub: "Termasuk di luar jam kerja",
        accent: "blue",
      },
      {
        label: "Biaya per Karyawan",
        value: "Rp 25.000 / bulan",
        sub: "Sangat hemat untuk korporasi",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Proteksi 24 Jam SmartProtection Group PA",
    timeline: [
      {
        phase: "Polis Grup Aktif",
        ageOrPeriod: "Hari ke-1",
        title: "30 Karyawan Lapangan Langsung Terlindungi",
        description:
          "Perlindungan berlaku 24 jam penuh — baik saat mengantar barang, di pabrik, maupun saat perjalanan pribadi di akhir pekan.",
        amountHighlight: "Premi Rp 25 Rb / org / bln",
        tone: "start",
      },
      {
        phase: "Kecelakaan Kerja / Luar Kerja",
        ageOrPeriod: "Rawat UGD / Operasi",
        title: "Penggantian Biaya Pengobatan Kecelakaan",
        description:
          "Jika karyawan jatuh dari motor saat libur akhir pekan dan butuh perawatan Rp 12 Juta, biaya medis ditanggung sesuai limit polis.",
        amountHighlight: "Biaya Medis Rp 12 Jt Diganti",
        tone: "claim",
      },
      {
        phase: "Risiko Cacat / Meninggal",
        ageOrPeriod: "Kecelakaan Berat",
        title: "Santunan hingga Rp 150 Juta",
        description:
          "Santunan tunai dibayarkan sesuai persentase cacat atau 100% apabila meninggal dunia akibat kecelakaan.",
        amountHighlight: "Santunan s.d. Rp 150 Juta",
        tone: "claim",
      },
      {
        phase: "Sepanjang Tahun",
        ageOrPeriod: "Melengkapi BPJS TK",
        title: "Tidak Ada Celah Proteksi Karyawan",
        description:
          "Menutup celah risiko di luar jam kerja yang tidak tercakup jaminan kecelakaan kerja standar.",
        amountHighlight: "Proteksi 365 Hari Penuh",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Kecelakaan di Hari Minggu",
        badge: "Keunggulan 24 Jam",
        outcome:
          "Tetap dijamin penuh oleh Allianz meskipun terjadi di luar jam operasional kantor.",
        tone: "risk",
      },
      {
        title: "Skenario Industri Manufaktur / Logistik",
        badge: "Biaya Minim",
        outcome:
          "Memberikan rasa aman tinggi bagi pekerja lapangan dengan anggaran perusahaan hanya Rp 25 Ribu/karyawan/bulan.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "allianz-global-benefits": {
    productId: "allianz-global-benefits",
    personaTitle: "Perusahaan Multinasional — 15 Ekspatriat & Tenaga Global",
    personaDetail: "Membutuhkan standardisasi employee benefit kesehatan & jiwa lintas negara dalam mata uang USD.",
    premiumLabel: "Contoh Premi Internasional",
    premiumAmount: "± USD 2.500 – 5.000 / org / thn",
    paymentSummary: "Multi-currency (USD/EUR) · Jaringan global Allianz",
    coverageSummary: "Kesehatan & jiwa lintas yurisdiksi untuk ekspatriat dan regional talent",
    benefitMetrics: [
      {
        label: "Cakupan Wilayah",
        value: "Multi-Negara / Global",
        sub: "Standar internasional Allianz",
        accent: "blue",
      },
      {
        label: "Mata Uang Polis",
        value: "USD / Multi-Currency",
        sub: "Sesuai kebijakan MNC",
        accent: "emerald",
      },
      {
        label: "Benefit Terpadu",
        value: "Health, Life & Disability",
        sub: "Konsolidasi global pooling",
        accent: "indigo",
      },
      {
        label: "Akses Layanan",
        value: "Global Assistance 24/7",
        sub: "Jaringan RS internasional",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Pengelolaan Allianz Global Benefits",
    timeline: [
      {
        phase: "Desain Regional",
        ageOrPeriod: "Penyelarasan HQ & Cabang",
        title: "Standardisasi Paket Ekspatriat",
        description:
          "Menyelaraskan manfaat kesehatan, jiwa, dan evakuasi medis bagi ekspatriat di Indonesia maupun tenaga Indonesia di luar negeri.",
        amountHighlight: "Standardisasi Global",
        tone: "start",
      },
      {
        phase: "Mobilitas Lintas Negara",
        ageOrPeriod: "Penugasan Cabang",
        title: "Portabilitas Manfaat Tanpa Putus",
        description:
          "Saat eksekutif berpindah negara penugasan, perlindungan tetap berjalan mulus dalam jaringan Allianz Global Benefits.",
        amountHighlight: "Proteksi Lintas Batas",
        tone: "milestone",
      },
      {
        phase: "Klaim Internasional",
        ageOrPeriod: "Berobat di Negara Asal/Tugas",
        title: "Direct Billing RS Internasional",
        description:
          "Perawatan medis di RS internasional ditangani melalui jaringan bantuan medis global 24 jam.",
        amountHighlight: "Layanan Medis Global",
        tone: "claim",
      },
      {
        phase: "Konsolidasi Korporasi",
        ageOrPeriod: "Evaluasi Tahunan",
        title: "Efisiensi Pooling & Tata Kelola Risiko",
        description:
          "Kantor pusat memperoleh visibilitas terpadu atas biaya dan kualitas benefit karyawan di berbagai negara.",
        amountHighlight: "Tata Kelola Multinasional",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Ekspatriat Butuh Perawatan di Negara Asal",
        badge: "Jaringan Global Allianz",
        outcome:
          "Karyawan dapat memilih perawatan di RS rujukan internasional maupun negara asal sesuai cakupan plan.",
        tone: "risk",
      },
      {
        title: "Skenario Perusahaan Ekspansi Regional",
        badge: "Satu Standar Benefit",
        outcome:
          "Memudahkan HR multinasional mengelola kepatuhan & retensi talenta lintas negara lewat satu mitra global.",
        tone: "positive",
      },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },

  "dplk-allianz": {
    productId: "dplk-allianz",
    personaTitle: "Pak Arman (35 thn) — PPIP Individu / Perusahaan PDKP Pesangon",
    personaDetail: "Menyiapkan dana pensiun mandiri (PPIP) atau mendanai kewajiban pesangon perusahaan (PDKP/PSAK 24).",
    premiumLabel: "Contoh Iuran Berkala DPLK",
    premiumAmount: "Rp 1.500.000 / bulan",
    paymentSummary: "Rp 18 Juta / tahun selama 20 tahun (Total iuran Rp 360 Juta)",
    coverageSummary: "Pengelolaan dana pensiun terstruktur diawasi OJK (Pilihan paket IDR & USD)",
    benefitMetrics: [
      {
        label: "Total Iuran (20 Tahun)",
        value: "Rp 360.000.000",
        sub: "Rp 1,5 Jt/bln × 240 bulan",
        accent: "blue",
      },
      {
        label: "Ilustrasi Akumulasi (7%/thn)*",
        value: "± Rp 780 Juta",
        sub: "Efek compounding jangka panjang",
        accent: "emerald",
      },
      {
        label: "Skema Perusahaan (PDKP)",
        value: "Dana Pesangon PSAK 24",
        sub: "Efisiensi pajak & arus kas",
        accent: "indigo",
      },
      {
        label: "Pengawasan",
        value: "Berizin & Diawasi OJK",
        sub: "Paket Pasar Uang / Obligasi / Saham",
        accent: "amber",
      },
    ],
    timelineTitle: "Timeline Akumulasi Dana Pensiun DPLK Allianz (20 Tahun)",
    timeline: [
      {
        phase: "Tahun ke-1",
        ageOrPeriod: "Usia 35 thn",
        title: "Pembukaan Rekening DPLK & Pemilihan Paket Investasi",
        description:
          "Peserta memilih komposisi investasi (Pasar Uang, Pendapatan Tetap, Saham, atau USD) sesuai horizon pensiun 20 tahun.",
        amountHighlight: "Iuran Rp 1,5 Jt / bln",
        tone: "start",
      },
      {
        phase: "Tahun ke-10",
        ageOrPeriod: "Usia 45 thn",
        title: "Pertengahan Jalan — Efek Compounding Mulai Terasa",
        description:
          "Total setor Rp 180 Juta; dengan asumsi imbal hasil moderat 7%/thn, estimasi saldo bertumbuh menjadi ± Rp 260 Juta.",
        amountHighlight: "Estimasi Saldo ± Rp 260 Jt*",
        tone: "milestone",
      },
      {
        phase: "Tahun ke-17",
        ageOrPeriod: "Usia 52 thn",
        title: "Rebalancing ke Aset Lebih Konservatif",
        description:
          "Mendekati usia pensiun, peserta dapat menggeser alokasi ke Pasar Uang / Pendapatan Tetap untuk mengamankan hasil investasi.",
        amountHighlight: "Amankan Dana Jelang Pensiun",
        tone: "payment",
      },
      {
        phase: "Tahun ke-20 (Usia Pensiun 55)",
        ageOrPeriod: "Pencairan Manfaat Pensiun",
        title: "Dana Pensiun Siap Dinikmati / Pembayaran Pesangon",
        description:
          "Estimasi akumulasi ± Rp 780 Juta* (2,1x total iuran) siap dicairkan sesuai regulasi DPLK, atau digunakan perusahaan untuk membayar pesangon karyawan.",
        amountHighlight: "Estimasi Saldo ± Rp 780 Jt*",
        tone: "maturity",
      },
    ],
    scenarios: [
      {
        title: "Skenario Individu (PPIP)",
        badge: "Pensiun Mandiri & Sejahtera",
        outcome:
          "Disiplin menyisihkan Rp 1,5 Jt/bln selama 20 tahun berpotensi membentuk ratusan juta dana hari tua berkat efek compounding.",
        tone: "positive",
      },
      {
        title: "Skenario Perusahaan (PDKP / Pesangon)",
        badge: "Solusi UU Cipta Kerja",
        outcome:
          "Perusahaan tidak kaget saat banyak karyawan pensiun bersamaan; iuran tercatat rapi dan berpotensi mengoptimalkan efisiensi pajak korporasi.",
        tone: "risk",
      },
    ],
    disclaimer:
      "Angka imbal hasil 7%/tahun hanya simulasi matematis untuk edukasi compounding. Imbal hasil aktual DPLK mengikuti kinerja pasar dan tidak dijamin.",
  },
};
