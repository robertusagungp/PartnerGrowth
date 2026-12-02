"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/formatters";
import { Shield } from "lucide-react";

interface PartnerRow {
  partnerId: string;
  fullName: string;
  careerLevel: string;
  onboardingCompleted: boolean;
  verifiedAlp: string;
  unverifiedAlp: string;
  activityCount: number;
  dataStatus: string;
}

export default function NetworkPage() {
  const [data, setData] = useState<{
    partners: PartnerRow[];
    totalPartners: number;
    totalTeamVerifiedAlp: string;
    privacyNotice: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/network")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <div className="text-sm text-slate-500">Memuat data jaringan...</div>;
  if (data.error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
        {data.error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Network — Performa Tim</h1>
        <p className="text-sm text-slate-500">
          Metrik teragregasi tanpa penghitungan ganda untuk partner yang terotorisasi.
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-900 flex items-center gap-2">
        <Shield className="w-4 h-4 shrink-0" />
        <span>{data.privacyNotice}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Partner Terotorisasi</div>
          <div className="text-xl font-semibold text-slate-900 mt-1">{data.totalPartners}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total ALP Tim Terverifikasi</div>
          <div className="text-xl font-semibold text-slate-900 mt-1">
            {formatIDR(data.totalTeamVerifiedAlp)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Partner</th>
              <th className="px-4 py-3">Level Karier</th>
              <th className="px-4 py-3">ALP Terverifikasi</th>
              <th className="px-4 py-3">ALP Belum Verifikasi</th>
              <th className="px-4 py-3">Aktivitas</th>
              <th className="px-4 py-3">Status Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.partners.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Belum ada partner langsung di jaringan Anda.
                </td>
              </tr>
            ) : (
              data.partners.map((p) => (
                <tr key={p.partnerId}>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.fullName}</td>
                  <td className="px-4 py-3 text-slate-700">{p.careerLevel}</td>
                  <td className="px-4 py-3 text-slate-900">{formatIDR(p.verifiedAlp)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatIDR(p.unverifiedAlp)}</td>
                  <td className="px-4 py-3 text-slate-700">{p.activityCount}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.dataStatus}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
