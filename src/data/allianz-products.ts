export type ProductCategory =
  | "Asuransi Jiwa"
  | "Asuransi Kesehatan"
  | "Penyakit Kritis"
  | "Asuransi Syariah"
  | "Asuransi Tambahan (Rider)"
  | "Asuransi Umum"
  | "Kumpulan & Pensiun";

export type ProductType =
  | "Tradisional"
  | "Unit Link (PAYDI)"
  | "Standalone Kesehatan"
  | "Syariah"
  | "Rider"
  | "Asuransi Umum"
  | "Korporasi / DPLK";

export interface AllianzProduct {
  id: string;
  name: string;
  category: ProductCategory;
  type: ProductType;
  entity: "Allianz Life" | "Allianz Syariah" | "Allianz Utama" | "DPLK Allianz";
  tagline: string;
  summary: string;
  keyBenefits: string[];
  highlights: string[];
  eligibility: {
    entryAge?: string;
    coveragePeriod?: string;
    currency?: string;
    paymentTerm?: string;
  };
  targetAudience: string;
  agentPitchTip: string;
  officialUrl: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Asuransi Jiwa",
  "Asuransi Kesehatan",
  "Penyakit Kritis",
  "Asuransi Syariah",
  "Asuransi Tambahan (Rider)",
  "Asuransi Umum",
  "Kumpulan & Pensiun",
];

