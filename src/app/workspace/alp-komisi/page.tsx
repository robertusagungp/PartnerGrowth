"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/formatters";

export default function AlpKomisiPage() {
  const [alpSummary, setAlpSummary] = useState<Record<string, string> | null>(null);
  const [commSummary, setCommSummary] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/alp").then((r) => r.json()),
      fetch("/api/commissions").then((r) => r.json()),
    ])
      .then(([alp, comm]) => {
        setAlpSummary(alp.summary ?? null);
        setCommSummary(comm.summary ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-slate-500">Memuat data ALP & Komisi...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Produksi ALP & Simulasi Komisi</h1>
        <p className="text-sm text-slate-500">
          Produksi terverifikasi, belum terverifikasi, dan estimasi dipisahkan secara ketat.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="ALP Terverifikasi" value={formatIDR(alpSummary?.verifiedAlp)} />
        <Card label="ALP Belum Terverifikasi" value={formatIDR(alpSummary?.unverifiedAlp)} />
        <Card label="ALP Diajukan (Submitted)" value={formatIDR(alpSummary?.submittedAlp)} />
        <Card label="ALP Estimasi" value={formatIDR(alpSummary?.estimatedAlp)} />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Ringkasan Komisi (Mode Simulasi 23%)
          </h2>
          <span className="text-xs px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-medium">
            Simulasi — Bukan Aturan Resmi
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <Card label="Komisi Potensial" value={formatIDR(commSummary?.potentialCommission)} />
          <Card label="Komisi Belum Terverifikasi" value={formatIDR(commSummary?.unverifiedCommission)} />
          <Card label="Komisi Dibayarkan" value={formatIDR(commSummary?.paidCommission)} />
        </div>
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
