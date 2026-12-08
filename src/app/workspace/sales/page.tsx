"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SALES_STAGES } from "@/domain/constants";
import { formatIDR } from "@/lib/formatters";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";

interface SalesOpp {
  id: string;
  title: string;
  productName: string | null;
  stage: string;
  estimatedEligibleAlp: string;
  probability: string;
  plannedActivityAt: string | null;
  nextAction: string | null;
  contact: { id: string; displayName: string; relationshipType: string | null };
}

function toJakartaDateKey(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function NextActionTextarea({
  value,
  onSave,
}: {
  value: string | null;
  onSave: (nextValue: string | null) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function syncHeight(el: HTMLTextAreaElement | null) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  useEffect(() => {
    syncHeight(ref.current);
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={2}
      defaultValue={value ?? ""}
      placeholder="Langkah berikutnya..."
      onInput={(e) => syncHeight(e.currentTarget)}
      onBlur={(e) => {
        if (e.target.value !== (value ?? "")) {
          onSave(e.target.value || null);
        }
      }}
      className="w-56 min-w-[14rem] rounded border border-slate-200 px-2 py-1 text-xs leading-relaxed bg-white focus:border-blue-500 focus:outline-none resize-y overflow-hidden whitespace-pre-wrap break-words"
    />
  );
}

export default function SalesPipelinePage() {
  const [opps, setOpps] = useState<SalesOpp[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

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

  async function patchOpp(id: string, payload: Record<string, unknown>) {
    const res = await fetch(`/api/sales/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) load();
  }

  const eventsByDate = useMemo(() => {
    const map: Record<string, SalesOpp[]> = {};
    for (const o of opps) {
      const key = toJakartaDateKey(o.plannedActivityAt);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(o);
    }
    return map;
  }, [opps]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(calMonth.year, calMonth.month, 1);
    const daysInMonth = new Date(calMonth.year, calMonth.month + 1, 0).getDate();
    // Monday-first index (0=Mon .. 6=Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ day: null, dateKey: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(calMonth.month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateKey: `${calMonth.year}-${mm}-${dd}` });
    }
    return cells;
  }, [calMonth]);

  const todayKey = toJakartaDateKey(new Date().toISOString());
  const scheduledCount = opps.filter((o) => Boolean(o.plannedActivityAt)).length;
  const overdueCount = opps.filter((o) => {
    const k = toJakartaDateKey(o.plannedActivityAt);
    return k !== "" && k < todayKey && o.stage !== "Policy Inforce" && o.stage !== "Closed Lost";
  }).length;
  const unscheduledCount = opps.filter(
    (o) => !o.plannedActivityAt && o.stage !== "Policy Inforce" && o.stage !== "Closed Lost"
  ).length;

  const displayedOpps = selectedDateFilter
    ? opps.filter((o) => toJakartaDateKey(o.plannedActivityAt) === selectedDateFilter)
    : opps;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Pipeline Penjualan</h1>
        <p className="text-sm text-slate-500">
          Sinkron dengan Bank Nama. Atur tahap, tanggal perencanaan aktivitas, dan pantau ringkasan
          kalender Anda.
        </p>
      </div>

      {/* Calendar Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Gambaran Kalender Perencanaan Aktivitas
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-800 font-medium">
              Terjadwal: {scheduledCount}
            </span>
            <span className="px-2.5 py-1 rounded bg-red-50 text-red-800 font-medium">
              Terlambat: {overdueCount}
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-medium">
              Belum Dijadwalkan: {unscheduledCount}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() =>
              setCalMonth((prev) =>
                prev.month === 0
                  ? { year: prev.year - 1, month: 11 }
                  : { year: prev.year, month: prev.month - 1 }
              )
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-50"
          >
            <ChevronLeft className="w-4 h-4" /> Sebelumnya
          </button>
          <div className="text-sm font-semibold text-slate-900">
            {MONTH_NAMES_ID[calMonth.month]} {calMonth.year}
          </div>
          <button
            type="button"
            onClick={() =>
              setCalMonth((prev) =>
                prev.month === 11
                  ? { year: prev.year + 1, month: 0 }
                  : { year: prev.year, month: prev.month + 1 }
              )
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-50"
          >
            Berikutnya <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.dateKey) {
              return <div key={idx} className="min-h-[68px] rounded-lg bg-slate-50/50" />;
            }
            const dayEvents = eventsByDate[cell.dateKey] ?? [];
            const isToday = cell.dateKey === todayKey;
            const isSelected = selectedDateFilter === cell.dateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() =>
                  setSelectedDateFilter(isSelected ? null : cell.dateKey)
                }
                className={`min-h-[68px] p-1.5 rounded-lg border text-left flex flex-col justify-between transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50"
                    : isToday
                      ? "border-blue-300 bg-blue-50/40"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-medium ${
                      isToday ? "text-blue-700 font-bold" : "text-slate-700"
                    }`}
                  >
                    {cell.day}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-700 text-white font-semibold">
                      {dayEvents.length}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5 w-full overflow-hidden">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      className="text-[10px] truncate px-1 py-0.5 rounded bg-slate-100 text-slate-800"
                    >
                      {ev.contact.displayName}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] text-slate-500">+{dayEvents.length - 2} lagi</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {selectedDateFilter && (
          <div className="flex items-center justify-between text-xs bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-blue-900">
            <span>
              Menampilkan peluang untuk tanggal <strong>{selectedDateFilter}</strong>
            </span>
            <button
              type="button"
              onClick={() => setSelectedDateFilter(null)}
              className="underline font-medium"
            >
              Tampilkan Semua
            </button>
          </div>
        )}
      </section>

      {/* Sales Pipeline Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Peluang</th>
              <th className="px-4 py-3">Kontak</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Tahap</th>
              <th className="px-4 py-3">Est. Eligible ALP</th>
              <th className="px-4 py-3">Prob.</th>
              <th className="px-4 py-3">Tanggal Perencanaan Aktivitas</th>
              <th className="px-4 py-3">Langkah Berikutnya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                  Memuat pipeline...
                </td>
              </tr>
            ) : displayedOpps.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Belum ada peluang penjualan yang sesuai.
                </td>
              </tr>
            ) : (
              displayedOpps.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {o.title}
                    {o.productName && (
                      <div className="text-xs text-slate-500 font-normal">{o.productName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{o.contact.displayName}</td>
                  <td className="px-4 py-3">
                    {o.contact.relationshipType ? (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                          o.contact.relationshipType === "Executive"
                            ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                            : o.contact.relationshipType === "Nasabah"
                              ? "bg-sky-50 border-sky-200 text-sky-800"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                        }`}
                      >
                        {o.contact.relationshipType}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.stage}
                      onChange={(e) => patchOpp(o.id, { stage: e.target.value })}
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      {SALES_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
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
                  <td className="px-4 py-3">
                    <input
                      type="date"
                      value={toJakartaDateKey(o.plannedActivityAt)}
                      onChange={(e) =>
                        patchOpp(o.id, { plannedActivityAt: e.target.value || null })
                      }
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <NextActionTextarea
                      key={`${o.id}-${o.nextAction ?? ""}`}
                      value={o.nextAction}
                      onSave={(nextAction) => patchOpp(o.id, { nextAction })}
                    />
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