export const ALLIANZ_PRODUCTS: AllianzProduct[] = [
  // ==================== ASURANSI JIWA ====================
  {
    id: "allianz-legacypro",
    name: "Allianz LegacyPro",
    category: "Asuransi Jiwa",
    type: "Tradisional",
    entity: "Allianz Life",
    tagline: "Asuransi jiwa tradisional untuk proteksi warisan (legacy) keluarga",
    summary:
      "Produk asuransi jiwa tradisional yang dirancang untuk mempersiapkan warisan keluarga secara optimal dengan kepastian Uang Pertanggungan serta fitur Booster Uang Pertanggungan.",
    keyBenefits: [
      "Manfaat Meninggal Dunia sebesar 100% Uang Pertanggungan ditambah Booster Uang Pertanggungan.",
      "Fasilitas Pembebasan Premi Asuransi Dasar sesuai ketentuan polis.",
      "Manfaat Akhir Masa Asuransi jika Tertanggung masih hidup hingga akhir periode pertanggungan.",
    ],
    highlights: [
      "Fokus pada kepastian nilai warisan (wealth transfer) tanpa fluktuasi pasar investasi.",
      "Fleksibilitas pilihan masa pembayaran premi (premi berkala).",
      "Tersedia fitur Booster untuk memaksimalkan nilai Uang Pertanggungan.",
    ],
    eligibility: {
      currency: "IDR / USD (sesuai plan)",
      coveragePeriod: "Perlindungan jangka panjang / seumur hidup (sesuai ketentuan polis)",
      paymentTerm: "Pilihan masa bayar fleksibel",
    },
    targetAudience:
      "Kepala keluarga, pemilik bisnis, dan nasabah yang ingin menyiapkan warisan pasti atau proteksi aset keluarga.",
    agentPitchTip:
      "Tekankan kepastian nilai warisan (non-unit link) dan efisiensi biaya untuk dana waris bebas sengketa.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "smartlink-protection-life",
    name: "SmartLink Protection Life",
    category: "Asuransi Jiwa",
    type: "Unit Link (PAYDI)",
    entity: "Allianz Life",
    tagline: "Proteksi jiwa komprehensif hingga usia 100 tahun dengan pengembangan investasi",
    summary:
      "Produk Asuransi Yang Dikaitkan dengan Investasi (PAYDI / Unit Link) dengan pembayaran premi berkala yang memberikan perlindungan jiwa hingga usia 100 tahun sekaligus potensi nilai investasi.",
    keyBenefits: [
      "Manfaat Meninggal Dunia sebesar Uang Pertanggungan ditambah Nilai Investasi yang terbentuk.",
      "Perlindungan hingga Tertanggung berusia 100 tahun.",
      "Dapat dikombinasikan dengan berbagai asuransi tambahan (rider) kesehatan, penyakit kritis, dan kecelakaan.",
    ],
    highlights: [
      "Pilihan subdana investasi beragam sesuai profil risiko nasabah (konservatif, moderat, agresif).",
      "Fleksibel untuk disesuaikan dengan kebutuhan proteksi keluarga di tiap tahap kehidupan.",
      "Mendukung penambahan rider komprehensif dalam satu polis.",
    ],
    eligibility: {
      coveragePeriod: "Hingga usia 100 tahun",
      currency: "IDR",
      paymentTerm: "Premi Berkala",
    },
    targetAudience:
      "Profesional muda hingga keluarga mapan yang menginginkan proteksi jiwa sekaligus fleksibilitas rider dan investasi.",
    agentPitchTip:
      "Posisikan sebagai solusi one-stop policy yang dapat menampung proteksi jiwa, kesehatan, dan penyakit kritis dalam satu polis.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "smartlink-guard-investa",
    name: "SmartLink Guard Investa",
    category: "Asuransi Jiwa",
    type: "Unit Link (PAYDI)",
    entity: "Allianz Life",
    tagline: "Unit link dengan masa bayar singkat (2–3 tahun) dan kenaikan UP hingga 500%",
    summary:
      "Produk PAYDI dengan masa pembayaran premi singkat (2 atau 3 tahun) yang memberikan perlindungan jiwa jangka panjang hingga usia 100 tahun dengan peningkatan Uang Pertanggungan bertahap.",
    keyBenefits: [
      "Kenaikan Uang Pertanggungan (UP) bertahap sebesar 100% dari UP awal setiap 10 tahun hingga total maksimum 500%.",
      "Masa pembayaran premi singkat (2 tahun atau 3 tahun).",
      "Akses pilihan subdana Rupiah & USD termasuk strategi komoditas emas dan subdana berpotensi pendapatan tunai bulanan.",
    ],
    highlights: [
      "Solusi bagi nasabah yang tidak ingin terikat pembayaran premi jangka panjang.",
      "Proteksi jiwa terus bertumbuh mengikuti inflasi jangka panjang hingga 5x UP awal.",
      "Tersedia opsi subdana pendapatan berkala dan mata uang USD.",
    ],
    eligibility: {
      coveragePeriod: "Hingga usia 100 tahun",
      currency: "IDR & USD",
      paymentTerm: "2 tahun atau 3 tahun",
    },
    targetAudience:
      "Nasabah dengan likuiditas tinggi atau bonus tahunan yang ingin menyelesaikan kewajiban premi dengan cepat.",
    agentPitchTip:
      "Soroti kombinasi bayar singkat 2–3 tahun namun proteksi tetap berjalan hingga usia 100 tahun dengan eskalasi UP hingga 500%.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "smartlink-flexi-account-plus",
    name: "SmartLink Flexi Account Plus",
    category: "Asuransi Jiwa",
    type: "Unit Link (PAYDI)",
    entity: "Allianz Life",
    tagline: "Unit link fleksibel untuk proteksi jiwa dan tujuan keuangan jangka panjang",
    summary:
      "Produk asuransi jiwa yang dikaitkan dengan investasi yang memberikan keleluasaan nasabah dalam mengatur porsi perlindungan jiwa, penempatan dana investasi, serta penambahan manfaat rider.",
    keyBenefits: [
      "Manfaat Meninggal Dunia (Uang Pertanggungan + Nilai Investasi).",
      "Potensi pertumbuhan nilai investasi jangka panjang melalui pilihan subdana Allianz.",
      "Fleksibilitas penambahan rider kesehatan, penyakit kritis, maupun pembebasan premi.",
    ],
    highlights: [
      "Cocok untuk perencanaan dana pendidikan, pensiun, sekaligus proteksi keluarga.",
      "Kemudahan top-up dan penyesuaian alokasi investasi sesuai perubahan profil risiko.",
    ],
    eligibility: {
      coveragePeriod: "Jangka panjang (sesuai ketentuan polis)",
      currency: "IDR",
      paymentTerm: "Premi Berkala",
    },
    targetAudience:
      "Keluarga yang membutuhkan keseimbangan antara proteksi jiwa dan akumulasi dana jangka panjang.",
    agentPitchTip:
      "Gunakan untuk prospek yang memprioritaskan fleksibilitas alokasi dana dan perencanaan tujuan keuangan spesifik.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "allianz-pasti",
    name: "Allianz PASTI",
    category: "Asuransi Jiwa",
    type: "Tradisional",
    entity: "Allianz Life",
    tagline: "Kepastian perlindungan jiwa dan penyakit kritis dengan proses mudah",
    summary:
      "Asuransi jiwa tradisional yang menghadirkan kepastian perlindungan finansial atas risiko meninggal dunia dan penyakit kritis agar kondisi ekonomi keluarga tetap terjaga.",
    keyBenefits: [
      "Kepastian santunan Uang Pertanggungan apabila Tertanggung meninggal dunia.",
      "Perlindungan tambahan terhadap risiko penyakit kritis sesuai ketentuan polis.",
      "Manfaat finansial yang pasti dan terukur sejak awal polis diterbitkan.",
    ],
    highlights: [
      "Premi tetap dan manfaat pasti (tidak bergantung pada kinerja pasar modal).",
      "Proses pengajuan yang sederhana dan mudah dipahami.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Premi Berkala",
    },
    targetAudience:
      "Nasabah pencari asuransi tradisional yang mengutamakan kesederhanaan dan kepastian manfaat.",
    agentPitchTip:
      "Cocok untuk prospek yang masih ragu dengan produk investasi dan menginginkan proteksi pasti dengan premi jelas.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "allianz-future-income",
    name: "Allianz Future Income",
    category: "Asuransi Jiwa",
    type: "Tradisional",
    entity: "Allianz Life",
    tagline: "Perlindungan jiwa tradisional dengan manfaat tunai tahunan yang pasti",
    summary:
      "Produk asuransi jiwa tradisional yang memberikan kepastian proteksi, manfaat tunai tahunan berkala, serta manfaat akhir masa asuransi baik jika Tertanggung meninggal dunia maupun tetap hidup.",
    keyBenefits: [
      "Manfaat tunai tahunan yang dibayarkan secara berkala sesuai jadwal polis.",
      "Manfaat Meninggal Dunia selama masa pertanggungan.",
      "Manfaat Akhir Masa Asuransi apabila Tertanggung hidup hingga akhir periode polis.",
    ],
    highlights: [
      "Membantu menciptakan arus kas (income) tambahan yang pasti di masa depan.",
      "Pilihan masa asuransi fleksibel sesuai target finansial keluarga.",
    ],
    eligibility: {
      currency: "IDR",
      coveragePeriod: "Fleksibel sesuai pilihan masa asuransi",
      paymentTerm: "Premi Berkala",
    },
    targetAudience:
      "Nasabah yang merencanakan dana pendidikan bertahap, dana pensiun pasti, atau passive income tahunan.",
    agentPitchTip:
      "Tonjolkan kepastian manfaat tunai tahunan sebagai pengganti atau penambah arus kas di masa depan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },

  // ==================== ASURANSI KESEHATAN ====================
  {
    id: "allianz-flexi-medical",
    name: "Allianz Flexi Medical Plan",
    category: "Asuransi Kesehatan",
    type: "Standalone Kesehatan",
    entity: "Allianz Life",
    tagline: "Asuransi kesehatan murni fleksibel dengan Flexi Benefit rewards hingga 20%",
    summary:
      "Produk asuransi kesehatan murni (standalone) untuk individu dan keluarga yang memberikan penggantian biaya rawat inap dan pembedahan secara fleksibel dengan fitur bonus tanpa klaim.",
    keyBenefits: [
      "Penggantian biaya rawat inap, pembedahan, serta perawatan medis akibat sakit atau kecelakaan.",
      "Flexi Benefit rewards hingga 20% dari biaya asuransi apabila tidak terjadi klaim.",
      "Fasilitas konsultasi online (termasuk kesehatan mental dan gizi).",
    ],
    highlights: [
      "Asuransi kesehatan standalone (tanpa harus membeli unit link).",
      "Pilihan wilayah pertanggungan dan kelas kamar yang dapat disesuaikan anggaran.",
      "Mendukung sistem cashless di jaringan rumah sakit rekanan.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan / Berkala",
    },
    targetAudience:
      "Individu maupun keluarga yang mencari asuransi kesehatan murni dengan premi efisien dan fitur modern.",
    agentPitchTip:
      "Jual keunggulan standalone (tidak terikat investasi) dan fitur Flexi Benefit rewards saat nasabah tetap sehat.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kesehatan.html",
  },
  {
    id: "allianz-preferred-medical",
    name: "Allianz Preferred Medical (APM)",
    category: "Asuransi Kesehatan",
    type: "Standalone Kesehatan",
    entity: "Allianz Life",
    tagline: "Proteksi kesehatan individu komprehensif dengan tambahan limit penyakit major",
    summary:
      "Program asuransi kesehatan individu komprehensif yang menanggung biaya rawat inap, pembedahan, perawatan darurat, serta memberikan tambahan batas manfaat tahunan saat terdiagnosis kondisi medis tahap lanjut.",
    keyBenefits: [
      "Perlindungan biaya rawat inap dan pembedahan komprehensif.",
      "Tambahan batas manfaat tahunan saat terdiagnosis penyakit major/tahap lanjut.",
      "Fasilitas hemat premi dan perlindungan perawatan darurat.",
    ],
    highlights: [
      "Dirancang untuk memberikan ketenangan menghadapi tagihan rumah sakit besar.",
      "Fleksibel dalam pemilihan plan sesuai kebutuhan perawatan.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Berkala",
    },
    targetAudience:
      "Keluarga dan profesional yang menginginkan perlindungan medis menyeluruh dengan ekstra limit untuk penyakit serius.",
    agentPitchTip:
      "Tekankan fitur tambahan batas manfaat tahunan ketika menghadapi penyakit kritis/tahap lanjut.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kesehatan.html",
  },
  {
    id: "smartmed-premier",
    name: "SmartMed Premier",
    category: "Asuransi Kesehatan",
    type: "Standalone Kesehatan",
    entity: "Allianz Life",
    tagline: "Asuransi kesehatan kelas dunia dengan jangkauan hingga seluruh dunia",
    summary:
      "Program asuransi kesehatan komprehensif premium dengan jangkauan perlindungan hingga seluruh dunia, mencakup perawatan kompleks seperti kemoterapi, hemodialisis, dan evakuasi medis darurat.",
    keyBenefits: [
      "Penggantian biaya rawat inap, bedah, kemoterapi, dan hemodialisis.",
      "Layanan evakuasi medis darurat dan repatriasi.",
      "Termasuk manfaat pemakaman dan jaringan rumah sakit luas.",
    ],
    highlights: [
      "Jangkauan wilayah pertanggungan hingga seluruh dunia (sesuai plan).",
      "Cocok untuk eksekutif, ekspatriat, maupun nasabah yang sering berobat ke luar negeri.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan / Berkala",
    },
    targetAudience:
      "Segmen menengah-atas, eksekutif, dan nasabah yang memprioritaskan akses pengobatan internasional.",
    agentPitchTip:
      "Posisikan sebagai perlindungan medis tier atas untuk akses RS terbaik di dalam maupun luar negeri.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kesehatan.html",
  },
  {
    id: "hscp-premier",
    name: "Hospital & Surgical Care Premier (HSCP)",
    category: "Asuransi Kesehatan",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Rider kesehatan as-charged dengan batasan kamar berdasarkan jumlah bed",
    summary:
      "Asuransi kesehatan tambahan (rider) komprehensif pada polis PAYDI yang mengganti biaya perawatan rumah sakit sesuai tagihan (as charged) dengan standar kamar berbasis jumlah tempat tidur.",
    keyBenefits: [
      "Penggantian biaya medis sesuai tagihan (as charged) berdasarkan plan yang dipilih.",
      "Batas kamar ditentukan oleh jumlah tempat tidur (1 bed atau 2 bed), bukan semata nominal rupiah.",
      "Pilihan wilayah perlindungan mulai dari Indonesia & Malaysia, Asia, hingga Seluruh Dunia.",
    ],
    highlights: [
      "Tersedia pilihan plan berjenjang (Silver, Gold, Platinum, Titanium, dll.).",
      "Melindungi dari risiko inflasi biaya kamar rumah sakit karena berbasis jumlah bed.",
      "Fasilitas cashless di jaringan rumah sakit rekanan Allianz.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar (PAYDI)",
    },
    targetAudience:
      "Pemegang polis SmartLink yang menginginkan proteksi rumah sakit kelas premier dalam satu polis terintegrasi.",
    agentPitchTip:
      "Jelaskan keunggulan sistem 'berdasarkan jumlah bed' agar nasabah paham kamar tetap aman meski tarif RS naik.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kesehatan.html",
  },
  {
    id: "hospital-surgical-care-plus",
    name: "Hospital & Surgical Care+ (HSCP+)",
    category: "Asuransi Kesehatan",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Rider rawat inap, ICU, bedah, kanker, dialisis, dan fisioterapi",
    summary:
      "Asuransi kesehatan tambahan yang memberikan penggantian komprehensif atas biaya rawat inap, ICU, pembedahan, serta manfaat lanjutan seperti perawatan kanker, dialisis, dan fisioterapi.",
    keyBenefits: [
      "Santunan biaya kamar rawat inap, ICU, dan tindakan pembedahan.",
      "Manfaat perawatan kanker, cuci darah (dialisis), dan fisioterapi.",
      "Kemudahan klaim non-tunai (cashless) di rumah sakit rekanan.",
    ],
    highlights: [
      "Melengkapi polis jiwa dasar dengan proteksi rumah sakit yang solid.",
      "Menjangkau kebutuhan perawatan pasca rawat inap dan terapi lanjutan.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar",
    },
    targetAudience:
      "Nasabah polis jiwa Allianz yang ingin menambahkan manfaat rawat inap dan bedah secara praktis.",
    agentPitchTip:
      "Gunakan sebagai pelengkap wajib saat menyusun ilustrasi polis jiwa agar proteksi nasabah tidak timpang.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kesehatan.html",
  },

  // ==================== PENYAKIT KRITIS ====================
  {
    id: "allianz-critical-plus",
    name: "Allianz Critical Plus",
    category: "Penyakit Kritis",
    type: "Tradisional",
    entity: "Allianz Life",
    tagline: "Asuransi penyakit kritis tradisional dengan pengembalian premi 100%",
    summary:
      "Produk asuransi jiwa berjangka (term life) tradisional yang memberikan perlindungan khusus penyakit kritis dari tahap awal hingga lanjutan, disertai fitur pengembalian premi.",
    keyBenefits: [
      "Perlindungan penyakit kritis dari tahap awal (Early CI) hingga tahap lanjut (Advanced CI).",
      "Manfaat Pembebasan Premi Asuransi Dasar apabila terdiagnosis Early CI.",
      "Pengembalian 100% premi asuransi dasar di akhir tahun polis ke-20 atau akhir masa perpanjangan.",
      "Booster Uang Pertanggungan (mis. +50% mulai tahun polis ke-2 dengan syarat autodebet & e-policy).",
    ],
    highlights: [
      "Perpanjangan polis otomatis tanpa medical check-up hingga usia 90 tahun.",
      "Tidak ada uang hangus karena ada fitur pengembalian premi 100%.",
    ],
    eligibility: {
      coveragePeriod: "Perpanjangan otomatis hingga usia 90 tahun",
      currency: "IDR",
      paymentTerm: "Masa asuransi 20 tahun (dapat diperpanjang)",
    },
    targetAudience:
      "Pencari nafkah yang ingin proteksi dana tunai penyakit kritis dengan garansi premi kembali jika tetap sehat.",
    agentPitchTip:
      "Fitur 'premi kembali 100% di tahun ke-20' dan 'bebas premi sejak Early CI' adalah daya tarik terkuat produk ini.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-penyakit-kritis.html",
  },
  {
    id: "flexi-ci",
    name: "Flexi CI",
    category: "Penyakit Kritis",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Rider penyakit kritis hingga 168 kondisi tanpa masa tunggu bertahan hidup",
    summary:
      "Asuransi tambahan (rider) penyakit kritis paling komprehensif dari Allianz yang melindungi hingga 168 kondisi dari tahap awal hingga catastrophic stage tanpa survival period.",
    keyBenefits: [
      "Melindungi hingga 168 kondisi penyakit kritis (Early, Intermediate, Advanced, Catastrophic).",
      "Total Uang Pertanggungan yang dapat dibayarkan hingga 150%.",
      "Pilihan manfaat opsional (Gender Specific Cancer, Power Reset Early Cancer, Continuous Cancer Benefit) tanpa mengurangi UP utama.",
      "Tidak ada masa tunggu bertahan hidup (survival period) setelah diagnosis.",
    ],
    highlights: [
      "Usia masuk sangat luas: mulai 1 bulan hingga 70 tahun.",
      "Masa perlindungan hingga usia 100 tahun.",
      "Plan dapat disesuaikan dengan kebutuhan dan kemampuan premi.",
    ],
    eligibility: {
      entryAge: "1 bulan – 70 tahun",
      coveragePeriod: "Hingga usia 100 tahun",
      currency: "IDR",
    },
    targetAudience:
      "Semua pemegang polis PAYDI yang menginginkan proteksi income replacement penyakit kritis paling lengkap.",
    agentPitchTip:
      "Highlight angka '168 kondisi', 'tanpa survival period', dan fitur Power Reset untuk kanker tahap awal.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-penyakit-kritis.html",
  },
  {
    id: "ci-100",
    name: "CI 100 (Critical Illness 100)",
    category: "Penyakit Kritis",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Rider perlindungan 100 kondisi penyakit kritis tanpa mengurangi UP jiwa dasar",
    summary:
      "Asuransi tambahan yang memberikan santunan tunai apabila Tertanggung terdiagnosis salah satu dari 100 kondisi penyakit kritis dari tahap awal hingga akhir tanpa mengurangi UP dasar.",
    keyBenefits: [
      "Mencakup 100 kondisi penyakit kritis (Early, Intermediate, Advanced, hingga Catastrophic CI).",
      "Tambahan manfaat untuk tindakan medis tertentu seperti angioplasti.",
      "Tidak mengurangi Uang Pertanggungan asuransi jiwa dasar.",
    ],
    highlights: [
      "Perlindungan multi-tahap sehingga klaim bisa diajukan sejak stadium awal.",
      "Menjaga UP warisan tetap utuh meskipun nasabah pernah mengklaim CI.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar",
    },
    targetAudience:
      "Nasabah yang sudah memiliki polis jiwa Allianz dan ingin proteksi penyakit kritis multi-stage.",
    agentPitchTip:
      "Jelaskan bahwa klaim CI 100 bersifat standalone rider (tidak memotong UP jiwa keluarga).",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-penyakit-kritis.html",
  },
  {
    id: "smartmed-cancer",
    name: "SmartMed Cancer",
    category: "Penyakit Kritis",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Rider khusus biaya pengobatan kanker menyeluruh dengan cashless global",
    summary:
      "Asuransi kesehatan tambahan pertama di Indonesia yang dirancang khusus untuk menanggung biaya medis pengobatan kanker secara komprehensif dari diagnostik hingga pemulihan.",
    keyBenefits: [
      "Penggantian biaya pemeriksaan diagnostik, pengobatan medis maupun tradisional yang diakui.",
      "Mencakup konseling psikologis, konsultasi ahli gizi, dan rawat jalan lanjutan.",
      "Fasilitas cashless di jaringan RS Allianz-AdMedika seluruh dunia (kecuali Amerika Serikat).",
    ],
    highlights: [
      "Fokus spesifik pada risiko kanker yang membutuhkan biaya pengobatan jangka panjang.",
      "Usia masuk 1 bulan 1 hari hingga 60 tahun dengan perlindungan hingga usia 75 tahun.",
    ],
    eligibility: {
      entryAge: "1 bulan 1 hari – 60 tahun",
      coveragePeriod: "Hingga usia 75 tahun",
      currency: "IDR",
    },
    targetAudience:
      "Individu dengan riwayat keluarga kanker atau yang ingin proteksi khusus terapi kanker tanpa batas klaim lokal.",
    agentPitchTip:
      "Tekankan bahwa SmartMed Cancer menanggung hingga konseling gizi, psikologis, dan rawat jalan pasca terapi.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-penyakit-kritis.html",
  },

  // ==================== ASURANSI SYARIAH ====================
  {
    id: "allisya-legacymax",
    name: "AlliSya LegacyMax",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Asuransi jiwa dwiguna syariah dengan proteksi hingga usia 120 tahun & fitur wakaf",
    summary:
      "Produk asuransi jiwa dwiguna individu tradisional syariah dengan prinsip tolong-menolong (Dana Tabarru') yang melindungi hingga usia 120 tahun dan mendukung fitur wakaf.",
    keyBenefits: [
      "Manfaat Meninggal Dunia (Santunan Asuransi) hingga peserta berusia 120 tahun.",
      "Manfaat Booster Santunan Asuransi berkala.",
      "Manfaat Hidup di akhir masa kepesertaan serta dukungan fitur Wakaf.",
    ],
    highlights: [
      "Dikelola sesuai prinsip syariah (akad Tabarru' & Wakalah bil Ujrah).",
      "Memungkinkan nasabah meninggalkan warisan sekaligus amal jariyah melalui wakaf.",
    ],
    eligibility: {
      coveragePeriod: "Hingga usia 120 tahun",
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Keluarga Muslim atau nasabah yang mengutamakan perencanaan waris dan wakaf berbasis syariah.",
    agentPitchTip:
      "Gabungkan narasi proteksi keluarga (warisan) dengan pahala berkelanjutan melalui fitur Wakaf.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allisya-protection-life",
    name: "AlliSya Protection Life",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Unit link syariah dengan perlindungan hingga usia 100 tahun dan subdana syariah",
    summary:
      "Produk asuransi jiwa syariah dengan kontribusi berkala yang memberikan perlindungan hingga usia 100 tahun sekaligus potensi investasi pada instrumen subdana syariah.",
    keyBenefits: [
      "Santunan Asuransi jiwa syariah hingga peserta berusia 100 tahun.",
      "Potensi pertumbuhan nilai investasi di subdana berbasis syariah.",
      "Dapat ditambahkan berbagai rider syariah (kesehatan, penyakit kritis, pembebasan kontribusi).",
    ],
    highlights: [
      "Investasi bebas unsur riba, gharar, dan maysir (diawasi Dewan Pengawas Syariah).",
      "Fleksibel untuk proteksi lengkap keluarga dalam satu polis syariah.",
    ],
    eligibility: {
      coveragePeriod: "Hingga usia 100 tahun",
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Nasabah yang mencari proteksi jiwa + investasi + rider lengkap yang 100% sesuai prinsip syariah.",
    agentPitchTip:
      "Jelaskan konsep sharing risk (tolong-menolong antar peserta) serta pilihan subdana syariah yang diawasi DPS.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allisya-flexi-medical",
    name: "AlliSya Flexi Medical",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Asuransi kesehatan murni syariah dengan Flexi Benefit & konsultasi online",
    summary:
      "Asuransi kesehatan individu dan keluarga berbasis syariah (standalone) yang menawarkan penggantian biaya medis fleksibel dengan pengelolaan iuran Tabarru' dan Ujrah.",
    keyBenefits: [
      "Penggantian biaya rawat inap, pembedahan, dan perawatan akibat sakit atau kecelakaan.",
      "Fitur Flexi Benefit (apresiasi saat tidak ada klaim) dan konsultasi kesehatan online.",
      "Pengelolaan dana transparan sesuai prinsip syariah.",
    ],
    highlights: [
      "Alternatif syariah bagi nasabah yang menginginkan kartu kesehatan murni tanpa unit link.",
      "Pilihan plan dan wilayah pertanggungan fleksibel.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Individu dan keluarga yang mencari kartu kesehatan syariah murni yang modern dan terjangkau.",
    agentPitchTip:
      "Cocok untuk prospek yang menginginkan proteksi RS syariah standalone dengan layanan konsultasi digital.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allisya-care-premier-plus",
    name: "AlliSya Care Premier Plus",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Perlindungan kesehatan komprehensif berbasis prinsip syariah",
    summary:
      "Solusi asuransi kesehatan individu syariah yang menyediakan perlindungan biaya rawat inap, pembedahan, hingga perawatan penyakit serius dengan pengelolaan Iuran Tabarru' dan Ujrah.",
    keyBenefits: [
      "Perlindungan biaya rawat inap, tindakan bedah, dan perawatan medis komprehensif.",
      "Pengelolaan kepesertaan berdasarkan akad syariah.",
      "Akses jaringan rumah sakit rekanan luas dengan fasilitas cashless.",
    ],
    highlights: [
      "Memberikan ketenangan batin secara finansial maupun spiritual sesuai kaidah syariah.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Peserta yang memprioritaskan proteksi kesehatan komprehensif berlandaskan prinsip syariah.",
    agentPitchTip:
      "Tekankan transparansi pengelolaan Dana Tabarru' dan manfaat medis yang setara dengan produk konvensional terbaik.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allisya-ci-hasanah",
    name: "AlliSya CI Hasanah",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Proteksi penyakit kritis syariah tradisional dengan Hasanah Booster",
    summary:
      "Produk asuransi jiwa syariah tradisional yang dirancang fleksibel untuk melindungi finansial keluarga dari risiko penyakit kritis di usia produktif dengan fitur Hasanah Booster.",
    keyBenefits: [
      "Santunan tunai saat terdiagnosis kondisi penyakit kritis sesuai ketentuan polis.",
      "Fitur Hasanah Booster untuk mengoptimalkan nilai santunan asuransi.",
      "Opsi fitur kebaikan/wakaf sesuai prinsip syariah.",
    ],
    highlights: [
      "Melindungi pendapatan keluarga di usia produktif secara syariah.",
      "Produk tradisional sehingga manfaat terfokus pada kepastian santunan.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Pekerja dan pengusaha Muslim di usia produktif yang ingin memproteksi penghasilan dari risiko sakit kritis.",
    agentPitchTip:
      "Gunakan konsep 'ikhtiar menjaga nafkah keluarga' saat menawarkan proteksi penyakit kritis syariah.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allianz-tasbih",
    name: "Allianz Tasbih (AlliSya Tasbih)",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Perencanaan dana ibadah haji/umrah dan perlindungan jiwa syariah",
    summary:
      "Asuransi jiwa syariah yang dirancang khusus untuk membantu nasabah merencanakan kebutuhan ibadah (haji/umrah) disertai perlindungan jiwa berlandaskan nilai-nilai syariah.",
    keyBenefits: [
      "Membantu persiapan finansial terencana untuk perjalanan ibadah haji atau umrah.",
      "Memberikan santunan jiwa syariah apabila terjadi risiko meninggal dunia.",
    ],
    highlights: [
      "Menggabungkan niat mulia ibadah dengan proteksi keuangan keluarga.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Keluarga Muslim yang sedang menabung/merencanakan keberangkatan haji atau umrah.",
    agentPitchTip:
      "Sangat efektif ditawarkan ke segmen yang memiliki rencana ibadah dalam 5–10 tahun ke depan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "allisya-cerdas",
    name: "AlliSya Cerdas",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Perencanaan dana pendidikan anak berbasis syariah",
    summary:
      "Produk asuransi jiwa syariah yang difokuskan untuk membantu orang tua menyiapkan kepastian dana pendidikan anak di masa depan sekaligus melindungi keberlanjutan biaya sekolah.",
    keyBenefits: [
      "Mendukung akumulasi dana pendidikan anak secara terencana.",
      "Melindungi kepastian biaya pendidikan apabila terjadi risiko kehidupan pada orang tua.",
    ],
    highlights: [
      "Dikelola sesuai prinsip syariah untuk ketenangan orang tua.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Kontribusi Berkala",
    },
    targetAudience:
      "Orang tua muda yang ingin memastikan dana pendidikan anak tetap aman dalam kondisi apa pun.",
    agentPitchTip:
      "Fokus pada kepastian kuliah anak tetap terjaga meskipun pencari nafkah mengalami risiko.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },
  {
    id: "payung-keluarga-syariah",
    name: "Payung Keluarga Syariah (Asuransi Mikro)",
    category: "Asuransi Syariah",
    type: "Syariah",
    entity: "Allianz Syariah",
    tagline: "Asuransi mikro syariah dengan kontribusi sangat terjangkau",
    summary:
      "Lini asuransi mikro syariah dengan kontribusi ringan dan proses mudah, dirancang untuk memberikan perlindungan dasar bagi keluarga maupun pembiayaan mikro.",
    keyBenefits: [
      "Santunan dasar atas risiko meninggal dunia sesuai ketentuan polis mikro.",
      "Kontribusi sangat terjangkau dengan proses kepesertaan sederhana.",
    ],
    highlights: [
      "Memperluas akses perlindungan asuransi syariah bagi masyarakat luas.",
    ],
    eligibility: {
      currency: "IDR",
    },
    targetAudience:
      "Masyarakat umum berpenghasilan menengah-bawah atau nasabah pembiayaan mikro.",
    agentPitchTip:
      "Dapat menjadi pintu masuk edukasi asuransi bagi keluarga yang baru pertama kali memiliki polis.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-syariah.html",
  },

  // ==================== ASURANSI TAMBAHAN (RIDER) ====================
  {
    id: "payor-benefit",
    name: "Payor Benefit & Spouse Payor Benefit",
    category: "Asuransi Tambahan (Rider)",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Pembebasan premi otomatis jika pembayar premi mengalami risiko",
    summary:
      "Asuransi tambahan yang membebaskan pembayaran premi polis dasar apabila Pembayar Premi (atau Pasangan) meninggal dunia, cacat tetap total, atau terdiagnosis penyakit kritis (Payor Early CI).",
    keyBenefits: [
      "Allianz mengambil alih pembayaran premi berkala jika Pembayar Premi mengalami risiko.",
      "Polis anak atau pasangan tetap aktif dan manfaat terus berjalan.",
      "Tersedia varian hingga Payor Early CI (pembebasan premi sejak sakit kritis tahap awal).",
    ],
    highlights: [
      "Sangat krusial untuk polis anak maupun polis pasangan yang bergantung pada satu pencari nafkah.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar",
    },
    targetAudience:
      "Orang tua yang membeli polis untuk anak, serta pasangan dengan satu pencari nafkah utama.",
    agentPitchTip:
      "Selalu rekomendasikan Payor saat membuat polis anak agar polis anak tidak terbengkalai jika orang tua sakit kritis.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "addb-rider",
    name: "ADDB (Accidental Death & Disablement Benefit)",
    category: "Asuransi Tambahan (Rider)",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Santunan tambahan akibat meninggal dunia atau cacat karena kecelakaan",
    summary:
      "Asuransi tambahan yang memberikan santunan ekstra kepada ahli waris atau Tertanggung apabila terjadi risiko meninggal dunia maupun cacat tetap akibat kecelakaan.",
    keyBenefits: [
      "Tambahan Uang Pertanggungan jika meninggal dunia akibat kecelakaan.",
      "Santunan persentase UP untuk cacat tetap sebagian atau total akibat kecelakaan.",
    ],
    highlights: [
      "Biaya asuransi relatif sangat ekonomis untuk proteksi risiko mobilitas tinggi.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar",
    },
    targetAudience:
      "Pekerja lapangan, pengemudi aktif, atau nasabah dengan mobilitas perjalanan tinggi.",
    agentPitchTip:
      "Tambahkan sebagai proteksi pelengkap berbiaya rendah untuk melipatgandakan santunan risiko kecelakaan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },
  {
    id: "tpd-rider",
    name: "TPD (Total Permanent Disability)",
    category: "Asuransi Tambahan (Rider)",
    type: "Rider",
    entity: "Allianz Life",
    tagline: "Santunan 100% UP jika mengalami cacat tetap total akibat sakit atau kecelakaan",
    summary:
      "Asuransi tambahan yang memberikan santunan hingga 100% Uang Pertanggungan apabila Tertanggung mengalami cacat tetap total (tidak mampu bekerja) akibat kecelakaan maupun penyakit.",
    keyBenefits: [
      "Santunan 100% UP saat mengalami cacat tetap total atau kehilangan fungsi anggota tubuh.",
      "Tersedia opsi TPD Accelerated maupun TPD tambahan sesuai struktur polis.",
    ],
    highlights: [
      "Melindungi risiko 'hidup tetapi tidak lagi produktif menghasilkan pendapatan'.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Mengikuti polis dasar",
    },
    targetAudience:
      "Pencari nafkah utama yang menggantungkan ekonomi keluarga pada kemampuan bekerja aktif.",
    agentPitchTip:
      "Ingatkan prospek bahwa cacat tetap total seringkali berdampak finansial lebih berat daripada meninggal dunia karena biaya hidup tetap berjalan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-jiwa.html",
  },

  // ==================== ASURANSI UMUM (ALLIANZ UTAMA) ====================
  {
    id: "travelpro",
    name: "TravelPRO (Single, Annual & Group)",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Asuransi perjalanan domestik & internasional dengan medis cashless luar negeri",
    summary:
      "Produk asuransi perjalanan komprehensif (Single Trip, Annual TravelPRO, dan Group TravelPRO) yang melindungi biaya medis darurat di luar negeri secara cashless, pembatalan perjalanan, bagasi, dan keterlambatan penerbangan.",
    keyBenefits: [
      "Biaya medis darurat di luar negeri dengan fasilitas cashless.",
      "Kompensasi penundaan penerbangan (mulai dari 4 jam), pembatalan perjalanan, dan kehilangan/kerusakan bagasi.",
      "Santunan kecelakaan diri dan perlindungan tambahan terkait epidemi/pandemi.",
    ],
    highlights: [
      "Memenuhi persyaratan asuransi perjalanan untuk aplikasi Visa Schengen dan negara lainnya.",
      "Tersedia pilihan Annual untuk frequent flyer dan Group untuk perjalanan perusahaan/keluarga.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Sekali perjalanan / Tahunan (Annual)",
    },
    targetAudience:
      "Wisatawan, pebisnis yang sering ke luar negeri, pelajar internasional, dan rombongan tour/korporasi.",
    agentPitchTip:
      "Gunakan TravelPRO sebagai produk pembuka hubungan (door opener) yang cepat dibeli sebelum nasabah liburan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-perjalanan.html",
  },
  {
    id: "allianz-mobilku",
    name: "Allianz MobilKu",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Asuransi mobil Comprehensive & TLO dengan layanan darurat 24 jam Allianz RodA",
    summary:
      "Produk asuransi kendaraan roda empat yang menawarkan perlindungan Comprehensive (All Risk) maupun Total Loss Only (TLO) dilengkapi layanan bantuan darurat jalan raya 24 jam.",
    keyBenefits: [
      "Perlindungan kerusakan sebagian/menyeluruh (Comprehensive) atau kehilangan/kerusakan total (TLO).",
      "Perluasan jaminan: banjir, gempa bumi, huru-hara/kerusuhan, dan Tanggung Jawab Hukum Pihak Ketiga (TJH III).",
      "Layanan darurat 24 jam (Allianz RodA / Roadside Assistance) serta santunan akomodasi taksi.",
    ],
    highlights: [
      "Jaringan bengkel rekanan resmi dan umum yang luas.",
      "Dapat disesuaikan dengan usia kendaraan dan kebutuhan perluasan risiko banjir.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan",
    },
    targetAudience:
      "Pemilik mobil pribadi maupun kendaraan operasional perusahaan.",
    agentPitchTip:
      "Tawarkan perluasan banjir & TJH III terutama untuk nasabah di kota besar dengan lalu lintas padat.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kendaraan.html",
  },
  {
    id: "rumahku-plus",
    name: "RumahKu Plus",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Proteksi menyeluruh bangunan rumah tinggal beserta isinya",
    summary:
      "Produk asuransi properti yang melindungi bangunan rumah tinggal dan isi rumah tangga dari risiko kebakaran, pencurian, bencana alam, serta risiko tak terduga lainnya.",
    keyBenefits: [
      "Perlindungan bangunan fisik rumah tinggal terhadap kebakaran, petir, ledakan, dan bencana alam.",
      "Perlindungan isi rumah tangga (perabotan, elektronik) serta risiko pencurian.",
      "Santunan biaya akomodasi sementara jika rumah tidak layak huni pasca musibah (sesuai ketentuan).",
    ],
    highlights: [
      "Premi sangat terjangkau dibandingkan nilai aset properti yang dilindungi.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan",
    },
    targetAudience:
      "Pemilik rumah tinggal, pemilik properti sewaan, dan keluarga yang ingin mengamankan aset properti.",
    agentPitchTip:
      "Bandingkan premi tahunan yang kecil dengan nilai aset rumah bernilai miliaran rupiah.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-umum.html",
  },
  {
    id: "allianz-usahaku",
    name: "Allianz UsahaKu",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Perlindungan aset tempat usaha, inventaris, dan kelangsungan bisnis UMKM",
    summary:
      "Solusi asuransi umum bagi pelaku usaha mikro, kecil, dan menengah (UMKM) maupun komersial untuk melindungi bangunan usaha, stok barang, dan aset operasional dari kerugian.",
    keyBenefits: [
      "Perlindungan bangunan tempat usaha, mesin, dan persediaan barang dagangan.",
      "Mengantisipasi risiko kebakaran, pencurian, hingga gangguan operasional usaha.",
    ],
    highlights: [
      "Dirancang praktis sesuai kebutuhan pelaku UKM/pemilik ruko/toko.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan",
    },
    targetAudience:
      "Pemilik toko, ruko, klinik, kafe, gudang, dan pelaku UMKM.",
    agentPitchTip:
      "Sangat relevan untuk prospek pengusaha yang seluruh modal usahanya tertanam di stok barang dan tempat usaha.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-umum.html",
  },
  {
    id: "personal-care",
    name: "Personal Care (Kecelakaan Diri)",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Perlindungan finansial 24 jam terhadap risiko kecelakaan diri",
    summary:
      "Produk asuransi kecelakaan diri perorangan yang memberikan santunan kematian, cacat tetap, penggantian biaya medis, hingga santunan harian rawat inap akibat kecelakaan.",
    keyBenefits: [
      "Santunan meninggal dunia atau cacat tetap akibat kecelakaan.",
      "Penggantian biaya perawatan medis dan santunan harian rawat inap akibat kecelakaan.",
    ],
    highlights: [
      "Premi ringan dengan perlindungan 24 jam di seluruh dunia.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan",
    },
    targetAudience:
      "Individu aktif, pekerja lapangan, dan nasabah yang membutuhkan proteksi kecelakaan standalone.",
    agentPitchTip:
      "Cocok sebagai proteksi awal berbiaya rendah bagi prospek yang belum siap mengambil asuransi kesehatan penuh.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-umum.html",
  },
  {
    id: "marine-cargo",
    name: "Marine Cargo Insurance",
    category: "Asuransi Umum",
    type: "Asuransi Umum",
    entity: "Allianz Utama",
    tagline: "Asuransi pengangkutan barang melalui jalur darat, laut, dan udara",
    summary:
      "Produk asuransi umum korporasi/bisnis untuk melindungi pengiriman dan pengangkutan barang (darat, laut, udara) dari risiko kecelakaan alat angkut, kebakaran, pencurian, dan kerusakan bongkar muat.",
    keyBenefits: [
      "Menjamin kerugian/kerusakan barang selama transit darat, laut, maupun udara.",
      "Melindungi dari risiko kecelakaan kapal/truk/pesawat, kebakaran, dan proses bongkar muat.",
    ],
    highlights: [
      "Dapat disesuaikan per pengiriman (single shipment) maupun kontrak tahunan (open policy).",
    ],
    eligibility: {
      currency: "IDR / USD",
      paymentTerm: "Per pengiriman / Tahunan",
    },
    targetAudience:
      "Perusahaan logistik, eksportir/importir, distributor, dan pemilik kargo komersial.",
    agentPitchTip:
      "Tanyakan kepada pemilik bisnis distribusi/ekspor-impor mengenai proteksi pengiriman barang bernilai tinggi mereka.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-umum.html",
  },

  // ==================== KUMPULAN & PENSIUN ====================
  {
    id: "smarthealth-enterprise",
    name: "SmartHealth Enterprise",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "Allianz Life",
    tagline: "Asuransi kesehatan kumpulan perusahaan mulai dari minimum 5 peserta",
    summary:
      "Solusi asuransi kesehatan kumpulan (Employee Benefit) bagi perusahaan dengan minimal 5 karyawan, mencakup rawat inap utama dan pilihan manfaat tambahan rawat jalan, gigi, persalinan, dan kacamata.",
    keyBenefits: [
      "Manfaat utama Rawat Inap untuk karyawan dan keluarga.",
      "Pilihan add-on fleksibel: Rawat Jalan, Rawat Gigi, Kehamilan/Persalinan/Nifas, dan Kacamata.",
      "Dukungan layanan digital klaim seperti Allianz eAZy Med.",
    ],
    highlights: [
      "Minimum kepesertaan sangat rendah (mulai 5 orang), ideal untuk startup maupun UMKM.",
      "Meningkatkan retensi dan kesejahteraan karyawan perusahaan.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan (Group)",
    },
    targetAudience:
      "Pemilik usaha, HRD startup/UKM, dan perusahaan menengah yang ingin memberikan fasilitas kesehatan karyawan.",
    agentPitchTip:
      "Banyak pemilik UKM belum tahu bahwa asuransi kumpulan Allianz bisa dimulai hanya dengan 5 karyawan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kumpulan.html",
  },
  {
    id: "smarthealth-blue-sapphire-titanium",
    name: "SmartHealth Blue Sapphire & Light Titanium",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "Allianz Life",
    tagline: "Paket kesehatan kumpulan fleksibel dengan kemudahan layanan digital",
    summary:
      "Varian program asuransi kesehatan kumpulan dari Allianz dengan variasi plan kompetitif dan fleksibel serta dukungan klaim digital untuk perusahaan.",
    keyBenefits: [
      "Beragam tingkatan plan untuk level staf hingga manajemen.",
      "Integrasi layanan digital klaim dan jaringan RS rekanan luas.",
    ],
    highlights: [
      "Struktur premi kompetitif untuk kebutuhan korporasi skala menengah hingga besar.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan (Group)",
    },
    targetAudience:
      "Perusahaan skala menengah hingga korporasi besar yang membutuhkan variasi benefit per jenjang jabatan.",
    agentPitchTip:
      "Tawarkan opsi tingkatan plan berbeda antara level manajerial dan staf agar anggaran HR tetap efisien.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kumpulan.html",
  },
  {
    id: "smartprotection-group-term-life",
    name: "SmartProtection Group Term Life Plus",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "Allianz Life",
    tagline: "Asuransi jiwa kumpulan perusahaan dengan opsi medis kecelakaan",
    summary:
      "Asuransi jiwa kumpulan yang memberikan santunan kepada ahli waris karyawan apabila mengalami risiko meninggal dunia, dilengkapi opsi penggantian biaya pengobatan akibat kecelakaan.",
    keyBenefits: [
      "Santunan meninggal dunia bagi ahli waris karyawan/peserta.",
      "Opsi tambahan manfaat penggantian biaya pengobatan akibat kecelakaan.",
    ],
    highlights: [
      "Premi sangat efisien secara kolektif dibandingkan polis individu.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan (Group)",
    },
    targetAudience:
      "Perusahaan, asosiasi, dan institusi yang ingin memberikan jaminan jiwa bagi karyawan atau anggotanya.",
    agentPitchTip:
      "Kombinasikan dengan SmartHealth Enterprise sebagai paket Employee Benefit lengkap.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kumpulan.html",
  },
  {
    id: "smartprotection-group-pa",
    name: "SmartProtection Group Personal Accident Plus",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "Allianz Life",
    tagline: "Proteksi kecelakaan 24 jam di dalam & luar jam kerja untuk karyawan",
    summary:
      "Asuransi kecelakaan diri kumpulan yang memberikan perlindungan 24 jam penuh (baik saat bekerja maupun di luar jam kerja) terhadap risiko kematian, cacat tetap, dan biaya medis kecelakaan.",
    keyBenefits: [
      "Perlindungan 24 jam di dalam maupun di luar jam kerja.",
      "Santunan meninggal dunia, cacat tetap, dan biaya perawatan medis akibat kecelakaan.",
    ],
    highlights: [
      "Melengkapi perlindungan BPJS Ketenagakerjaan dengan cakupan 24 jam.",
    ],
    eligibility: {
      currency: "IDR",
      paymentTerm: "Tahunan (Group)",
    },
    targetAudience:
      "Perusahaan manufaktur, logistik, konstruksi, dan kantor dengan mobilitas karyawan tinggi.",
    agentPitchTip:
      "Tekankan bahwa perlindungan berlaku 24 jam penuh termasuk di luar jam kerja dan akhir pekan.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kumpulan.html",
  },
  {
    id: "allianz-global-benefits",
    name: "Allianz Global Benefits",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "Allianz Life",
    tagline: "Solusi employee benefit internasional untuk ekspatriat dan tenaga global",
    summary:
      "Program manfaat karyawan berskala internasional yang dirancang khusus untuk perusahaan multinasional dengan tenaga kerja ekspatriat atau third-country nationals.",
    keyBenefits: [
      "Cakupan kesehatan dan jiwa lintas negara untuk ekspatriat dan karyawan global.",
      "Standardisasi benefit korporasi lintas yurisdiksi.",
    ],
    highlights: [
      "Didukung jaringan global Allianz di berbagai negara.",
    ],
    eligibility: {
      currency: "USD / Multi-currency",
      paymentTerm: "Tahunan (Group)",
    },
    targetAudience:
      "Perusahaan multinasional dan organisasi internasional dengan tenaga kerja ekspatriat.",
    agentPitchTip:
      "Ideal untuk prospek korporasi asing atau perusahaan Indonesia yang memiliki kantor cabang luar negeri.",
    officialUrl: "https://www.allianz.co.id/produk/asuransi-kumpulan.html",
  },
  {
    id: "dplk-allianz",
    name: "DPLK Allianz (PPIP & PDKP)",
    category: "Kumpulan & Pensiun",
    type: "Korporasi / DPLK",
    entity: "DPLK Allianz",
    tagline: "Dana Pensiun Lembaga Keuangan untuk perorangan maupun perusahaan",
    summary:
      "Program Dana Pensiun Iuran Pasti (PPIP) dan Program Dana Kompensasi Pascakerja (PDKP) yang dikelola oleh PT Asuransi Allianz Life Indonesia untuk menyiapkan dana hari tua dan pesangon perusahaan.",
    keyBenefits: [
      "Perencanaan dana pensiun terstruktur bagi individu maupun karyawan perusahaan (PPIP).",
      "Solusi pendanaan kewajiban kompensasi pascakerja / pesangon bagi perusahaan (PDKP).",
      "Pilihan paket investasi dalam mata uang Rupiah maupun USD.",
    ],
    highlights: [
      "Berizin dan diawasi oleh OJK dengan rekam jejak pengelolaan dana pensiun jangka panjang.",
      "Efisiensi manajemen kas dan pajak perusahaan untuk program pascakerja.",
    ],
    eligibility: {
      currency: "IDR & USD",
      paymentTerm: "Iuran Berkala / Perusahaan",
    },
    targetAudience:
      "Perusahaan yang mengelola dana pascakerja karyawan (UU Cipta Kerja/PSAK 24) serta individu perencana pensiun.",
    agentPitchTip:
      "Untuk pemilik bisnis/HRD, tawarkan PDKP sebagai solusi pendanaan pesangon perusahaan yang terstruktur.",
    officialUrl: "https://www.allianz.co.id/produk/dplk.html",
  },
];
