"use client";

import { useMemo, useState } from "react";
import {
  ALLIANZ_PRODUCTS,
  PRODUCT_CATEGORIES,
  type AllianzProduct,
  type ProductCategory,
} from "@/data/allianz-products";
import { PRODUCT_RIPLAY_RULES } from "@/data/allianz-riplay";
import {
  PRODUCT_ILLUSTRATIONS,
  type IllustrationMetric,
  type ProductIllustration,
  type TimelineTone,
} from "@/data/allianz-product-illustrations";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Flag,
  Info,
  Lightbulb,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCircle2,
  Users,
  Wallet,
} from "lucide-react";

const CATEGORY_BADGE_STYLES: Record<ProductCategory, string> = {
  "Asuransi Jiwa": "bg-blue-50 text-blue-700 border-blue-200/80",
  "Asuransi Kesehatan": "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  "Penyakit Kritis": "bg-rose-50 text-rose-700 border-rose-200/80",
  "Asuransi Syariah": "bg-teal-50 text-teal-700 border-teal-200/80",
  "Asuransi Tambahan (Rider)": "bg-violet-50 text-violet-700 border-violet-200/80",
  "Asuransi Umum": "bg-amber-50 text-amber-800 border-amber-200/80",
  "Kumpulan & Pensiun": "bg-slate-100 text-slate-700 border-slate-300/80",
};

const METRIC_ACCENT_STYLES: Record<
  NonNullable<IllustrationMetric["accent"]>,
  { border: string; value: string; bg: string }
> = {
  blue: {
    border: "border-t-blue-600",
    value: "text-[#003781]",
    bg: "bg-blue-50/40",
  },
  emerald: {
    border: "border-t-emerald-600",
    value: "text-emerald-700",
    bg: "bg-emerald-50/40",
  },
  rose: {
    border: "border-t-rose-600",
    value: "text-rose-700",
    bg: "bg-rose-50/40",
  },
  amber: {
    border: "border-t-amber-500",
    value: "text-amber-800",
    bg: "bg-amber-50/40",
  },
  indigo: {
    border: "border-t-indigo-600",
    value: "text-indigo-700",
    bg: "bg-indigo-50/40",
  },
  teal: {
    border: "border-t-teal-600",
    value: "text-teal-700",
    bg: "bg-teal-50/40",
  },
};

const TIMELINE_TONE_CONFIG: Record<
  TimelineTone,
  {
    nodeBg: string;
    pillBg: string;
    cardBorder: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  start: {
    nodeBg: "bg-blue-600 text-white ring-4 ring-blue-100",
    pillBg: "bg-blue-50 text-blue-800 border-blue-200",
    cardBorder: "border-blue-200/80 bg-white",
    label: "Mulai",
    icon: Flag,
  },
  payment: {
    nodeBg: "bg-indigo-600 text-white ring-4 ring-indigo-100",
    pillBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    cardBorder: "border-indigo-200/80 bg-white",
    label: "Pembayaran",
    icon: Wallet,
  },
  milestone: {
    nodeBg: "bg-amber-500 text-white ring-4 ring-amber-100",
    pillBg: "bg-amber-50 text-amber-900 border-amber-200",
    cardBorder: "border-amber-200/80 bg-amber-50/20",
    label: "Milestone",
    icon: Sparkles,
  },
  claim: {
    nodeBg: "bg-rose-600 text-white ring-4 ring-rose-100",
    pillBg: "bg-rose-50 text-rose-800 border-rose-200",
    cardBorder: "border-rose-200/80 bg-rose-50/25",
    label: "Klaim / Risiko",
    icon: ShieldAlert,
  },
  maturity: {
    nodeBg: "bg-emerald-600 text-white ring-4 ring-emerald-100",
    pillBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    cardBorder: "border-emerald-200/80 bg-emerald-50/25",
    label: "Manfaat Akhir",
    icon: Trophy,
  },
};

const ENTITIES = [
  "Semua",
  "Allianz Life",
  "Allianz Syariah",
  "Allianz Utama",
  "DPLK Allianz",
] as const;

type DetailTab = "all" | "illustration" | "details";

