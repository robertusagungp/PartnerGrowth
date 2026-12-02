export type LocaleCode = "id" | "en";

export const dictionaries = {
  id: {
    appName: "PartnerGrowth OS",
    tagline: "Grow Your Business. Build Your Network. Achieve Your Goals.",
    modes: {
      workspace: "My Workspace",
      network: "My Network",
    },
    nav: {
      overview: "Ringkasan",
      bankNama: "Bank Nama",
      salesPipeline: "Pipeline Penjualan",
      recruitment: "Rekrutmen",
      calendar: "Kalender",
      activities: "Aktivitas",
      alp: "Produksi ALP",
      income: "Komisi & Pendapatan",
      career: "Perjalanan Karier",
      goals: "Target Bisnis",
      analytics: "Laporan & Analitik",
      ai: "Asisten Bisnis AI",
      settings: "Pengaturan",
      networkOverview: "Ringkasan Jaringan",
      orgTree: "Struktur Organisasi",
      partners: "Partner Saya",
      teamPerformance: "Performa Tim",
      promotions: "Pelacak Promosi",
      coaching: "Pusat Coaching",
    },
    disclaimers: {
      independent:
        "Platform produktivitas bisnis independen. Bukan aplikasi resmi Allianz.",
      simulation:
        "Mode Simulasi: Aturan komisi/ALP/promosi resmi belum terverifikasi dan dapat dikonfigurasi.",
    },
  },
  en: {
    appName: "PartnerGrowth OS",
    tagline: "Grow Your Business. Build Your Network. Achieve Your Goals.",
    modes: {
      workspace: "My Workspace",
      network: "My Network",
    },
    nav: {
      overview: "Overview",
      bankNama: "Bank Nama",
      salesPipeline: "Sales Pipeline",
      recruitment: "Recruitment",
      calendar: "Calendar",
      activities: "Activities",
      alp: "ALP Production",
      income: "Income & Commission",
      career: "Career Journey",
      goals: "Business Goals",
      analytics: "Reports & Analytics",
      ai: "AI Business Assistant",
      settings: "Settings",
      networkOverview: "Network Overview",
      orgTree: "Organization Tree",
      partners: "My Partners",
      teamPerformance: "Team Performance",
      promotions: "Promotion Tracker",
      coaching: "Coaching Center",
    },
    disclaimers: {
      independent:
        "Independent business productivity platform. Not an official Allianz application.",
      simulation:
        "Simulation Mode: Official commission/ALP/promotion rules are unverified and configurable.",
    },
  },
} as const;
