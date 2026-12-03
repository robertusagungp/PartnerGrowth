"use client";

import { useMemo, useState } from "react";
import {
  ALLIANZ_PRODUCTS,
  PRODUCT_CATEGORIES,
  type AllianzProduct,
  type ProductCategory,
} from "@/data/allianz-products";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Search,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";

const CATEGORY_BADGE_STYLES: Record<ProductCategory, string> = {
  "Asuransi Jiwa": "bg-blue-50 text-blue-700 border-blue-200",
  "Asuransi Kesehatan": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Penyakit Kritis": "bg-rose-50 text-rose-700 border-rose-200",
  "Asuransi Syariah": "bg-teal-50 text-teal-700 border-teal-200",
  "Asuransi Tambahan (Rider)": "bg-violet-50 text-violet-700 border-violet-200",
  "Asuransi Umum": "bg-amber-50 text-amber-800 border-amber-200",
  "Kumpulan & Pensiun": "bg-slate-100 text-slate-700 border-slate-300",
};

const ENTITIES = ["Semua", "Allianz Life", "Allianz Syariah", "Allianz Utama", "DPLK Allianz"] as const;

export default function AllianzProductsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "Semua">("Semua");
  const [selectedEntity, setSelectedEntity] = useState<string>("Semua");
  const [selectedProductId, setSelectedProductId] = useState<string>(ALLIANZ_PRODUCTS[0]?.id ?? "");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALLIANZ_PRODUCTS.filter((p) => {
      if (selectedCategory !== "Semua" && p.category !== selectedCategory) return false;
      if (selectedEntity !== "Semua" && p.entity !== selectedEntity) return false;
      if (!q) return true;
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
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedCategory, selectedEntity]);

  const activeProduct: AllianzProduct | undefined = useMemo(() => {
    return (
      filteredProducts.find((p) => p.id === selectedProductId) ?? filteredProducts[0]
    );
  }, [filteredProducts, selectedProductId]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: ALLIANZ_PRODUCTS.length };
    for (const cat of PRODUCT_CATEGORIES) {
      counts[cat] = ALLIANZ_PRODUCTS.filter((p) => p.category === cat).length;
    }
    return counts;
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">Materi Produk Allianz</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium">
              {ALLIANZ_PRODUCTS.length} Produk
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Knowledge base lengkap produk resmi Allianz Indonesia (sumber: allianz.co.id)
          </p>
        </div>
        <a
          href="https://www.allianz.co.id/produk.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 self-start"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Buka Situs Resmi Allianz
        </a>
      </div>

      {/* Search & Entity Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk, manfaat (mis. as-charged, warisan, wakaf, 168 kondisi, travel)..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            aria-label="Filter Entitas Allianz"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {ENTITIES.map((ent) => (
              <option key={ent} value={ent}>
                {ent === "Semua" ? "Semua Entitas Allianz" : ent}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(["Semua", ...PRODUCT_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
                  isActive
                    ? "bg-blue-700 text-white border-blue-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat} ({categoryCounts[cat] ?? 0})
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Content */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-medium text-slate-800">
            Tidak ada produk yang cocok dengan pencarian Anda.
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Coba ubah kata kunci atau reset filter kategori dan entitas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Product List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[72vh] overflow-y-auto pr-1">
            {filteredProducts.map((product) => {
              const isSelected = activeProduct?.id === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProductId(product.id)}
                  className={`w-full text-left p-4 rounded-xl border transition ${
                    isSelected
                      ? "bg-blue-50/70 border-blue-600 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-slate-900">{product.name}</div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0 ${
                        CATEGORY_BADGE_STYLES[product.category]
                      }`}
                    >
                      {product.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{product.tagline}</p>
                  <div className="flex items-center gap-2 mt-2.5 text-[11px] text-slate-500">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {product.entity}
                    </span>
                    <span>•</span>
                    <span>{product.type}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Product Detail Panel */}
          {activeProduct && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5 lg:sticky lg:top-4">
              {/* Top Title & Meta */}
              <div className="border-b border-slate-200 pb-4">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                      CATEGORY_BADGE_STYLES[activeProduct.category]
                    }`}
                  >
                    {activeProduct.category}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                    {activeProduct.entity}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {activeProduct.type}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">{activeProduct.name}</h2>
                <p className="text-sm text-blue-700 font-medium mt-1">{activeProduct.tagline}</p>
              </div>

              {/* Ringkasan Materi */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-blue-700" />
                  Ringkasan Produk
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">{activeProduct.summary}</p>
              </div>

              {/* Manfaat Utama */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Manfaat Utama
                </h3>
                <ul className="space-y-2">
                  {activeProduct.keyBenefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Keunggulan Produk */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Keunggulan & Poin Penting
                </h3>
                <ul className="space-y-2">
                  {activeProduct.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ketentuan Umum */}
              {(activeProduct.eligibility.entryAge ||
                activeProduct.eligibility.coveragePeriod ||
                activeProduct.eligibility.currency ||
                activeProduct.eligibility.paymentTerm) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
                  {activeProduct.eligibility.entryAge && (
                    <div>
                      <div className="text-slate-500">Usia Masuk</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {activeProduct.eligibility.entryAge}
                      </div>
                    </div>
                  )}
                  {activeProduct.eligibility.coveragePeriod && (
                    <div>
                      <div className="text-slate-500">Masa Pertanggungan</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {activeProduct.eligibility.coveragePeriod}
                      </div>
                    </div>
                  )}
                  {activeProduct.eligibility.paymentTerm && (
                    <div>
                      <div className="text-slate-500">Pembayaran Premi/Kontribusi</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {activeProduct.eligibility.paymentTerm}
                      </div>
                    </div>
                  )}
                  {activeProduct.eligibility.currency && (
                    <div>
                      <div className="text-slate-500">Mata Uang</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {activeProduct.eligibility.currency}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Target Nasabah & Pitching Tip */}
              <div className="grid grid-cols-1 gap-3">
                <div className="border border-slate-200 rounded-lg p-3.5">
                  <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1">
                    <Users className="w-3.5 h-3.5 text-slate-600" />
                    Target Nasabah yang Tepat
                  </div>
                  <p className="text-sm text-slate-700">{activeProduct.targetAudience}</p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5">
                  <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-1">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                    Tips Pitching Agen (LifeChanger)
                  </div>
                  <p className="text-sm text-amber-950">{activeProduct.agentPitchTip}</p>
                </div>
              </div>

              {/* Footer Link */}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Detail RIPLAY & syarat resmi tersedia di situs Allianz Indonesia.</span>
                <a
                  href={activeProduct.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline shrink-0 ml-2"
                >
                  Halaman Resmi
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