function buildWhatsappIllustration(
  product: AllianzProduct,
  illustration?: ProductIllustration
): string {
  const lines: string[] = [
    `*${product.name}* (${product.entity} — ${product.type})`,
    `_${product.tagline}_`,
    "",
  ];

  if (illustration) {
    lines.push(`*Contoh Profil*: ${illustration.personaTitle}`);
    lines.push(`• *${illustration.premiumLabel}*: ${illustration.premiumAmount}`);
    lines.push(`• *Skema Bayar*: ${illustration.paymentSummary}`);
    lines.push(`• *Proteksi*: ${illustration.coverageSummary}`);
    lines.push("");
    lines.push("*Ringkasan Benefit / Santunan:*");
    for (const m of illustration.benefitMetrics) {
      lines.push(`• ${m.label}: *${m.value}*${m.sub ? ` (${m.sub})` : ""}`);
    }
    lines.push("");
    lines.push(`*${illustration.timelineTitle}:*`);
    for (const step of illustration.timeline) {
      lines.push(
        `▸ *${step.phase}*${step.ageOrPeriod ? ` (${step.ageOrPeriod})` : ""} — ${step.title} [${step.amountHighlight}]`
      );
    }
    lines.push("");
    lines.push(`_Catatan: Contoh ilustrasi simulasi edukatif. Angka resmi mengikuti ilustrasi eAZy Proposal Allianz sesuai usia & profil._`);
  } else {
    lines.push("*Manfaat Utama:*");
    for (const b of product.keyBenefits) {
      lines.push(`• ${b}`);
    }
  }

  return lines.join("\n");
}

