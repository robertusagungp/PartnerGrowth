"use client";

import { useEffect, useState } from "react";
import { Plus, Upload, Download, Search } from "lucide-react";

interface ContactItem {
  id: string;
  displayName: string;
  circle: string | null;
  relationshipType: string | null;
  relationshipStrength: number | null;
  occupation: string | null;
  pipelineStatus: string;
  scoreSnapshots: Array<{
    priorityScore: string | null;
    segment: string | null;
    suggestedNextStep: string | null;
    dataConfidence: string;
  }>;
}

export default function BankNamaPage() {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [circle, setCircle] = useState("CLOSE_CIRCLE");
  const [strength, setStrength] = useState("4");
  const [occupation, setOccupation] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);

  async function loadContacts(search = q) {
    setLoading(true);
    const res = await fetch(`/api/contacts?q=${encodeURIComponent(search)}`);
    if (res.ok) {
      const data = await res.json();
      setContacts(data.contacts ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadContacts("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: name,
        circle,
        relationshipStrength: Number(strength),
        occupation: occupation || undefined,
      }),
    });
    if (res.ok) {
      setName("");
      setOccupation("");
      setShowAdd(false);
      loadContacts();
    }
  }

  async function handleExcelUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", "commit");
    setImportMsg("Mengimpor file Excel...");
    const res = await fetch("/api/contacts/import", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      setImportMsg(
        `Impor selesai: ${data.createdCount} ditambahkan, ${data.skippedCount} duplikat dilewati.`
      );
      loadContacts();
    } else {
      setImportMsg(data.error ?? "Gagal mengimpor file.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Bank Nama</h1>
          <p className="text-sm text-slate-500">
            Inventaris relasi pribadi Anda dengan skor prioritas deterministik.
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

      {importMsg && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-900">
          {importMsg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleQuickAdd}
          className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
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
            value={circle}
            onChange={(e) => setCircle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="INNER_CIRCLE">Inner Circle</option>
            <option value="CLOSE_CIRCLE">Close Circle</option>
            <option value="EXTENDED_CIRCLE">Extended Circle</option>
            <option value="REFERRAL">Referral</option>
            <option value="COMMUNITY">Community</option>
          </select>
          <select
            value={strength}
            onChange={(e) => setStrength(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="5">Kedekatan 5 (Sangat Dekat)</option>
            <option value="4">Kedekatan 4</option>
            <option value="3">Kedekatan 3</option>
            <option value="2">Kedekatan 2</option>
            <option value="1">Kedekatan 1</option>
          </select>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Pekerjaan (opsional)"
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

      {/* Search */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama atau pekerjaan..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              loadContacts(e.target.value);
            }}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Circle</th>
              <th className="px-4 py-3">Kedekatan</th>
              <th className="px-4 py-3">Skor Prioritas</th>
              <th className="px-4 py-3">Segmen</th>
              <th className="px-4 py-3">Saran Langkah</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : contacts.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Belum ada kontak di Bank Nama Anda. Klik <strong>Quick Add</strong> atau{" "}
                  <strong>Impor Excel</strong> untuk memulai.
                </td>
              </tr>
            ) : (
              contacts.map((c) => {
                const snap = c.scoreSnapshots[0];
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {c.displayName}
                      {c.occupation && (
                        <div className="text-xs text-slate-500 font-normal">{c.occupation}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.circle ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {c.relationshipStrength ? `${c.relationshipStrength}/5` : "-"}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {snap?.priorityScore ? `${Number(snap.priorityScore).toFixed(1)}/100` : "Belum cukup data"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{snap?.segment ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{snap?.suggestedNextStep ?? "-"}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">
                        {c.pipelineStatus}
                      </span>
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
