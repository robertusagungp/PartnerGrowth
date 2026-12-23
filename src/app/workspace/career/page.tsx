"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/formatters";
import { Award, Target, TrendingUp, CheckCircle2, Info } from "lucide-react";

export default function CareerJourneyPage() {
  const [data, setData] = useState<{
    rule: {
      name: string;
      personalAlpTarget: string;
      recruitmentTarget: number;
      isSimulation: boolean;
    };
    progress: {
      personalAlpProgressPct: number;
      personalAlpGap: string;
      projectedPersonalAlpWithPipeline: string;
      eligibilityState: string;
    };
  } | null>(null);

  useEffect(() => {
    fetch("/api/career")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-slate-200/70 animate-pulse" />
        <div className="h-44 rounded-2xl bg-slate-200/70 animate-pulse" />
      </div>
    );
  }

  const pct = Math.min(100, Math.max(0, data.progress.personalAlpProgressPct));

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-hero-gradient text-white p-6 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200">
            <Award className="w-4 h-4" /> Jalur Promosi Partner
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Perjalanan Karier (BE → BP)</h1>
          <p className="text-sm text-blue-100/85">{data.rule.name}</p>
        </div>
        {data.rule.isSimulation && (
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-amber-400/20 ring-1 ring-amber-300/40 text-amber-100 font-semibold self-start sm:self-center">
            <Info className="w-3.5 h-3.5" />
            Mode Simulasi (Target Konfigurabel)
          </span>
        )}
      </div>

      <div className="pg-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Progres Target ALP Pribadi
            </div>
            <div className="text-sm text-slate-600 mt-0.5">
              Proyeksi dengan pipeline aktif:{" "}
              <strong className="text-slate-900">
                {formatIDR(data.progress.projectedPersonalAlpWithPipeline)}
              </strong>
            </div>
          </div>
          <span className="text-2xl font-extrabold text-[#003781]">{pct}%</span>
        </div>

        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden ring-1 ring-slate-200/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#003781] via-blue-600 to-sky-500 transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Target className="w-3.5 h-3.5 text-[#003781]" /> Target ALP
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {formatIDR(data.rule.personalAlpTarget)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <TrendingUp className="w-3.5 h-3.5 text-amber-600" /> Sisa Gap Target
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {formatIDR(data.progress.personalAlpGap)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Status Kelayakan
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {data.progress.eligibilityState}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
