export type ScriptCategory =
  | "Warm Market"
  | "Referral Lead"
  | "Follow-Up Proposal"
  | "Policy Review & Cross-Sell"
  | "Segmen Khusus";

export interface SalesScript {
  id: string;
  title: string;
  category: ScriptCategory;
  channel: "WhatsApp" | "Telepon / Tatap Muka";
  goal: string;
  template: string;
  tips: string;
}

export type ObjectionCategory =
  | "Harga & Finansial"
  | "Kebutuhan & Waktu"
  | "Kepercayaan & Produk"
  | "Keluarga & Alternatif";

export interface ObjectionItem {
  id: string;
  objection: string;
  category: ObjectionCategory;
  hiddenConcern: string;
  responseFramework: {
    empathy: string;
    reframe: string;
    closingQuestion: string;
  };
  fullScript: string;
  recommendedProducts: string[];
}

export interface ConversationStep {
  step: number;
  title: string;
  objective: string;
  keyQuestions: string[];
  avoidThis: string;
}

export const SCRIPT_CATEGORIES: ScriptCategory[] = [
  "Warm Market",
  "Referral Lead",
  "Follow-Up Proposal",
  "Policy Review & Cross-Sell",
  "Segmen Khusus",
];

export const OBJECTION_CATEGORIES: ObjectionCategory[] = [
  "Harga & Finansial",
  "Kebutuhan & Waktu",
  "Kepercayaan & Produk",
  "Keluarga & Alternatif",
];

