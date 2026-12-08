"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatIDR, formatDateJakarta, formatDateTimeJakarta } from "@/lib/formatters";
import { Plus, AlertCircle, Calendar, ArrowUpRight } from "lucide-react";

interface SalesFunnelStage {
  stage: string;
  count: number;
  alp: number;
}

interface ScheduledPipelineItem {
  id: string;
  title: string;
  stage: string;
  plannedActivityAt: string;
  nextAction: string | null;
  contactName: string;
  relationshipType: string | null;
}

interface DashboardData {
  kpis: {
    totalContacts: number;
    activeCustomerProspects: number;
    activeRecruitmentProspects: number;
    potentialAlp: string;
    expectedAlp: string;
    actualVerifiedAlp: string;
    unverifiedAlp?: string;
    estimatedCommission: string;
    confirmedCommission: string;
  };
  priorities: {
    overdueFollowUps: Array<{ id: string; title: string; dueAt: string; contact?: { displayName: string } }>;
    upcomingActivities: Array<{ id: string; title: string; scheduledAt: string; activityType: string }>;
    scheduledPipeline?: ScheduledPipelineItem[];
    opportunitiesWithoutNextStep: Array<{ id: string; title: string; stage: string }>;
    onboardingCompleted: boolean;
  };
  funnels: {
    salesByStage: SalesFunnelStage[];
    salesByStageExecutive?: SalesFunnelStage[];
    salesByStageNasabah?: SalesFunnelStage[];
    salesByStageUncategorized?: SalesFunnelStage[];
    recruitmentByStage: Array<{ stage: string; count: number }>;
  };
}

