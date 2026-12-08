"use client";

import { useEffect, useState } from "react";
import { Plus, Upload, Download, Search, Pencil, Check, X, ArrowUpDown } from "lucide-react";
import { CONTACT_TYPE_OPTIONS } from "@/domain/constants";
import { formatIDR } from "@/lib/formatters";

interface ContactItem {
  id: string;
  displayName: string;
  circle: string | null;
  relationshipType: string | null;
  relationshipStrength: number | null;
  occupation: string | null;
  pipelineStatus: string;
  estimatedAlp: string | null;
  realAlp: string | null;
  prospectProfile: {
    estLiquidSavingsRange: string | null;
    existingProtection: string | null;
    majorLifeEvent: string | null;
    readinessScore: number | null;
    referralPotentialScore: number | null;
  } | null;
  scoreSnapshots: Array<{
    priorityScore: string | null;
    segment: string | null;
    suggestedNextStep: string | null;
    dataConfidence: string;
  }>;
}

const CIRCLE_OPTIONS = [
  { value: "INNER_CIRCLE", label: "Inner Circle" },
  { value: "CLOSE_CIRCLE", label: "Close Circle" },
  { value: "EXTENDED_CIRCLE", label: "Extended Circle" },
  { value: "REFERRAL", label: "Referral" },
  { value: "COMMUNITY", label: "Community" },
];

const STATUS_OPTIONS = [
  "Not Contacted",
  "Contacted",
  "VC 1",
  "VC 3",
  "Follow-Up",
  "Closed Won",
  "Closed Lost",
  "Nurture",
];

const SEGMENT_OPTIONS = [
  "A - Prioritas Tinggi",
  "B - Potensial",
  "C - Nurture",
  "D - Low Priority",
  "Insufficient Data",
];