export const SALES_SCRIPTS: SalesScript[] = [
  {
    id: "warm-catchup",
    title: "Sapaan Hangat Teman / Kenalan Lama",
    category: "Warm Market",
    channel: "WhatsApp",
    goal: "Membangun ulang komunikasi tanpa terkesan langsung berjualan.",
    template: `Halo {PROSPECT_NAME}, apa kabar? Lama banget nggak ngobrol ya. Sekarang masih sibuk di kantor/usaha yang kemarin?

Kebetulan sekarang aku lagi aktif sebagai LifeChanger di Allianz, bantu teman-teman dan keluarga merapikan proteksi keuangan & kesehatan. Bukan mau nawarin apa-apa dulu kok, cuma pengen silaturahmi aja. Kapan-kapan kalau lagi senggang boleh ngopi bareng atau ngobrol santai 15 menit?`,
    tips: "Jangan langsung kirim brosur atau ilustrasi di chat pertama. Tunggu respons dan bangun obrolan dua arah.",
  },
  {
    id: "referral-intro",
    title: "Pendekatan Prospek dari Referral",
    category: "Referral Lead",
    channel: "WhatsApp",
    goal: "Membuka kredibilitas dengan menyebut pemberi referensi.",
    template: `Selamat pagi/siang {PROSPECT_NAME}, perkenalkan saya {AGENT_NAME} dari Allianz.

Saya dapat kontak {PROSPECT_NAME} dari rekan kita yang baru saja saya bantu review proteksi keluarganya. Beliau sempat cerita kalau {PROSPECT_NAME} mungkin sedang mempertimbangkan rencana proteksi kesehatan/keuangan juga.

Boleh saya izin share ringkasan singkatnya atau kita jadwalkan ngobrol santai 15 menit via Zoom/kopi minggu ini?`,
    tips: "Pastikan sudah meminta izin kepada pemberi referral sebelum menghubungi prospek.",
  },
  {
    id: "followup-after-illustration",
    title: "Follow-Up Setelah Kirim Ilustrasi (Belum Dibalas)",
    category: "Follow-Up Proposal",
    channel: "WhatsApp",
    goal: "Mengajak diskusi ringan tanpa membuat prospek merasa dikejar-kejar.",
    template: `Halo {PROSPECT_NAME}, izin follow-up ya terkait ilustrasi yang sempat saya kirim kemarin.

Kira-kira dari rincian manfaatnya, ada bagian yang bikin bingung atau ada angka premi yang ingin disesuaikan dulu dengan budget bulanan {PROSPECT_NAME}?

Santai aja ya, kalau mau saya buatkan 1–2 opsi pembanding yang lebih pas, boleh kabari saja.`,
    tips: "Tawarkan opsi penyesuaian budget agar prospek merasa memegang kendali, bukan dipaksa beli satu paket.",
  },
  {
    id: "followup-soft-reminder",
    title: "Follow-Up Ringan (Menjaga Top of Mind)",
    category: "Follow-Up Proposal",
    channel: "WhatsApp",
    goal: "Mengingatkan prospek yang menunda keputusan dengan nilai edukasi.",
    template: `Halo {PROSPECT_NAME}, semoga sehat dan lancar terus aktivitasnya minggu ini.

Sekadar sharing singkat: bulan ini usia polis masih dihitung di usia sekarang sebelum ulang tahun berikutnya, jadi preminya masih lebih hemat. Kalau {PROSPECT_NAME} sudah sempat diskusi dengan keluarga dan mau lanjut cek detailnya, kabari {AGENT_NAME} ya.`,
    tips: "Gunakan momentum sebelum ulang tahun (usia masuk) atau promo/perubahan aturan produk sebagai alasan follow-up yang natural.",
  },
  {
    id: "policy-review-cross-sell",
    title: "Annual Policy Review & Cross-Sell Nasabah Lama",
    category: "Policy Review & Cross-Sell",
    channel: "WhatsApp",
    goal: "Meninjau polis aktif sekaligus membuka peluang upgrade rider atau Asuransi Umum.",
    template: `Halo {PROSPECT_NAME}, nggak terasa polis Allianz-nya sudah jalan setahun lagi ya.

Sebagai bentuk servis berkala, {AGENT_NAME} mau ajak review singkat 15 menit untuk memastikan:
1. Manfaat kamar & limit RS masih relevan dengan tarif rumah sakit terbaru.
2. Data ahli waris & kontak masih sesuai.
3. Sekalian cek kebutuhan tambahan (misalnya proteksi penyakit kritis, perjalanan TravelPRO, atau mobil).

Minggu ini lebih nyaman hari apa untuk {AGENT_NAME} bantu cek?`,
    tips: "Nasabah eksisting yang puas dengan servis adalah sumber closing dan referral dengan tingkat konversi tertinggi.",
  },
  {
    id: "segment-young-family",
    title: "Pendekatan Keluarga Muda & Dana Pendidikan Anak",
    category: "Segmen Khusus",
    channel: "WhatsApp",
    goal: "Menyentuh prioritas orang tua: keamanan biaya pendidikan & kesehatan anak.",
    template: `Halo {PROSPECT_NAME}, selamat ya si kecil makin besar dan aktif!

Ngomong-ngomong, sebagai sesama orang tua/rekan, biasanya di fase ini kita mulai mikirin dua hal: proteksi kesehatan anak biar tenang kalau sakit, dan kepastian biaya sekolahnya kalau terjadi risiko pada kita sebagai pencari nafkah.

Di Allianz ada fitur pembebasan premi (Payor) yang bikin rencana anak tetap jalan apa pun yang terjadi. Boleh {AGENT_NAME} share simulasinya?`,
    tips: "Tekankan bahwa polis anak wajib memproteksi orang tuanya sebagai pembayar premi (Payor Benefit).",
  },
  {
    id: "segment-sme-owner",
    title: "Pendekatan Pemilik Usaha / UMKM (Employee Benefit & Aset)",
    category: "Segmen Khusus",
    channel: "Telepon / Tatap Muka",
    goal: "Menawarkan SmartHealth Enterprise (mulai 5 karyawan) & Allianz UsahaKu.",
    template: `Selamat pagi/siang {PROSPECT_NAME}, salut melihat perkembangan bisnisnya sekarang.

Izin share info singkat ya: banyak pemilik usaha belum tahu kalau asuransi kesehatan kumpulan Allianz (SmartHealth Enterprise) sekarang bisa dimulai hanya dengan minimal 5 karyawan saja, jadi sangat terjangkau untuk UKM. Selain itu ada juga proteksi tempat usaha & stok barang (Allianz UsahaKu).

Kalau {PROSPECT_NAME} tertarik lihat hitungannya untuk tim & aset usaha, boleh saya kirimkan ringkasan 1 halaman?`,
    tips: "Pemilik bisnis biasanya lebih cepat merespons topik efisiensi pajak/benefit karyawan dan proteksi aset usaha.",
  },
  {
    id: "segment-syariah-travel",
    title: "Door Opener Ringan: TravelPRO / Lini Syariah",
    category: "Segmen Khusus",
    channel: "WhatsApp",
    goal: "Membuka polis pertama dengan produk berbiaya ringan atau berbasis syariah.",
    template: `Halo {PROSPECT_NAME}, lihat story-nya kayaknya sebentar lagi mau jalan-jalan / trip ya?

Kalau butuh asuransi perjalanan (TravelPRO) — termasuk untuk syarat Visa atau proteksi medis cashless di luar negeri — {AGENT_NAME} bisa bantu proses cepat. Sekalian kalau suatu saat butuh informasi proteksi berbasis syariah (AlliSya), tinggal kabari saja ya!`,
    tips: "TravelPRO adalah pintu masuk termudah untuk membangun kepercayaan sebelum menawarkan proteksi jiwa/kesehatan jangka panjang.",
  },
];

