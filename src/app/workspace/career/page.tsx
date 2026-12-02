"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/formatters";

export default function CareerJourneyPage() {
  const [data, setData] = useState<{
    rule: { name: string; personalAlpTarget: string; recruitmentTarget: number; isSimulation: boolean };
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

  if (!data) return <div className="text-sm text-slate-500">Memuat perjalanan karier...</div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Perjalanan Karier (BE → BP)</h1>
          <p className="text-sm text-slate-500">{data.rule.name}</p>
        </div>
        {data.rule.isSimulation && (
          <span className="text-xs px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-medium">
            Mode Simulasi (Target Konfigurabel)
          </span>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-slate-700">Progres Target ALP Pribadi</span>
          <span className="font-semibold text-blue-700">{data.progress.personalAlpProgressPct}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700"
            style={{ width: `${Math.min(100, data.progress.personalAlpProgressPct)}%` }}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
          <div>
            <div className="text-xs text-slate-500">Target ALP</div>
            <div className="font-semibold text-slate-900">
              {formatIDR(data.rule.personalAlpTarget)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Sisa Gap Target</div>
            <div className="font-semibold text-slate-900">
              {formatIDR(data.progress.personalAlpGap)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Status Kelayakan</div>
            <div className="font-semibold text-slate-900">{data.progress.eligibilityState}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