export default function BankNamaPage() {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [q, setQ] = useState("");
  const [filterCircle, setFilterCircle] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSegment, setFilterSegment] = useState("");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [relationshipTypeAdd, setRelationshipTypeAdd] = useState("");
  const [circle, setCircle] = useState("CLOSE_CIRCLE");
  const [strength, setStrength] = useState("4");
  const [occupation, setOccupation] = useState("");
  const [estAlpAdd, setEstAlpAdd] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Inline row editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    displayName: string;
    relationshipType: string;
    circle: string;
    relationshipStrength: string;
    occupation: string;
    estimatedAlp: string;
    realAlp: string;
    pipelineStatus: string;
    estLiquidSavingsRange: string;
    existingProtection: string;
    readinessScore: string;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadContacts(overrides?: {
    q?: string;
    circle?: string;
    status?: string;
    segment?: string;
    sortBy?: string;
    sortDir?: "asc" | "desc";
  }) {
    setLoading(true);
    const params = new URLSearchParams();
    const sQ = overrides?.q ?? q;
    const sCircle = overrides?.circle ?? filterCircle;
    const sStatus = overrides?.status ?? filterStatus;
    const sSeg = overrides?.segment ?? filterSegment;
    const sSortBy = overrides?.sortBy ?? sortBy;
    const sSortDir = overrides?.sortDir ?? sortDir;

    if (sQ) params.set("q", sQ);
    if (sCircle) params.set("circle", sCircle);
    if (sStatus) params.set("status", sStatus);
    if (sSeg) params.set("segment", sSeg);
    params.set("sortBy", sSortBy);
    params.set("sortDir", sSortDir);

    const res = await fetch(`/api/contacts?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setContacts(data.contacts ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleSort(col: string) {
    const nextDir: "asc" | "desc" =
      sortBy === col ? (sortDir === "desc" ? "asc" : "desc") : "desc";
    setSortBy(col);
    setSortDir(nextDir);
    loadContacts({ sortBy: col, sortDir: nextDir });
  }

  function startEdit(c: ContactItem) {
    setEditingId(c.id);
    setEditDraft({
      displayName: c.displayName,
      relationshipType: c.relationshipType ?? "",
      circle: c.circle ?? "",
      relationshipStrength: c.relationshipStrength ? String(c.relationshipStrength) : "",
      occupation: c.occupation ?? "",
      estimatedAlp: c.estimatedAlp ? String(Number(c.estimatedAlp)) : "",
      realAlp: c.realAlp ? String(Number(c.realAlp)) : "",
      pipelineStatus: c.pipelineStatus,
      estLiquidSavingsRange: c.prospectProfile?.estLiquidSavingsRange ?? "Unknown",
      existingProtection: c.prospectProfile?.existingProtection ?? "Unknown",
      readinessScore: c.prospectProfile?.readinessScore
        ? String(c.prospectProfile.readinessScore)
        : "",
    });
  }

  async function saveEdit(id: string) {
    if (!editDraft) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editDraft.displayName,
          relationshipType: editDraft.relationshipType || null,
          circle: editDraft.circle || null,
          relationshipStrength: editDraft.relationshipStrength
            ? Number(editDraft.relationshipStrength)
            : null,
          occupation: editDraft.occupation || null,
          estimatedAlp: editDraft.estimatedAlp !== "" ? Number(editDraft.estimatedAlp) : null,
          realAlp: editDraft.realAlp !== "" ? Number(editDraft.realAlp) : null,
          pipelineStatus: editDraft.pipelineStatus,
          prospectProfile: {
            estLiquidSavingsRange: editDraft.estLiquidSavingsRange,
            existingProtection: editDraft.existingProtection,
            readinessScore: editDraft.readinessScore ? Number(editDraft.readinessScore) : null,
          },
        }),
      });
      if (res.ok) {
        setStatusMsg(
          editDraft.pipelineStatus === "Closed Won"
            ? "Kontak diperbarui & nilai ALP Closed Won otomatis disinkronkan ke modul ALP & Komisi."
            : "Perubahan kontak tersimpan."
        );
        setEditingId(null);
        setEditDraft(null);
        await loadContacts();
      } else {
        const err = await res.json();
        setStatusMsg(err.error ?? "Gagal menyimpan perubahan.");
      }
    } finally {
      setSavingId(null);
    }
  }

  async function quickTypeChange(c: ContactItem, nextType: string) {
    setSavingId(c.id);
    try {
      const res = await fetch(`/api/contacts/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relationshipType: nextType || null }),
      });
      if (res.ok) {
        setStatusMsg(
          nextType
            ? `Kategori "${c.displayName}" diubah ke ${nextType}.`
            : `Kategori "${c.displayName}" dikosongkan.`
        );
        await loadContacts();
      }
    } finally {
      setSavingId(null);
    }
  }

  async function quickStatusChange(c: ContactItem, nextStatus: string) {
    setSavingId(c.id);
    try {
      const res = await fetch(`/api/contacts/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pipelineStatus: nextStatus }),
      });
      if (res.ok) {
        setStatusMsg(
          nextStatus === "Closed Won"
            ? `"${c.displayName}" ditandai Closed Won — ALP & simulasi komisi disinkronkan.`
            : `Status "${c.displayName}" diubah ke ${nextStatus}.`
        );
        await loadContacts();
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: name,
        relationshipType: relationshipTypeAdd || undefined,
        circle,
        relationshipStrength: Number(strength),
        occupation: occupation || undefined,
        estimatedAlp: estAlpAdd ? Number(estAlpAdd) : undefined,
      }),
    });
    if (res.ok) {
      setName("");
      setRelationshipTypeAdd("");
      setOccupation("");
      setEstAlpAdd("");
      setShowAdd(false);
      setStatusMsg("Kontak berhasil ditambahkan ke Bank Nama.");
      loadContacts();
    }
  }

  async function handleExcelUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", "commit");
    setStatusMsg("Mengimpor file Excel...");
    const res = await fetch("/api/contacts/import", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(
        `Impor selesai: ${data.createdCount} ditambahkan, ${data.skippedCount} duplikat dilewati.`
      );
      loadContacts();
    } else {
      setStatusMsg(data.error ?? "Gagal mengimpor file.");
    }
  }

  const totalEstAlp = contacts.reduce((s, c) => s + Number(c.estimatedAlp ?? 0), 0);
  const totalClosedWonAlp = contacts
    .filter((c) => c.pipelineStatus === "Closed Won")
    .reduce((s, c) => s + Number(c.realAlp ?? c.estimatedAlp ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Bank Nama</h1>
          <p className="text-sm text-slate-500">
            Filter, urutkan, dan edit langsung kontak Anda. Status <strong>Closed Won</strong>{" "}
            otomatis tersinkron ke ALP & Komisi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Quick Add
          </button>
          <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg cursor-pointer">
            <Upload className="w-4 h-4" /> Impor Excel
            <input type="file" accept=".xlsx" className="hidden" onChange={handleExcelUpload} />
          </label>
          <a
            href="/api/contacts/export?template=true"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Download className="w-4 h-4" /> Template
          </a>
          <a
            href="/api/contacts/export"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Download className="w-4 h-4" /> Ekspor
          </a>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-900 flex items-center justify-between">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg(null)} className="text-blue-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleQuickAdd}
          className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-6 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Nama Kontak *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={relationshipTypeAdd}
            onChange={(e) => setRelationshipTypeAdd(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">Kategori (Opsional)</option>
            {CONTACT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={circle}
            onChange={(e) => setCircle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {CIRCLE_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={strength}
            onChange={(e) => setStrength(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="5">Kedekatan 5</option>
            <option value="4">Kedekatan 4</option>
            <option value="3">Kedekatan 3</option>
            <option value="2">Kedekatan 2</option>
            <option value="1">Kedekatan 1</option>
          </select>
          <input
            type="number"
            min={0}
            placeholder="Estimated ALP (Rp)"
            value={estAlpAdd}
            onChange={(e) => setEstAlpAdd(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Pekerjaan"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm min-w-0"
            />
            <button
              type="submit"
              className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg shrink-0"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama, pekerjaan, relasi..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              loadContacts({ q: e.target.value });
            }}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        <select
          value={filterCircle}
          onChange={(e) => {
            setFilterCircle(e.target.value);
            loadContacts({ circle: e.target.value });
          }}
          className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
        >
          <option value="">Semua Circle</option>
          {CIRCLE_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            loadContacts({ status: e.target.value });
          }}
          className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
        >
          <option value="">Semua Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filterSegment}
          onChange={(e) => {
            setFilterSegment(e.target.value);
            loadContacts({ segment: e.target.value });
          }}
          className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
        >
          <option value="">Semua Segmen</option>
          {SEGMENT_OPTIONS.map((seg) => (
            <option key={seg} value={seg}>
              {seg}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [sb, sd] = e.target.value.split(":") as [string, "asc" | "desc"];
            setSortBy(sb);
            setSortDir(sd);
            loadContacts({ sortBy: sb, sortDir: sd });
          }}
          className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
        >
          <option value="updatedAt:desc">Urut: Terbaru Diubah</option>
          <option value="priorityScore:desc">Urut: Skor Tertinggi</option>
          <option value="priorityScore:asc">Urut: Skor Terendah</option>
          <option value="estimatedAlp:desc">Urut: Est. ALP Tertinggi</option>
          <option value="realAlp:desc">Urut: Real ALP Tertinggi</option>
          <option value="displayName:asc">Urut: Nama (A-Z)</option>
        </select>
      </div>

      {/* Totals strip */}
      <div className="flex flex-wrap gap-4 text-xs text-slate-600 px-1">
        <span>
          Menampilkan <strong>{contacts.length}</strong> kontak
        </span>
        <span>
          Total Estimated ALP (filter): <strong>{formatIDR(totalEstAlp)}</strong>
        </span>
        <span>
          Total Closed Won ALP (sinkron): <strong className="text-emerald-700">{formatIDR(totalClosedWonAlp)}</strong>
        </span>
      </div>

      {/* Table with Inline Edit */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort("displayName")}>
                <span className="inline-flex items-center gap-1">
                  Nama <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="px-3 py-3">Kategori</th>
              <th className="px-3 py-3">Circle</th>
              <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort("relationshipStrength")}>
                <span className="inline-flex items-center gap-1">
                  Dekat <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort("priorityScore")}>
                <span className="inline-flex items-center gap-1">
                  Skor <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort("estimatedAlp")}>
                <span className="inline-flex items-center gap-1">
                  Estimated ALP <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort("realAlp")}>
                <span className="inline-flex items-center gap-1">
                  Real ALP <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : contacts.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada kontak yang sesuai filter.
                </td>
              </tr>
            ) : (
              contacts.map((c) => {
                const snap = c.scoreSnapshots[0];
                const isEditing = editingId === c.id && editDraft !== null;

                return (
                  <tr key={c.id} className={isEditing ? "bg-blue-50/40" : "hover:bg-slate-50"}>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {isEditing ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={editDraft.displayName}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, displayName: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Pekerjaan"
                            value={editDraft.occupation}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, occupation: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </div>
                      ) : (
                        <>
                          {c.displayName}
                          {c.occupation && (
                            <div className="text-xs text-slate-500 font-normal">{c.occupation}</div>
                          )}
                        </>
                      )}
                    </td>

                    <td className="px-3 py-2.5">
                      {isEditing ? (
                        <select
                          value={editDraft.relationshipType}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, relationshipType: e.target.value })
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="">-</option>
                          {CONTACT_TYPE_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={c.relationshipType ?? ""}
                          disabled={savingId === c.id}
                          onChange={(e) => quickTypeChange(c, e.target.value)}
                          className={`rounded border px-2 py-1 text-xs font-medium ${
                            c.relationshipType === "Executive"
                              ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                              : c.relationshipType === "Nasabah"
                                ? "bg-sky-50 border-sky-200 text-sky-800"
                                : "bg-slate-50 border-slate-200 text-slate-600"
                          }`}
                        >
                          <option value="">-</option>
                          {CONTACT_TYPE_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-slate-600">
                      {isEditing ? (
                        <select
                          value={editDraft.circle}
                          onChange={(e) => setEditDraft({ ...editDraft, circle: e.target.value })}
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="">-</option>
                          {CIRCLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        CIRCLE_OPTIONS.find((o) => o.value === c.circle)?.label ?? "-"
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-slate-600">
                      {isEditing ? (
                        <select
                          value={editDraft.relationshipStrength}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, relationshipStrength: e.target.value })
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="">-</option>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      ) : c.relationshipStrength ? (
                        `${c.relationshipStrength}/5`
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">
                        {snap?.priorityScore ? `${Number(snap.priorityScore).toFixed(1)}` : "-"}
                      </div>
                      <div className="text-[11px] text-slate-500">{snap?.segment ?? "Belum cukup"}</div>
                    </td>

                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={editDraft.estimatedAlp}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, estimatedAlp: e.target.value })
                          }
                          className="w-32 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : c.estimatedAlp ? (
                        formatIDR(c.estimatedAlp)
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-3 py-2.5 font-medium text-emerald-700">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={editDraft.realAlp}
                          onChange={(e) => setEditDraft({ ...editDraft, realAlp: e.target.value })}
                          className="w-32 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : c.realAlp ? (
                        formatIDR(c.realAlp)
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-3 py-2.5">
                      {isEditing ? (
                        <select
                          value={editDraft.pipelineStatus}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, pipelineStatus: e.target.value })
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={c.pipelineStatus}
                          disabled={savingId === c.id}
                          onChange={(e) => quickStatusChange(c, e.target.value)}
                          className={`rounded border px-2 py-1 text-xs font-medium ${
                            c.pipelineStatus === "Closed Won"
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>

                    <td className="px-3 py-2.5">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingId === c.id}
                            onClick={() => saveEdit(c.id)}
                            className="p-1.5 rounded bg-blue-700 text-white hover:bg-blue-800"
                            title="Simpan"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft(null);
                            }}
                            className="p-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-100"
                            title="Batal"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