export const OBJECTION_ITEMS: ObjectionItem[] = [
  {
    id: "obj-bpjs",
    objection: "Sudah punya BPJS atau asuransi dari kantor.",
    category: "Keluarga & Alternatif",
    hiddenConcern:
      "Merasa proteksinya sudah cukup dan menganggap asuransi pribadi hanya pemborosan ganda.",
    responseFramework: {
      empathy:
        "Bagus sekali, punya BPJS dan asuransi kantor itu sudah langkah awal yang sangat baik.",
      reframe:
        "Namun asuransi kantor biasanya memiliki batas tahunan tertentu dan otomatis berhenti saat resign atau pensiun—di mana saat pensiun nanti usia sudah lebih tua dan premi jauh lebih mahal. Sementara asuransi pribadi adalah pelengkap (koordinasi manfaat / naik kelas kamar tanpa antre panjang).",
      closingQuestion:
        "Jika suatu saat pindah kerja atau pensiun, apakah {PROSPECT_NAME} ingin tetap punya kartu kesehatan pribadi yang limitnya aman?",
    },
    fullScript: `Bagus sekali {PROSPECT_NAME}, punya BPJS dan asuransi kantor itu sudah sangat membantu. Namun biasanya asuransi kantor memiliki limit terbatas dan otomatis berhenti saat kita resign atau pensiun. Asuransi pribadi fungsinya melengkapi—menjaga agar saat pensiun atau butuh perawatan cepat dengan kamar privat, kita tetap terlindungi tanpa antre. Boleh saya hitungkan plan pelengkap yang preminya tetap ringan?`,
    recommendedProducts: [
      "Allianz Flexi Medical Plan",
      "Hospital & Surgical Care Premier (HSCP)",
      "AlliSya Flexi Medical",
    ],
  },
  {
    id: "obj-expensive",
    objection: "Premi masih mahal / belum ada budget sekarang.",
    category: "Harga & Finansial",
    hiddenConcern:
      "Takut cashflow bulanan terganggu atau belum melihat urgensi nilai manfaat dibanding harga premi.",
    responseFramework: {
      empathy:
        "Saya sangat mengerti, mengatur cashflow bulanan memang prioritas utama.",
      reframe:
        "Justru karena budget terbatas, kita perlu menjaga agar tabungan tidak habis sekaligus jika tiba-tiba ada tagihan rumah sakit ratusan juta. Di Allianz, premi sangat fleksibel—kita tidak harus langsung ambil paket tertinggi, bisa dimulai dari proteksi inti sesuai kemampuan 5–10% penghasilan.",
      closingQuestion:
        "Kalau boleh tahu, angka berapa per bulan yang menurut {PROSPECT_NAME} masih nyaman disisihkan tanpa mengganggu pos lain?",
    },
    fullScript: `Saya sangat paham {PROSPECT_NAME}, menjaga cashflow bulanan itu wajib. Justru asuransi hadir supaya tabungan kita nggak terkuras habis kalau ada risiko medis besar. Kita nggak harus langsung ambil paket mahal kok—bisa disesuaikan mulai dari proteksi paling penting sesuai budget nyaman {PROSPECT_NAME}. Kira-kira di kisaran berapa per bulan yang terasa aman?`,
    recommendedProducts: [
      "Allianz Flexi Medical Plan",
      "Allianz PASTI",
      "Personal Care (Kecelakaan Diri)",
    ],
  },
  {
    id: "obj-unitlink-loss",
    objection: "Takut asuransi unit link rugi atau uangnya hilang.",
    category: "Kepercayaan & Produk",
    hiddenConcern:
      "Pernah mendengar pengalaman negatif orang lain soal saldo investasi unit link yang turun atau polis lapse.",
    responseFramework: {
      empathy:
        "Kekhawatiran itu wajar sekali, memang banyak orang salah paham mengira unit link sama seperti tabungan murni.",
      reframe:
        "Di Allianz, kami punya dua jalur yang jelas: jika {PROSPECT_NAME} ingin proteksi murni tanpa fluktuasi pasar investasi, ada lini Tradisional (premi tetap, manfaat pasti, bahkan ada yang mengembalikan premi 100% di akhir masa polis seperti Critical Plus).",
      closingQuestion:
        "Apakah {PROSPECT_NAME} lebih nyaman melihat opsi produk Tradisional murni yang bebas risiko pasar?",
    },
    fullScript: `Kekhawatiran itu wajar banget {PROSPECT_NAME}. Memang unit link bukan tabungan murni karena ada biaya asuransi dan fluktuasi pasar. Nah, kalau {PROSPECT_NAME} ingin yang pasti dan tidak terpengaruh naik-turunnya pasar saham, Allianz punya produk Tradisional murni—seperti Allianz LegacyPro, PASTI, Flexi Medical, atau Critical Plus yang bahkan bisa mengembalikan 100% premi di tahun ke-20. Mau saya tunjukkan opsi Tradisionalnya?`,
    recommendedProducts: [
      "Allianz LegacyPro",
      "Allianz Critical Plus",
      "Allianz PASTI",
      "Allianz Flexi Medical Plan",
    ],
  },
  {
    id: "obj-young-healthy",
    objection: "Saya masih muda dan sehat, belum butuh asuransi sekarang.",
    category: "Kebutuhan & Waktu",
    hiddenConcern:
      "Merasa risiko sakit/meninggal masih jauh dan menunda pengeluaran yang dirasa belum mendesak.",
    responseFramework: {
      empathy:
        "Bersyukur sekali di usia sekarang kondisi {PROSPECT_NAME} masih bugar dan sehat.",
      reframe:
        "Justru asuransi hanya bisa dibeli saat sehat dan murah saat masih muda. Begitu ada riwayat sakit (meski ringan seperti kolesterol atau hipertensi), perusahaan asuransi bisa menaikkan premi, memberi pengecualian, atau bahkan menolak pengajuan.",
      closingQuestion:
        "Lebih baik mengunci premi murah selagi sehat sekarang, atau mengambil risiko harga jauh lebih mahal nanti?",
    },
    fullScript: `Bersyukur banget kondisi {PROSPECT_NAME} masih sehat! Justru waktu terbaik punya asuransi itu saat muda dan sehat, karena preminya paling murah dan semua kondisi masih diterima penuh. Begitu sudah ada catatan medis sedikit saja, pengajuan bisa kena pengecualian atau ditolak. Mengunci proteksi sekarang jauh lebih hemat untuk jangka panjang.`,
    recommendedProducts: [
      "Allianz Flexi Medical Plan",
      "SmartLink Protection Life",
      "Flexi CI",
    ],
  },
  {
    id: "obj-ask-spouse",
    objection: "Saya tanya istri / suami / orang tua dulu ya.",
    category: "Keluarga & Alternatif",
    hiddenConcern:
      "Bisa jadi benar butuh persetujuan pasangan, atau cara halus untuk menunda keputusan.",
    responseFramework: {
      empathy:
        "Tentu, keputusan keuangan keluarga memang paling baik didiskusikan bersama pasangan.",
      reframe:
        "Supaya {PROSPECT_NAME} lebih mudah menjelaskan ke pasangan tanpa bingung menjawab detail teknisnya, saya bisa siapkan ringkasan 1 halaman atau ikut hadir 10 menit via Zoom bareng pasangan.",
      closingQuestion:
        "Kira-kira apa pertanyaan utama yang biasanya paling diperhatikan pasangan {PROSPECT_NAME}—soal manfaat atau besaran preminya?",
    },
    fullScript: `Setuju banget {PROSPECT_NAME}, keputusan keluarga memang sebaiknya dibahas berdua. Biar {PROSPECT_NAME} nggak repot menjelaskan istilah teknisnya, mau saya buatkan ringkasan singkat 1 halaman untuk dibaca bareng pasangan, atau kita jadwalkan ngobrol 10 menit bertiga? Biasanya pasangan paling concern di bagian manfaat RS atau preminya nih?`,
    recommendedProducts: [
      "SmartLink Protection Life",
      "Allianz Flexi Medical Plan",
    ],
  },
  {
    id: "obj-claim-hard",
    objection: "Katanya klaim asuransi itu susah dan ribet.",
    category: "Kepercayaan & Produk",
    hiddenConcern:
      "Takut sudah bayar premi bertahun-tahun tapi ditolak saat butuh klaim.",
    responseFramework: {
      empathy:
        "Betul, sering kali kasus klaim bermasalah terjadi karena nasabah tidak mengisi riwayat kesehatan secara jujur di awal atau tidak paham masa tunggu polis.",
      reframe:
        "Di Allianz, selama data kesehatan diisi transparan saat pengajuan dan sesuai ketentuan polis, klaim berjalan lancar—bahkan rawat inap sudah pakai sistem cashless di jaringan rumah sakit rekanan dan aplikasi digital. Plus, peran saya sebagai agen adalah mendampingi proses klaim tersebut.",
      closingQuestion:
        "Apakah ada pengalaman klaim tertentu yang pernah membuat {PROSPECT_NAME} ragu sebelumnya?",
    },
    fullScript: `Saya paham kekhawatirannya, {PROSPECT_NAME}. Sebagian besar kendala klaim terjadi karena data kesehatan awal tidak terbuka atau belum melewati masa tunggu. Di Allianz, selama kita transparan sejak awal, klaim rawat inap sangat praktis dengan kartu cashless di RS rekanan. Tugas saya sebagai agen juga memastikan pendampingan penuh jika suatu saat terjadi klaim.`,
    recommendedProducts: [
      "Hospital & Surgical Care Premier (HSCP)",
      "Allianz Flexi Medical Plan",
      "Flexi CI",
    ],
  },
  {
    id: "obj-self-invest",
    objection: "Saya sudah punya tabungan dan investasi sendiri (deposito/saham/properti).",
    category: "Keluarga & Alternatif",
    hiddenConcern:
      "Merasa return investasi pribadi lebih tinggi daripada produk asuransi.",
    responseFramework: {
      empathy:
        "Keren sekali, artinya {PROSPECT_NAME} sudah sangat disiplin membangun aset.",
      reframe:
        "Tabungan dan investasi itu untuk menumbuhkan kekayaan, sedangkan asuransi adalah pagar pelindungnya. Tanpa pagar, satu risiko sakit kritis atau rawat inap besar bisa memaksa kita mencairkan saham atau menjual properti di saat harga sedang turun.",
      closingQuestion:
        "Bukankah lebih tenang menyisihkan porsi kecil untuk proteksi agar aset investasi {PROSPECT_NAME} tetap utuh berkembang?",
    },
    fullScript: `Hebat sekali {PROSPECT_NAME} sudah disiplin berinvestasi. Investasi berfungsi menumbuhkan aset, sedangkan asuransi adalah pagar pelindungnya. Kalau terjadi risiko medis besar, kita tentu nggak mau terpaksa jual aset properti atau saham di harga rugi hanya untuk bayar rumah sakit. Dengan porsi kecil di proteksi murni, portofolio investasi {PROSPECT_NAME} tetap aman berkembang.`,
    recommendedProducts: [
      "Allianz LegacyPro",
      "Allianz Critical Plus",
      "Allianz Flexi Medical Plan",
    ],
  },
  {
    id: "obj-syariah-concern",
    objection: "Saya maunya yang sesuai syariah / ragu soal halal-haram asuransi.",
    category: "Kepercayaan & Produk",
    hiddenConcern:
      "Khawatir adanya unsur riba, gharar, atau maysir dalam akad asuransi konvensional.",
    responseFramework: {
      empathy:
        "Prinsip yang sangat baik, ketenangan hati dan keberkahan akad memang hal utama.",
      reframe:
        "Allianz memiliki lini lengkap Allianz Syariah (AlliSya) yang diawasi oleh Dewan Pengawas Syariah, menggunakan akad tolong-menolong (Tabarru') serta pengelolaan dana sesuai kaidah syariah—mulai dari kesehatan, penyakit kritis, warisan wakaf, hingga dana haji.",
      closingQuestion:
        "Dari lini syariah ini, apakah {PROSPECT_NAME} lebih fokus ke proteksi kesehatan keluarga atau warisan & wakaf?",
    },
    fullScript: `Sangat setuju {PROSPECT_NAME}, ketenangan secara syariah itu nomor satu. Allianz punya rangkaian produk lengkap AlliSya (Allianz Syariah) yang menggunakan akad tolong-menolong (Dana Tabarru') dan diawasi Dewan Pengawas Syariah. Ada AlliSya Flexi Medical untuk kesehatan, AlliSya CI Hasanah untuk penyakit kritis, hingga AlliSya LegacyMax yang mendukung fitur Wakaf. Mana yang paling sesuai kebutuhan keluarga sekarang?`,
    recommendedProducts: [
      "AlliSya LegacyMax",
      "AlliSya Flexi Medical",
      "AlliSya Protection Life",
      "AlliSya CI Hasanah",
    ],
  },
  {
    id: "obj-has-competitor",
    objection: "Saya sudah punya asuransi dari perusahaan lain.",
    category: "Keluarga & Alternatif",
    hiddenConcern:
      "Merasa sudah aman dengan polis lama dan malas membuka polis baru.",
    responseFramework: {
      empathy:
        "Bagus sekali {PROSPECT_NAME} sudah sadar pentingnya proteksi sejak awal.",
      reframe:
        "Banyak nasabah yang kami bantu ternyata baru sadar polis lamanya masih memakai limit kamar nominal rupiah tahun lalu yang sudah tidak cukup untuk tarif RS sekarang, atau belum punya proteksi penyakit kritis tahap awal (Early CI).",
      closingQuestion:
        "Boleh saya bantu audit/review gratis polis lamanya selama 10 menit untuk cek apakah masih ada celah risiko?",
    },
    fullScript: `Bagus sekali {PROSPECT_NAME} sudah memiliki proteksi sejak awal! Tidak perlu ganti polis jika memang sudah bagus. Namun tarif RS terus naik tiap tahun—sering kali polis lama masih pakai limit lama atau belum mencakup sakit kritis tahap awal. Boleh saya bantu review singkat apakah proteksinya masih optimal, gratis tanpa kewajiban beli apa pun?`,
    recommendedProducts: [
      "Flexi CI",
      "SmartMed Cancer",
      "Allianz LegacyPro",
    ],
  },
  {
    id: "obj-long-commitment",
    objection: "Takut tidak sanggup bayar di tengah jalan (komitmen terlalu lama).",
    category: "Harga & Finansial",
    hiddenConcern:
      "Khawatir penghasilan tidak stabil di masa depan sehingga premi terasa mengikat.",
    responseFramework: {
      empathy:
        "Wajar sekali berpikir jangka panjang soal komitmen pembayaran.",
      reframe:
        "Di Allianz tersedia opsi masa bayar singkat seperti SmartLink Guard Investa (cukup bayar 2 atau 3 tahun saja, namun proteksi jiwa tetap berjalan hingga usia 100 tahun), atau paket tahunan yang bisa ditinjau ulang tiap tahun.",
      closingQuestion:
        "Apakah skema bayar singkat 2–3 tahun atau premi bulanan yang ringan lebih cocok dengan pola penghasilan {PROSPECT_NAME}?",
    },
    fullScript: `Poin yang sangat masuk akal, {PROSPECT_NAME}. Kalau memang kurang nyaman dengan komitmen bayar belasan tahun, Allianz punya SmartLink Guard Investa dengan masa bayar singkat hanya 2 atau 3 tahun saja, tapi proteksinya tetap aktif sampai usia 100 tahun. Atau untuk kesehatan, bisa mulai dari paket tahunan yang fleksibel.`,
    recommendedProducts: [
      "SmartLink Guard Investa",
      "Allianz Flexi Medical Plan",
    ],
  },
  {
    id: "obj-wait-married-kids",
    objection: "Nanti saja kalau sudah menikah, punya anak, atau penghasilan lebih besar.",
    category: "Kebutuhan & Waktu",
    hiddenConcern:
      "Menganggap asuransi hanya untuk orang yang sudah berkeluarga.",
    responseFramework: {
      empathy:
        "Benar, kebutuhan proteksi memang terasa makin besar setelah berkeluarga.",
      reframe:
        "Namun meski masih lajang, risiko sakit atau kecelakaan tidak menunggu status pernikahan. Jika terjadi musibah, kita tentu tidak ingin orang tua atau saudara yang harus menanggung biaya rumah sakit kita.",
      closingQuestion:
        "Minimal untuk menjaga kemandirian finansial agar tidak merepotkan orang tua, bukankah proteksi kesehatan dasar sudah sangat penting sekarang?",
    },
    fullScript: `Betul {PROSPECT_NAME}, nanti saat berkeluarga kebutuhannya pasti makin besar. Tapi sekarang pun, proteksi kesehatan itu menjaga kemandirian finansial kita supaya kalau sakit tidak sampai merepotkan tabungan orang tua. Dan karena usia masih muda, preminya jauh lebih ringan sekarang dibanding menunggu beberapa tahun lagi.`,
    recommendedProducts: [
      "Allianz Flexi Medical Plan",
      "Personal Care (Kecelakaan Diri)",
    ],
  },
  {
    id: "obj-preexisting",
    objection: "Saya sudah punya riwayat sakit, pasti ditolak atau mahal.",
    category: "Kepercayaan & Produk",
    hiddenConcern:
      "Takut kecewa jika sudah mengajukan lalu ditolak oleh underwriting.",
    responseFramework: {
      empathy:
        "Terima kasih sudah terbuka soal kondisi kesehatannya, keterbukaan ini justru sangat membantu.",
      reframe:
        "Memiliki riwayat medis tidak otomatis ditolak—tim underwriting akan menilai kondisi spesifiknya (bisa diterima standar, dengan penyesuaian, atau pengecualian kondisi tertentu sementara organ lain tetap terlindungi penuh). Ada juga opsi produk dengan proses lebih sederhana.",
      closingQuestion:
        "Boleh ceritakan sedikit riwayatnya agar saya bisa bantu konsultasikan dulu ke tim underwriting sebelum pengajuan resmi?",
    },
    fullScript: `Terima kasih sudah terbuka ya {PROSPECT_NAME}. Punya riwayat medis belum tentu otomatis ditolak kok. Tim underwriting Allianz bisa menilai secara adil—sering kali bagian tubuh dan penyakit lain tetap bisa dilindungi penuh. Boleh saya bantu tanyakan dulu secara anonim ke tim underwriting supaya {PROSPECT_NAME} dapat kepastian sebelum memutuskan?`,
    recommendedProducts: [
      "Allianz PASTI",
      "Allianz Flexi Medical Plan",
      "Personal Care (Kecelakaan Diri)",
    ],
  },
];

