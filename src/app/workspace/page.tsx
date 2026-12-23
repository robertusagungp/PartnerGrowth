"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatIDR, formatDateJakarta, formatDateTimeJakarta } from "@/lib/formatters";
import {
  Plus,
  AlertCircle,
  Calendar,
  ArrowUpRight,
  Users,
  Briefcase,
  TrendingUp,
  BadgeCheck,
  BookOpen,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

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
    overdueFollowUps: Array<{
      id: string;
      title: string;
      dueAt: string;
      contact?: { displayName: string };
    }>;
    upcomingActivities: Array<{
      id: string;
      title: string;
      scheduledAt: string;
      activityType: string;
    }>;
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
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-2xl bg-slate-200/70 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || !data.kpis) {
    return (
      <div className="pg-card p-6 text-sm text-rose-600 font-medium">
        Gagal memuat data dashboard. Silakan muat ulang halaman.
      </div>
    );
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
      {/* Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-hero-gradient text-white p-6 sm:p-7 shadow-lg">
        <div
          className="pointer-events-none absolute -top-16 -right-16 h-60 w-60 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 ring-1 ring-white/20 text-[11px] font-semibold text-sky-100">
              <Sparkles className="w-3 h-3 text-sky-300" />
              Business Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ringkasan Performa Bisnis Anda
            </h1>
            <p className="text-sm text-blue-100/85 max-w-2xl">
              Pantau bank nama, progres pipeline penjualan, target ALP terverifikasi, serta akses
              cepat materi produk Allianz &amp; kalkulator FNA.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/workspace/bank-nama"
              className="inline-flex items-center gap-1.5 bg-white text-[#003781] hover:bg-blue-50 text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Tambah Kontak
            </Link>
            <Link
              href="/workspace/produk"
              className="inline-flex items-center gap-1.5 bg-white/12 hover:bg-white/20 text-white ring-1 ring-white/25 text-sm font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <BookOpen className="w-4 h-4" /> Produk &amp; Ilustrasi
            </Link>
          </div>
        </div>
      </section>

      {isEmpty && (
        <div className="pg-card border-blue-200/80 bg-gradient-to-r from-blue-50/70 to-white p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Selamat datang di PartnerGrowth OS
              </h2>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Workspace Anda masih kosong. Kami tidak menampilkan angka simulasi palsu pada akun
                baru. Mulai dengan menambahkan kontak pertama ke Bank Nama atau pelajari contoh
                ilustrasi produk Allianz.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/workspace/bank-nama" className="pg-btn-primary text-xs">
                Isi Bank Nama Pertama
              </Link>
              <Link href="/workspace/fna" className="pg-btn-secondary text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#003781]" /> Coba Kalkulator FNA
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Bank Nama"
          value={String(k.totalContacts)}
          sub="Kontak aktif Anda"
          icon={Users}
          accent="blue"
        />
        <KpiCard
          label="Calon Nasabah Aktif"
          value={String(k.activeCustomerProspects)}
          sub={`Rekrutmen aktif: ${k.activeRecruitmentProspects}`}
          icon={Briefcase}
          accent="indigo"
        />
        <KpiCard
          label="Expected ALP (Pipeline)"
          value={formatIDR(k.expectedAlp)}
          sub={`Potential ALP: ${formatIDR(k.potentialAlp)}`}
          icon={TrendingUp}
          accent="sky"
        />
        <KpiCard
          label="ALP Terverifikasi"
          value={formatIDR(k.actualVerifiedAlp)}
          sub={`Belum Verifikasi: ${formatIDR(k.unverifiedAlp ?? "0")} · Est. Komisi: ${formatIDR(k.estimatedCommission)}`}
          icon={BadgeCheck}
          accent="emerald"
        />
      </div>

      {/* Quick Tools Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Link
          href="/workspace/produk"
          className="pg-card-interactive p-4 flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#003781] flex items-center justify-center shrink-0 group-hover:bg-[#003781] group-hover:text-white transition">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                Katalog Produk Allianz
              </div>
              <div className="text-xs text-slate-500 truncate">
                38 produk + contoh premi &amp; timeline
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 transition" />
        </Link>

        <Link
          href="/workspace/fna"
          className="pg-card-interactive p-4 flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">Kalkulator FNA</div>
              <div className="text-xs text-slate-500 truncate">
                Hitung gap proteksi tervalidasi RIPLAY
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0 transition" />
        </Link>

        <Link
          href="/workspace/sales"
          className="pg-card-interactive p-4 flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">Pipeline Penjualan</div>
              <div className="text-xs text-slate-500 truncate">
                Kelola tahapan prospek &amp; kalender
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 transition" />
        </Link>
      </div>

      {/* Sales Funnel Summary */}
      {data.funnels.salesByStage.length > 0 && (
        <section className="pg-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Ringkasan Sales Funnel
              </h2>
              <p className="text-xs text-slate-500">
                Sinkron otomatis dengan Bank Nama &amp; Pipeline Penjualan Anda
              </p>
            </div>
            <Link
              href="/workspace/sales"
              className="text-xs font-semibold text-[#003781] hover:underline inline-flex items-center gap-1"
            >
              Kelola Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-5">
            <FunnelStageGroup
              title="Executive"
              badgeClass="bg-indigo-50 border-indigo-200 text-indigo-800"
              barClass="bg-indigo-600"
              stages={execStages}
              emptyText="Belum ada peluang pada kategori Executive."
            />
            <FunnelStageGroup
              title="Nasabah"
              badgeClass="bg-sky-50 border-sky-200 text-sky-800"
              barClass="bg-sky-600"
              stages={nasabahStages}
              emptyText="Belum ada peluang pada kategori Nasabah."
            />
            {uncategorizedStages.length > 0 && (
              <FunnelStageGroup
                title="Belum Dikategorikan"
                badgeClass="bg-slate-100 border-slate-200 text-slate-700"
                barClass="bg-slate-500"
                stages={uncategorizedStages}
                emptyText=""
              />
            )}
          </div>
        </section>
      )}

      {/* Priorities & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="pg-card p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <span className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </span>
            Prioritas Hari Ini
          </h2>
          {data.priorities.overdueFollowUps.length === 0 &&
          data.priorities.opportunitiesWithoutNextStep.length === 0 ? (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4 flex items-center gap-3 text-sm text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Semua terpantau rapi! Tidak ada tindak lanjut terlambat atau peluang tanpa langkah
                berikutnya.
              </span>
            </div>
          ) : (
            <ul className="space-y-2.5 text-sm">
              {data.priorities.overdueFollowUps.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 bg-rose-50 border border-rose-200/80 rounded-xl px-3.5 py-2.5"
                >
                  <span className="font-semibold text-rose-900">
                    Terlambat: {t.title} {t.contact ? `(${t.contact.displayName})` : ""}
                  </span>
                  <span className="text-xs font-medium text-rose-700 shrink-0">
                    {formatDateTimeJakarta(t.dueAt)}
                  </span>
                </li>
              ))}
              {data.priorities.opportunitiesWithoutNextStep.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200/80 rounded-xl px-3.5 py-2.5"
                >
                  <span className="text-amber-950">
                    Peluang tanpa langkah berikutnya: <strong>{o.title}</strong>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 shrink-0">
                    {o.stage}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="pg-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-blue-50 text-[#003781] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
              Aktivitas Mendatang
            </h2>
            <Link
              href="/workspace/sales"
              className="text-xs font-semibold text-[#003781] hover:underline inline-flex items-center gap-1"
            >
              Kalender Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {scheduledPipeline.length === 0 && data.priorities.upcomingActivities.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-sm text-slate-500 text-center">
              Belum ada jadwal aktivitas mendatang.
            </div>
          ) : (
            <ul className="space-y-2.5 text-sm">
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
                    className={`flex items-start justify-between gap-3 border rounded-xl px-3.5 py-2.5 ${
                      isOverdue
                        ? "bg-rose-50/70 border-rose-200"
                        : "bg-slate-50/60 border-slate-200/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{s.contactName}</span>
                        {s.relationshipType && (
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${
                              s.relationshipType === "Executive"
                                ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                                : s.relationshipType === "Nasabah"
                                  ? "bg-sky-50 border-sky-200 text-sky-800"
                                  : "bg-slate-100 border-slate-200 text-slate-700"
                            }`}
                          >
                            {s.relationshipType}
                          </span>
                        )}
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-medium">
                          {s.stage}
                        </span>
                      </div>
                      {s.nextAction && (
                        <div className="text-xs text-slate-600 mt-1 whitespace-pre-wrap break-words">
                          {s.nextAction}
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-xs shrink-0 font-semibold ${
                        isOverdue ? "text-rose-700" : "text-slate-600"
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
                  className="flex items-center justify-between border border-slate-200/80 bg-slate-50/60 rounded-xl px-3.5 py-2.5"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500">{a.activityType}</div>
                  </div>
                  <span className="text-xs font-medium text-slate-600">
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
  barClass,
  stages,
  emptyText,
}: {
  title: string;
  badgeClass: string;
  barClass: string;
  stages: SalesFunnelStage[];
  emptyText: string;
}) {
  const totalCount = stages.reduce((sum, s) => sum + s.count, 0);
  const totalAlp = stages.reduce((sum, s) => sum + s.alp, 0);
  const maxCount = Math.max(1, ...stages.map((s) => s.count));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeClass}`}
        >
          {title}
        </span>
        {totalCount > 0 && (
          <span className="text-xs text-slate-500">
            Total: <strong className="text-slate-800">{totalCount}</strong> peluang ·{" "}
            <strong className="text-slate-800">{formatIDR(totalAlp)}</strong>
          </span>
        )}
      </div>
      {stages.length === 0 ? (
        <p className="text-xs text-slate-400">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {stages.map((f) => {
            const pct = Math.round((f.count / maxCount) * 100);
            return (
              <div
                key={f.stage}
                className="border border-slate-200/80 rounded-xl p-3 bg-slate-50/70 hover:bg-white hover:shadow-sm transition"
              >
                <div className="text-xs font-medium text-slate-500 truncate">{f.stage}</div>
                <div className="text-xl font-extrabold text-slate-900 mt-0.5">{f.count}</div>
                <div className="text-[11px] text-slate-600 font-medium truncate">
                  {formatIDR(f.alp)}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                  <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const KPI_ACCENTS = {
  blue: {
    iconBg: "bg-blue-50 text-[#003781]",
    ring: "border-t-blue-600",
  },
  indigo: {
    iconBg: "bg-indigo-50 text-indigo-700",
    ring: "border-t-indigo-600",
  },
  sky: {
    iconBg: "bg-sky-50 text-sky-700",
    ring: "border-t-sky-500",
  },
  emerald: {
    iconBg: "bg-emerald-50 text-emerald-700",
    ring: "border-t-emerald-600",
  },
} as const;

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: keyof typeof KPI_ACCENTS;
}) {
  const style = KPI_ACCENTS[accent];
  return (
    <article className={`pg-card p-4 sm:p-5 border-t-[3px] ${style.ring}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
        {value}
      </div>
      <div className="text-[11px] text-slate-500 mt-1.5 leading-snug">{sub}</div>
    </article>
  );
}
