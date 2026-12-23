"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatDateJakarta } from "@/lib/formatters";
import { CheckCircle2, Calculator, Wallet, Info } from "lucide-react";

interface AlpRecordItem {
  id: string;
  productName: string;
  policyReference: string | null;
  eligibleAlp: string;
  status: string;
  recognizedAt: string;
  contact?: { id: string; displayName: string } | null;
}

export default function AlpKomisiPage() {
  const [alpSummary, setAlpSummary] = useState<Record<string, string> | null>(null);
  const [alpRecords, setAlpRecords] = useState<AlpRecordItem[]>([]);
  const [commSummary, setCommSummary] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const [alp, comm] = await Promise.all([
      fetch("/api/alp").then((r) => r.json()),
      fetch("/api/commissions").then((r) => r.json()),
    ]);
    setAlpSummary(alp.summary ?? null);
    setAlpRecords(alp.records ?? []);
    setCommSummary(comm.summary ?? null);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function toggleVerify(id: string, nextStatus: "VERIFIED" | "UNVERIFIED") {
    const res = await fetch("/api/alp", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    if (res.ok) loadData();
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-slate-200/70 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-hero-gradient text-white p-6 shadow-lg">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200">
            <Calculator className="w-4 h-4" /> Produksi &amp; Simulasi Pendapatan
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Produksi ALP &amp; Simulasi Komisi
          </h1>
          <p className="text-sm text-blue-100/85 max-w-2xl">
            Kontak berstatus <strong className="text-white">Closed Won</strong> di Bank Nama
            otomatis masuk sebagai ALP Belum Terverifikasi dan simulasi komisi 23%.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="ALP Terverifikasi" value={formatIDR(alpSummary?.verifiedAlp)} accent="emerald" />
        <Card
          label="ALP Belum Terverifikasi"
          value={formatIDR(alpSummary?.unverifiedAlp)}
          accent="amber"
        />
        <Card
          label="ALP Diajukan (Submitted)"
          value={formatIDR(alpSummary?.submittedAlp)}
          accent="blue"
        />
        <Card label="ALP Estimasi" value={formatIDR(alpSummary?.estimatedAlp)} accent="slate" />
      </div>

      <div className="pg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-blue-50 text-[#003781] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
            Ringkasan Komisi (Mode Simulasi 23%)
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
            <Info className="w-3.5 h-3.5 text-amber-600" />
            Simulasi — Bukan Aturan Resmi
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
          <SubCard label="Komisi Potensial" value={formatIDR(commSummary?.potentialCommission)} />
          <SubCard
            label="Komisi Belum Terverifikasi"
            value={formatIDR(commSummary?.unverifiedCommission)}
          />
          <SubCard
            label="Komisi Terkonfirmasi"
            value={formatIDR(commSummary?.confirmedCommission)}
          />
          <SubCard label="Komisi Dibayarkan" value={formatIDR(commSummary?.paidCommission)} />
        </div>
      </div>

      <div className="pg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-slate-50/70">
          <h2 className="text-sm font-bold text-slate-900">
            Rincian Catatan ALP (Termasuk Sinkronisasi Bank Nama Closed Won &amp; Estimated ALP)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Sumber / Produk</th>
                <th className="px-5 py-3">Kontak</th>
                <th className="px-5 py-3">Eligible ALP</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {alpRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Belum ada catatan ALP. Tandai kontak di Bank Nama sebagai{" "}
                    <strong className="text-slate-700">Closed Won</strong> dengan nilai ALP untuk
                    sinkronisasi otomatis.
                  </td>
                </tr>
              ) : (
                alpRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {r.productName}
                      {r.policyReference === "BANK_NAMA_SYNC" && (
                        <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
                          Sync Bank Nama
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{r.contact?.displayName ?? "-"}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatIDR(r.eligibleAlp)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          r.status === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : r.status === "ESTIMATED"
                              ? "bg-slate-100 text-slate-700 border border-slate-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDateJakarta(r.recognizedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.status === "UNVERIFIED" || r.status === "ESTIMATED" ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleVerify(r.id, "VERIFIED")}
                            className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verifikasi
                          </button>
                          {r.status === "ESTIMATED" && (
                            <span className="text-[11px] text-slate-500">Belum Terverifikasi</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-emerald-600">Terverifikasi</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const ACCENT_TOP = {
  emerald: "border-t-emerald-600",
  amber: "border-t-amber-500",
  blue: "border-t-blue-600",
  slate: "border-t-slate-400",
} as const;

function Card({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: keyof typeof ACCENT_TOP;
}) {
  return (
    <div className={`pg-card p-4 sm:p-5 border-t-[3px] ${ACCENT_TOP[accent]}`}>
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="text-xl font-extrabold text-slate-900 mt-1.5 tracking-tight">{value}</div>
    </div>
  );
}

function SubCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="text-base font-bold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
