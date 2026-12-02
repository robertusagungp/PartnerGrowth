"use client";

import { useEffect, useState } from "react";
import { SALES_STAGES } from "@/domain/constants";
import { formatIDR } from "@/lib/formatters";

interface SalesOpp {
  id: string;
  title: string;
  productName: string | null;
  stage: string;
  estimatedEligibleAlp: string;
  probability: string;
  nextAction: string | null;
  contact: { id: string; displayName: string };
}

export default function SalesPipelinePage() {
  const [opps, setOpps] = useState<SalesOpp[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/sales");
    if (res.ok) {
      const data = await res.json();
      setOpps(data.opportunities ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStage(id: string, stage: string) {
    const res = await fetch(`/api/sales/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (res.ok) load();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Pipeline Penjualan</h1>
        <p className="text-sm text-slate-500">
          Kelola peluang nasabah. Setiap perubahan tahap tersimpan ke riwayat stage di database.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Peluang</th>
              <th className="px-4 py-3">Kontak</th>
              <th className="px-4 py-3">Tahap</th>
              <th className="px-4 py-3">Est. Eligible ALP</th>
              <th className="px-4 py-3">Probabilitas</th>
              <th className="px-4 py-3">Langkah Berikutnya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Memuat pipeline...
                </td>
              </tr>
            ) : opps.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Belum ada peluang penjualan di workspace Anda.
                </td>
              </tr>
            ) : (
              opps.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {o.title}
                    {o.productName && (
                      <div className="text-xs text-slate-500 font-normal">{o.productName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{o.contact.displayName}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.stage}
                      onChange={(e) => updateStage(o.id, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      {SALES_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.key}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatIDR(o.estimatedEligibleAlp)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {Math.round(Number(o.probability) * 100)}%
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o.nextAction ?? "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