export default function AllianzProductsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "Semua">("Semua");
  const [selectedEntity, setSelectedEntity] = useState<string>("Semua");
  const [selectedProductId, setSelectedProductId] = useState<string>(ALLIANZ_PRODUCTS[0]?.id ?? "");
  const [detailTab, setDetailTab] = useState<DetailTab>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALLIANZ_PRODUCTS.filter((p) => {
      if (selectedCategory !== "Semua" && p.category !== selectedCategory) return false;
      if (selectedEntity !== "Semua" && p.entity !== selectedEntity) return false;
      if (!q) return true;
      const illus = PRODUCT_ILLUSTRATIONS[p.id];
      const haystack = [
        p.name,
        p.category,
        p.type,
        p.entity,
        p.tagline,
        p.summary,
        p.targetAudience,
        p.agentPitchTip,
        ...p.keyBenefits,
        ...p.highlights,
        illus?.premiumAmount ?? "",
        illus?.personaTitle ?? "",
        ...(illus?.benefitMetrics.map((m) => `${m.label} ${m.value}`) ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedCategory, selectedEntity]);

  const activeProduct: AllianzProduct | undefined = useMemo(() => {
    return filteredProducts.find((p) => p.id === selectedProductId) ?? filteredProducts[0];
  }, [filteredProducts, selectedProductId]);

  const activeIllustration = activeProduct
    ? PRODUCT_ILLUSTRATIONS[activeProduct.id]
    : undefined;
  const activeRiplay = activeProduct ? PRODUCT_RIPLAY_RULES[activeProduct.id] : undefined;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: ALLIANZ_PRODUCTS.length };
    for (const cat of PRODUCT_CATEGORIES) {
      counts[cat] = ALLIANZ_PRODUCTS.filter((p) => p.category === cat).length;
    }
    return counts;
  }, []);

  async function handleCopyWhatsapp(product: AllianzProduct) {
    try {
      const text = buildWhatsappIllustration(product, PRODUCT_ILLUSTRATIONS[product.id]);
      await navigator.clipboard.writeText(text);
      setCopiedId(product.id);
      setTimeout(() => setCopiedId((prev) => (prev === product.id ? null : prev)), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-hero-gradient text-white p-6 sm:p-7 shadow-lg">
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15 ring-1 ring-white/25 text-sky-100">
                <BookOpen className="w-3.5 h-3.5 text-sky-300" />
                {ALLIANZ_PRODUCTS.length} Produk Lengkap
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-400/20 ring-1 ring-emerald-300/35 text-emerald-100">
                <Clock className="w-3.5 h-3.5 text-emerald-300" />
                Contoh Premi, Santunan &amp; Timeline
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Katalog &amp; Ilustrasi Produk Allianz
            </h1>
            <p className="text-sm text-blue-100/85 max-w-2xl">
              Knowledge base lengkap seluruh produk Allianz Indonesia dilengkapi simulasi contoh
              premi, rincian benefit/santunan, skenario klaim, dan ilustrasi timeline agar mudah
              dijelaskan ke calon nasabah.
            </p>
          </div>
          <a
            href="https://www.allianz.co.id/produk.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl bg-white text-[#003781] hover:bg-blue-50 shadow-sm self-start lg:self-center shrink-0 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Situs Resmi Allianz
          </a>
        </div>
      </section>

      {/* Search & Filter Panel */}
      <div className="pg-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk, manfaat, atau premi (mis. warisan, as-charged, 168 kondisi, wakaf, travel, DPLK)..."
              className="pg-input pl-10"
            />
          </div>
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            aria-label="Filter Entitas Allianz"
            className="pg-input md:w-56"
          >
            {ENTITIES.map((ent) => (
              <option key={ent} value={ent}>
                {ent === "Semua" ? "Semua Entitas Allianz" : ent}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {(["Semua", ...PRODUCT_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                  isActive
                    ? "bg-[#003781] text-white border-[#003781] shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200/90 hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                {cat}{" "}
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${
                    isActive ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Content */}
      {filteredProducts.length === 0 ? (
        <div className="pg-card p-10 text-center space-y-2">
          <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-800">
            Tidak ada produk yang cocok dengan pencarian Anda.
          </div>
          <p className="text-xs text-slate-500">
            Coba ubah kata kunci atau reset filter kategori dan entitas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Product List */}
          <div className="lg:col-span-4 space-y-2.5 lg:max-h-[78vh] lg:overflow-y-auto pg-scroll pr-1">
            {filteredProducts.map((product) => {
              const isSelected = activeProduct?.id === product.id;
              const illus = PRODUCT_ILLUSTRATIONS[product.id];
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProductId(product.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-[background-color,border-color,box-shadow] duration-150 ${
                    isSelected
                      ? "bg-blue-50/75 border-[#003781] shadow-card-hover"
                      : "bg-white border-transparent ring-1 ring-slate-200/80 hover:ring-blue-300 hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-sm text-slate-900 leading-snug">
                      {product.name}
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold shrink-0 ${
                        CATEGORY_BADGE_STYLES[product.category]
                      }`}
                    >
                      {product.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {product.tagline}
                  </p>

                  {illus && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100/90 text-[11px] font-semibold text-slate-800">
                      <Wallet className="w-3 h-3 text-[#003781] shrink-0" />
                      <span className="truncate">Contoh: {illus.premiumAmount}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500">
                    <span className="font-medium text-slate-700">{product.entity}</span>
                    <span>•</span>
                    <span>{product.type}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Product Detail + Illustration + Timeline */}
          {activeProduct && (
            <article className="lg:col-span-8 pg-card overflow-hidden">
              {/* Product Detail Header */}
              <div className="p-5 sm:p-6 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 border-b border-slate-200/80 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${
                          CATEGORY_BADGE_STYLES[activeProduct.category]
                        }`}
                      >
                        {activeProduct.category}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-semibold">
                        {activeProduct.entity}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-medium">
                        {activeProduct.type}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      {activeProduct.name}
                    </h2>
                    <p className="text-sm text-[#003781] font-semibold">{activeProduct.tagline}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyWhatsapp(activeProduct)}
                      className="pg-btn-primary text-xs px-3.5 py-2"
                    >
                      {copiedId === activeProduct.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Ilustrasi Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Salin Ilustrasi WA
                        </>
                      )}
                    </button>
                    <a
                      href={activeProduct.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pg-btn-secondary text-xs px-3 py-2"
                    >
                      Resmi
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* View Mode Tabs */}
                <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/60 rounded-xl w-fit">
                  {[
                    { id: "all", label: "Lengkap (Semua)" },
                    { id: "illustration", label: "Contoh Premi & Timeline" },
                    { id: "details", label: "Manfaat, RIPLAY & Tips" },
                  ].map((tab) => {
                    const active = detailTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDetailTab(tab.id as DetailTab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                          active
                            ? "bg-white text-[#003781] shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-6">
                {/* SECTION 1: CONTOH PREMI, BENEFIT & TIMELINE ILUSTRASI */}
                {activeIllustration && (detailTab === "all" || detailTab === "illustration") && (
                  <section className="space-y-5">
                    {/* Persona + Premium Spotlight */}
                    <div className="rounded-2xl overflow-hidden border border-blue-200/80 bg-gradient-to-br from-[#071a3d] via-[#003781] to-blue-700 text-white shadow-md">
                      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                            <UserCircle2 className="w-4 h-4 text-sky-300" />
                            Contoh Profil Nasabah
                          </div>
                          <div className="text-base sm:text-lg font-extrabold leading-snug">
                            {activeIllustration.personaTitle}
                          </div>
                          <p className="text-xs text-blue-100/85 leading-relaxed">
                            {activeIllustration.personaDetail}
                          </p>
                        </div>

                        <div className="rounded-xl bg-white/12 backdrop-blur-sm ring-1 ring-white/20 p-4 md:min-w-[240px] shrink-0">
                          <div className="text-[11px] font-semibold text-sky-200 uppercase tracking-wider">
                            {activeIllustration.premiumLabel}
                          </div>
                          <div className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 tracking-tight">
                            {activeIllustration.premiumAmount}
                          </div>
                          <div className="text-[11px] text-blue-100/90 mt-1.5 leading-snug">
                            {activeIllustration.paymentSummary}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 py-2.5 bg-black/20 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs text-sky-100">
                        <Shield className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span className="font-medium">{activeIllustration.coverageSummary}</span>
                      </div>
                    </div>

                    {/* Benefit / Santunan Highlight Cards */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#003781]" />
                        Contoh Benefit &amp; Santunan
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeIllustration.benefitMetrics.map((metric, idx) => {
                          const style = METRIC_ACCENT_STYLES[metric.accent ?? "blue"];
                          return (
                            <div
                              key={idx}
                              className={`rounded-xl border border-slate-200/80 border-t-[3px] ${style.border} ${style.bg} p-3.5`}
                            >
                              <div className="text-[11px] font-semibold text-slate-600">
                                {metric.label}
                              </div>
                              <div className={`text-lg font-extrabold mt-0.5 ${style.value}`}>
                                {metric.value}
                              </div>
                              {metric.sub && (
                                <div className="text-[11px] text-slate-600 mt-0.5">
                                  {metric.sub}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Visual Timeline Illustration */}
                    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <span className="h-6 w-6 rounded-lg bg-[#003781] text-white flex items-center justify-center">
                              <Clock className="w-3.5 h-3.5" />
                            </span>
                            {activeIllustration.timelineTitle}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Alur kronologis premi, proteksi, hingga pencairan manfaat agar mudah
                            dipahami
                          </p>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-blue-600" /> Mulai
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-amber-500" /> Milestone
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-rose-600" /> Klaim
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-emerald-600" /> Manfaat
                          </span>
                        </div>
                      </div>

                      {/* Vertical Timeline Steps */}
                      <ol className="relative space-y-4 pl-1">
                        {/* Vertical connecting rail */}
                        <div
                          className="pointer-events-none absolute left-[19px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-blue-300 via-slate-300 to-emerald-300"
                          aria-hidden="true"
                        />

                        {activeIllustration.timeline.map((step, idx) => {
                          const cfg = TIMELINE_TONE_CONFIG[step.tone];
                          const StepIcon = cfg.icon;
                          return (
                            <li key={idx} className="relative flex items-start gap-3.5">
                              {/* Node Icon */}
                              <div
                                className={`relative z-10 h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${cfg.nodeBg}`}
                              >
                                <StepIcon className="w-4 h-4" />
                              </div>

                              {/* Step Card */}
                              <div
                                className={`flex-1 min-w-0 rounded-xl border p-3.5 shadow-xs ${cfg.cardBorder}`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-900">
                                      {step.phase}
                                    </span>
                                    {step.ageOrPeriod && (
                                      <span className="text-[11px] text-slate-500 font-medium">
                                        · {step.ageOrPeriod}
                                      </span>
                                    )}
                                  </div>
                                  <span
                                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${cfg.pillBg}`}
                                  >
                                    {step.amountHighlight}
                                  </span>
                                </div>
                                <div className="text-sm font-bold text-slate-900 leading-snug">
                                  {step.title}
                                </div>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                  {step.description}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </div>

                    {/* Scenario Comparison Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {activeIllustration.scenarios.map((sc, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-4 space-y-1.5 ${
                            sc.tone === "positive"
                              ? "bg-emerald-50/50 border-emerald-200/80"
                              : "bg-rose-50/50 border-rose-200/80"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span
                              className={`text-xs font-bold ${
                                sc.tone === "positive" ? "text-emerald-900" : "text-rose-900"
                              }`}
                            >
                              {sc.title}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                sc.tone === "positive"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {sc.badge}
                            </span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed ${
                              sc.tone === "positive" ? "text-emerald-950/90" : "text-rose-950/90"
                            }`}
                          >
                            {sc.outcome}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Educational Disclaimer */}
                    <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3 flex items-start gap-2 text-[11px] text-amber-950 leading-relaxed">
                      <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{activeIllustration.disclaimer}</span>
                    </div>
                  </section>
                )}

                {/* SECTION 2: RINGKASAN, MANFAAT, RIPLAY & TIPS AGEN */}
                {(detailTab === "all" || detailTab === "details") && (
                  <section className="space-y-5 pt-1">
                    {detailTab === "all" && (
                      <div className="border-t border-slate-200/80 pt-5" />
                    )}

                    {/* Ringkasan Produk */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#003781]" />
                        Ringkasan Produk
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {activeProduct.summary}
                      </p>
                    </div>

                    {/* Manfaat & Keunggulan Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Manfaat Utama
                        </h3>
                        <ul className="space-y-2">
                          {activeProduct.keyBenefits.map((benefit, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          Keunggulan &amp; Poin Penting
                        </h3>
                        <ul className="space-y-2">
                          {activeProduct.highlights.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Ketentuan Umum & RIPLAY */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs">
                      {(activeProduct.eligibility.entryAge || activeRiplay) && (
                        <div>
                          <div className="text-slate-500 font-medium">Usia Masuk</div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {activeProduct.eligibility.entryAge ??
                              `${activeRiplay?.minEntryAgeYears} – ${activeRiplay?.maxEntryAgeYears} tahun (RIPLAY)`}
                          </div>
                        </div>
                      )}
                      {activeProduct.eligibility.coveragePeriod && (
                        <div>
                          <div className="text-slate-500 font-medium">Masa Pertanggungan</div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {activeProduct.eligibility.coveragePeriod}
                          </div>
                        </div>
                      )}
                      {activeProduct.eligibility.paymentTerm && (
                        <div>
                          <div className="text-slate-500 font-medium">
                            Pembayaran Premi / Kontribusi
                          </div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {activeProduct.eligibility.paymentTerm}
                          </div>
                        </div>
                      )}
                      {activeProduct.eligibility.currency && (
                        <div>
                          <div className="text-slate-500 font-medium">Mata Uang</div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {activeProduct.eligibility.currency}
                          </div>
                        </div>
                      )}
                    </div>

                    {activeRiplay && activeRiplay.riplayNotes.length > 0 && (
                      <div className="rounded-xl border border-blue-200/70 bg-blue-50/40 p-4 space-y-1.5">
                        <div className="text-xs font-bold text-[#003781] flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" />
                          Catatan Kunci RIPLAY
                        </div>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {activeRiplay.riplayNotes.map((note, idx) => (
                            <li key={idx}>• {note}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Target Nasabah & Pitching Tip */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="border border-slate-200/80 rounded-xl p-4 bg-white">
                        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-600" />
                          Target Nasabah yang Tepat
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {activeProduct.targetAudience}
                        </p>
                      </div>

                      <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-4">
                        <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                          Tips Pitching Agen (LifeChanger)
                        </div>
                        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                          {activeProduct.agentPitchTip}
                        </p>
                      </div>
                    </div>

                    {/* Footer Link */}
                    <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>Detail RIPLAY &amp; syarat resmi tersedia di situs Allianz Indonesia.</span>
                      <a
                        href={activeProduct.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#003781] hover:underline shrink-0"
                      >
                        Buka Halaman Resmi Allianz
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </section>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
