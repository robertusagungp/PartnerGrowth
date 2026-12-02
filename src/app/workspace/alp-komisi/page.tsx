"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatDateJakarta } from "@/lib/formatters";
import { CheckCircle2 } from "lucide-react";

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

  if (loading) return <div className="text-sm text-slate-500">Memuat data ALP & Komisi...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Produksi ALP & Simulasi Komisi</h1>
        <p className="text-sm text-slate-500">
          Kontak berstatus <strong>Closed Won</strong> di Bank Nama otomatis masuk sebagai ALP
          Belum Terverifikasi dan simulasi komisi 23%.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="ALP Terverifikasi" value={formatIDR(alpSummary?.verifiedAlp)} />
        <Card label="ALP Belum Terverifikasi" value={formatIDR(alpSummary?.unverifiedAlp)} />
        <Card label="ALP Diajukan (Submitted)" value={formatIDR(alpSummary?.submittedAlp)} />
        <Card label="ALP Estimasi" value={formatIDR(alpSummary?.estimatedAlp)} />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Ringkasan Komisi (Mode Simulasi 23%)
          </h2>
          <span className="text-xs px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-medium">
            Simulasi — Bukan Aturan Resmi
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <Card label="Komisi Potensial" value={formatIDR(commSummary?.potentialCommission)} />
          <Card label="Komisi Belum Terverifikasi" value={formatIDR(commSummary?.unverifiedCommission)} />
          <Card label="Komisi Terkonfirmasi" value={formatIDR(commSummary?.confirmedCommission)} />
          <Card label="Komisi Dibayarkan" value={formatIDR(commSummary?.paidCommission)} />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Rincian Catatan ALP (Termasuk Sinkronisasi Bank Nama Closed Won & Estimated ALP)
          </h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Sumber / Produk</th>
              <th className="px-4 py-3">Kontak</th>
              <th className="px-4 py-3">Eligible ALP</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {alpRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Belum ada catatan ALP. Tandai kontak di Bank Nama sebagai{" "}
                  <strong>Closed Won</strong> dengan nilai ALP untuk sinkronisasi otomatis.
                </td>
              </tr>
            ) : (
              alpRecords.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {r.productName}
                    {r.policyReference === "BANK_NAMA_SYNC" && (
                      <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                        Sync Bank Nama
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.contact?.displayName ?? "-"}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatIDR(r.eligibleAlp)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                        r.status === "VERIFIED"
                          ? "bg-emerald-50 text-emerald-700"
                          : r.status === "ESTIMATED"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDateJakarta(r.recognizedAt)}
                  </td>
                  <td className="px-4 py-3">
                    {r.status === "UNVERIFIED" || r.status === "ESTIMATED" ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleVerify(r.id, "VERIFIED")}
                          className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verifikasi
                        </button>
                        {r.status === "ESTIMATED" && (
                          <span className="text-[11px] text-slate-500">Belum Terverifikasi</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Terverifikasi</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-lg font-semibold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