export default function WorkspaceDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-slate-500">Memuat Command Center bisnis Anda...</div>;
  }

  if (!data || !data.kpis) {
    return <div className="text-sm text-red-600">Gagal memuat data dashboard.</div>;
  }

  const k = data.kpis;
  const isEmpty = k.totalContacts === 0 && k.activeCustomerProspects === 0;
  const execStages = data.funnels.salesByStageExecutive ?? [];
  const nasabahStages = data.funnels.salesByStageNasabah ?? [];
  const uncategorizedStages = data.funnels.salesByStageUncategorized ?? [];
  const scheduledPipeline = data.priorities.scheduledPipeline ?? [];
  const todayJakarta = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Business Command Center</h1>
          <p className="text-sm text-slate-500">
            Ringkasan bisnis pribadi Anda berdasarkan data terverifikasi & pipeline aktual.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/workspace/bank-nama"
            className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Tambah Kontak
          </Link>
          <Link
            href="/workspace/sales"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            Pipeline Penjualan <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {isEmpty && (
        <div className="bg-white border border-blue-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Selamat datang di PartnerGrowth OS
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Workspace Anda masih kosong. Kami tidak menampilkan angka simulasi palsu pada akun
            baru. Mulai dengan menambahkan kontak pertama ke Bank Nama atau mengimpor template
            Excel.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/workspace/bank-nama"
              className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Isi Bank Nama Pertama
            </Link>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Bank Nama" value={String(k.totalContacts)} sub="Kontak aktif Anda" />
        <KpiCard
          label="Calon Nasabah Aktif"
          value={String(k.activeCustomerProspects)}
          sub={`Rekrutmen aktif: ${k.activeRecruitmentProspects}`}
        />
        <KpiCard
          label="Expected ALP (Pipeline)"
          value={formatIDR(k.expectedAlp)}
          sub={`Potential ALP: ${formatIDR(k.potentialAlp)}`}
        />
        <KpiCard
          label="ALP Terverifikasi"
          value={formatIDR(k.actualVerifiedAlp)}
          sub={`Belum Verifikasi: ${formatIDR(k.unverifiedAlp ?? "0")} · Est. Komisi: ${formatIDR(k.estimatedCommission)}`}
        />
      </div>

      {/* Sales Funnel Summary */}
      {data.funnels.salesByStage.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Ringkasan Sales Funnel (Sinkron dengan Bank Nama & Pipeline)
          </h2>
          <div className="space-y-4">
            <FunnelStageGroup
              title="Executive"
              badgeClass="bg-indigo-50 border-indigo-200 text-indigo-800"
              stages={execStages}
              emptyText="Belum ada peluang pada kategori Executive."
            />
            <FunnelStageGroup
              title="Nasabah"
              badgeClass="bg-sky-50 border-sky-200 text-sky-800"
              stages={nasabahStages}
              emptyText="Belum ada peluang pada kategori Nasabah."
            />
            {uncategorizedStages.length > 0 && (
              <FunnelStageGroup
                title="Belum Dikategorikan"
                badgeClass="bg-slate-100 border-slate-200 text-slate-700"
                stages={uncategorizedStages}
                emptyText=""
              />
            )}
          </div>
        </section>
      )}

      {/* Priorities & Funnels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-600" /> Prioritas Hari Ini
          </h2>
          {data.priorities.overdueFollowUps.length === 0 &&
          data.priorities.opportunitiesWithoutNextStep.length === 0 ? (
            <p className="text-sm text-slate-500">
              Tidak ada tindak lanjut terlambat atau peluang tanpa langkah berikutnya.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.priorities.overdueFollowUps.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  <span className="font-medium text-red-900">
                    Terlambat: {t.title} {t.contact ? `(${t.contact.displayName})` : ""}
                  </span>
                  <span className="text-xs text-red-700">{formatDateTimeJakarta(t.dueAt)}</span>
                </li>
              ))}
              {data.priorities.opportunitiesWithoutNextStep.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
                >
                  <span className="text-amber-900">
                    Peluang tanpa langkah berikutnya: <strong>{o.title}</strong>
                  </span>
                  <span className="text-xs text-amber-700">{o.stage}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-700" /> Aktivitas Mendatang
            </h2>
            <Link
              href="/workspace/sales"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              Kalender Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {scheduledPipeline.length === 0 && data.priorities.upcomingActivities.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada jadwal aktivitas mendatang.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {scheduledPipeline.map((s) => {
                const dateKey = new Intl.DateTimeFormat("en-CA", {
                  timeZone: "Asia/Jakarta",
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                }).format(new Date(s.plannedActivityAt));
                const isOverdue = dateKey < todayJakarta;

                return (
                  <li
                    key={`pipe-${s.id}`}
                    className={`flex items-start justify-between gap-3 border rounded-lg px-3 py-2 ${
                      isOverdue ? "bg-red-50/70 border-red-200" : "border-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-slate-900">{s.contactName}</span>
                        {s.relationshipType && (
                          <span
                            className={`text-[11px] px-1.5 py-0.5 rounded border font-medium ${
                              s.relationshipType === "Executive"
                                ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                                : s.relationshipType === "Nasabah"
                                  ? "bg-sky-50 border-sky-200 text-sky-800"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                            }`}
                          >
                            {s.relationshipType}
                          </span>
                        )}
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {s.stage}
                        </span>
                      </div>
                      {s.nextAction && (
                        <div className="text-xs text-slate-600 mt-0.5 whitespace-pre-wrap break-words">
                          {s.nextAction}
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-xs shrink-0 font-medium ${
                        isOverdue ? "text-red-700" : "text-slate-600"
                      }`}
                    >
                      {formatDateJakarta(s.plannedActivityAt)}
                      {isOverdue ? " (Terlambat)" : ""}
                    </span>
                  </li>
                );
              })}
              {data.priorities.upcomingActivities.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2"
                >
                  <div>
                    <div className="font-medium text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500">{a.activityType}</div>
                  </div>
                  <span className="text-xs text-slate-600">
                    {formatDateTimeJakarta(a.scheduledAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function FunnelStageGroup({
  title,
  badgeClass,
  stages,
  emptyText,
}: {
  title: string;
  badgeClass: string;
  stages: SalesFunnelStage[];
  emptyText: string;
}) {
  const totalCount = stages.reduce((sum, s) => sum + s.count, 0);
  const totalAlp = stages.reduce((sum, s) => sum + s.alp, 0);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${badgeClass}`}>
          {title}
        </span>
        {totalCount > 0 && (
          <span className="text-xs text-slate-500">
            Total: <strong>{totalCount}</strong> peluang · <strong>{formatIDR(totalAlp)}</strong>
          </span>
        )}
      </div>
      {stages.length === 0 ? (
        <p className="text-xs text-slate-400">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {stages.map((f) => (
            <div key={f.stage} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
              <div className="text-xs text-slate-500 truncate">{f.stage}</div>
              <div className="text-lg font-semibold text-slate-900 mt-0.5">{f.count}</div>
              <div className="text-[11px] text-slate-600">{formatIDR(f.alp)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="text-xl font-semibold text-slate-900 mt-1">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}
