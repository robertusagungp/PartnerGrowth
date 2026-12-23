"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  calculateFNA,
  type FnaInput,
  type PrinciplePreference,
  type StructurePreference,
} from "@/calculations/fna";
import { formatIDR } from "@/lib/formatters";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

const INITIAL_INPUT: FnaInput = {
  prospectName: "",
  age: 32,
  dependentsCount: 2,
  principle: "Semua",
  structurePreference: "Semua",
  monthlyIncome: 20_000_000,
  monthlyExpense: 12_000_000,
  totalDebt: 500_000_000,
  liquidAssets: 100_000_000,
  existingLifeUP: 0,
  incomeProtectionYears: 5,
  criticalIllnessYears: 3,
  existingHealthCover: "BPJS",
  needHealthUpgrade: true,
  needCriticalIllness: true,
  needEducation: false,
  needLegacy: false,
  needHajiUmrah: false,
  isBusinessOwner: false,
  employeeCount: 5,
  needTravel: false,
  needVehicle: false,
  needProperty: false,
};

export default function FnaCalculatorPage() {
  const [input, setInput] = useState<FnaInput>(INITIAL_INPUT);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateFNA(input), [input]);

  function updateNumber(field: keyof FnaInput, raw: string) {
    const num = Number(raw.replace(/[^\d]/g, "")) || 0;
    setInput((prev) => ({ ...prev, [field]: num }));
  }

  function buildWhatsappSummary(): string {
    const name = input.prospectName.trim() || "Bapak/Ibu";
    const topProducts = result.recommendations
      .slice(0, 4)
      .map(
        (r, i) =>
          `${i + 1}. *${r.product.name}* (${r.product.entity}) — ${r.matchReasons[0] ?? r.product.tagline}`
      )
      .join("\n");

    return [
      `Halo ${name}, berikut ringkasan *Analisis Kebutuhan Proteksi (FNA)* untuk profil usia ${input.age} tahun:`,
      "",
      `• *Gap Proteksi Jiwa Ideal*: ${formatIDR(result.lifeProtectionGap)}`,
      `• *Target Dana Penyakit Kritis (${input.criticalIllnessYears} thn)*: ${formatIDR(result.criticalIllnessTarget)}`,
      `• *Budget Proteksi Sehat (5–10%)*: ${formatIDR(result.recommendedMonthlyBudgetMin)} – ${formatIDR(result.recommendedMonthlyBudgetMax)} / bulan`,
      `• *Catatan Kesehatan*: ${result.healthStatusNote}`,
      "",
      "*Rekomendasi Produk Sesuai Ketentuan RIPLAY Allianz*:",
      topProducts || "- Silakan konsultasi untuk penyesuaian profil.",
      "",
      "Kalau ada angka yang ingin disesuaikan, kabari ya agar saya buatkan ilustrasinya.",
    ].join("\n");
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildWhatsappSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-hero-gradient text-white p-6 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full bg-white/15 ring-1 ring-white/25 text-sky-100 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
              Tervalidasi RIPLAY
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Kalkulator Kebutuhan Proteksi (FNA)
          </h1>
          <p className="text-sm text-blue-100/85 max-w-2xl">
            Hitung gap proteksi nasabah dan cocokkan langsung dengan syarat usia masuk &amp;
            ketentuan RIPLAY produk Allianz.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl bg-white text-[#003781] hover:bg-blue-50 shadow-sm self-start sm:self-center shrink-0 transition"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Ringkasan FNA Tersalin
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Salin Ringkasan FNA ke WA
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: INPUTS */}
        <div className="lg:col-span-5 space-y-4">
          {/* Profil Dasar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">1. Profil &amp; Preferensi Nasabah</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-slate-600 mb-1">Nama Prospek (Opsional)</label>
                <input
                  type="text"
                  value={input.prospectName}
                  onChange={(e) => setInput((p) => ({ ...p, prospectName: e.target.value }))}
                  placeholder="Contoh: Pak Budi"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Usia Masuk (Tahun)</label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={input.age}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, age: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Jumlah Tanggungan</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={input.dependentsCount}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      dependentsCount: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Prinsip Produk</label>
                <select
                  value={input.principle}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, principle: e.target.value as PrinciplePreference }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Semua">Semua (Konvensional &amp; Syariah)</option>
                  <option value="Konvensional">Konvensional</option>
                  <option value="Syariah">Syariah (AlliSya)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Struktur Produk</label>
                <select
                  value={input.structurePreference}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      structurePreference: e.target.value as StructurePreference,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Semua">Fleksibel (Semua Tipe)</option>
                  <option value="Tradisional">Tradisional Murni</option>
                  <option value="Unit Link">Unit Link (PAYDI)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Finansial */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">2. Data Finansial (IDR)</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Penghasilan Bersih / Bln</label>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={input.monthlyIncome}
                  onChange={(e) => updateNumber("monthlyIncome", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Pengeluaran Keluarga / Bln</label>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={input.monthlyExpense}
                  onChange={(e) => updateNumber("monthlyExpense", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Total Hutang / KPR</label>
                <input
                  type="number"
                  min={0}
                  step={10000000}
                  value={input.totalDebt}
                  onChange={(e) => updateNumber("totalDebt", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Dana Darurat / Aset Likuid</label>
                <input
                  type="number"
                  min={0}
                  step={10000000}
                  value={input.liquidAssets}
                  onChange={(e) => updateNumber("liquidAssets", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">UP Jiwa Eksisting</label>
                <input
                  type="number"
                  min={0}
                  step={50000000}
                  value={input.existingLifeUP}
                  onChange={(e) => updateNumber("existingLifeUP", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Proteksi Penghasilan (Thn)</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={input.incomeProtectionYears}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      incomeProtectionYears: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Kebutuhan Proteksi & Tambahan */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              3. Kebutuhan Kesehatan &amp; Prioritas Khusus
            </h2>

            <div className="text-xs space-y-2">
              <label className="block text-slate-600">Proteksi Kesehatan Eksisting</label>
              <select
                value={input.existingHealthCover}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    existingHealthCover: e.target.value as FnaInput["existingHealthCover"],
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Belum Ada">Belum Ada</option>
                <option value="BPJS">Hanya BPJS</option>
                <option value="Asuransi Kantor">Asuransi Kantor</option>
                <option value="Asuransi Pribadi">Sudah Punya Asuransi Pribadi</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-700">
              {[
                { key: "needHealthUpgrade", label: "Kartu Kesehatan / Upgrade RS" },
                { key: "needCriticalIllness", label: "Proteksi Penyakit Kritis & Kanker" },
                { key: "needEducation", label: "Dana Pendidikan Anak (+ Payor)" },
                { key: "needLegacy", label: "Warisan / Legacy / Wakaf" },
                { key: "needHajiUmrah", label: "Dana Ibadah Haji / Umrah" },
                { key: "isBusinessOwner", label: "Pemilik Usaha / UKM" },
                { key: "needTravel", label: "Sering Travel (TravelPRO)" },
                { key: "needVehicle", label: "Asuransi Mobil (MobilKu)" },
                { key: "needProperty", label: "Asuransi Rumah / Properti" },
              ].map((item) => {
                const k = item.key as keyof FnaInput;
                return (
                  <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(input[k])}
                      onChange={(e) => setInput((p) => ({ ...p, [k]: e.target.checked }))}
                      className="rounded border-slate-300 text-blue-700"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>

            {input.isBusinessOwner && (
              <div className="pt-2 border-t border-slate-100 text-xs">
                <label className="block text-slate-600 mb-1">
                  Jumlah Karyawan (untuk syarat min. peserta RIPLAY Kumpulan)
                </label>
                <input
                  type="number"
                  min={1}
                  value={input.employeeCount}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      employeeCount: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: RESULTS & RIPLAY MATCHING */}
        <div className="lg:col-span-7 space-y-4">
          {/* KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Gap Proteksi Jiwa Ideal</div>
              <div className="text-lg font-bold text-blue-800 mt-1">
                {formatIDR(result.lifeProtectionGap)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Total kebutuhan: {formatIDR(result.lifeProtectionTotalNeed)}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">
                Target Dana Sakit Kritis ({input.criticalIllnessYears} Thn)
              </div>
              <div className="text-lg font-bold text-rose-700 mt-1">
                {formatIDR(result.criticalIllnessTarget)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Penyangga biaya hidup saat pemulihan
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Budget Premi Sehat (5–10%)</div>
              <div className="text-sm font-bold text-emerald-700 mt-1">
                {formatIDR(result.recommendedMonthlyBudgetMin)} –{" "}
                {formatIDR(result.recommendedMonthlyBudgetMax)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Per bulan agar cashflow aman</div>
            </div>
          </div>

          {/* Health Status Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-950 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Analisis Proteksi Medis: </span>
              {result.healthStatusNote}
            </div>
          </div>

          {/* Eligible Recommendations */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Rekomendasi Produk Sesuai RIPLAY ({result.recommendations.length})
              </h2>
              <Link
                href="/workspace/produk"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Semua Materi Produk
              </Link>
            </div>

            {result.recommendations.length === 0 ? (
              <div className="text-sm text-slate-500 py-4 text-center">
                Belum ada produk yang cocok dengan kombinasi filter saat ini. Coba ubah preferensi prinsip atau struktur produk.
              </div>
            ) : (
              <div className="space-y-3">
                {result.recommendations.map(({ product, riplay, matchReasons, role }) => (
                  <div
                    key={product.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-2.5 hover:border-blue-300 transition"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
                            {role}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                            {product.entity}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                            Usia Masuk RIPLAY: {riplay.minEntryAgeYears}–{riplay.maxEntryAgeYears} thn
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900">{product.name}</h3>
                        <p className="text-xs text-slate-600">{product.tagline}</p>
                      </div>

                      <a
                        href={product.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline shrink-0"
                      >
                        RIPLAY Resmi
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="text-xs text-slate-700 space-y-1">
                      {matchReasons.slice(0, 2).map((reason, idx) => (
                        <div key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{reason}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-600 space-y-1">
                      <div className="font-semibold text-slate-800">Poin Kunci RIPLAY:</div>
                      {riplay.riplayNotes.map((note, idx) => (
                        <div key={idx}>• {note}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ineligible Products per RIPLAY */}
          {result.ineligibleByRiplay.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Produk yang Disaring Keluar oleh Aturan RIPLAY ({result.ineligibleByRiplay.length})
              </div>
              <ul className="space-y-1 text-xs text-amber-950">
                {result.ineligibleByRiplay.map(({ product, reason }) => (
                  <li key={product.id}>
                    • <strong>{product.name}</strong>: {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