export const CONVERSATION_FLOW: ConversationStep[] = [
  {
    step: 1,
    title: "Build Rapport (Bangun Kedekatan)",
    objective: "Membuat prospek nyaman, terbuka, dan merasa didengarkan.",
    keyQuestions: [
      "Bagaimana kesibukan kerja/usaha dan keluarga belakangan ini?",
      "Apa fokus atau rencana keuangan terbesar tahun ini?",
    ],
    avoidThis: "Langsung membuka brosur atau menyebutkan harga premi di 5 menit pertama.",
  },
  {
    step: 2,
    title: "Fact-Finding (Gali Kebutuhan & Celah Proteksi)",
    objective: "Memahami kondisi keluarga, aset, proteksi yang sudah ada, dan kekhawatiran utama.",
    keyQuestions: [
      "Saat ini sudah ada proteksi kesehatan atau jiwa apa saja (kantor/pribadi)?",
      "Jika pencari nafkah harus berhenti bekerja 6–12 bulan karena sakit, dari mana biaya hidup keluarga ditutup?",
      "Lebih nyaman konsep Konvensional atau Syariah?",
      "Kisaran budget bulanan berapa yang nyaman disisihkan untuk proteksi?",
    ],
    avoidThis: "Menawarkan produk sebelum tahu tanggungan, budget, dan proteksi eksisting prospek.",
  },
  {
    step: 3,
    title: "Present Solution (Sajikan Solusi Spesifik)",
    objective: "Menghubungkan masalah yang diungkap prospek dengan 1–2 opsi produk Allianz yang paling relevan.",
    keyQuestions: [
      "Dari dua opsi plan ini (Standar vs Premier), mana yang paling sesuai dengan kenyamanan fasilitas RS yang diinginkan?",
      "Apakah manfaat sudah menjawab kekhawatiran utama tadi?",
    ],
    avoidThis: "Menjelaskan semua produk Allianz sekaligus hingga prospek bingung (information overload).",
  },
  {
    step: 4,
    title: "Handle Objection & Close (Atasi Keberatan & Ajak Keputusan)",
    objective: "Menjawab keraguan dengan empati lalu mengarahkan ke langkah konkret pengajuan.",
    keyQuestions: [
      "Selain hal ini, apakah masih ada pertanyaan lain sebelum kita bantu cek kelayakan underwriting-nya?",
      "Untuk data awal pengajuan, apakah KTP sudah siap difoto atau kita jadwalkan pengisian SPAJ besok?",
    ],
    avoidThis: "Berdebat dengan prospek atau menghilang setelah prospek bilang 'nanti dulu'.",
  },
];
