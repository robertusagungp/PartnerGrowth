"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/formatters";
import {
  Shield,
  Copy,
  Check,
  UserPlus,
  Clock,
  CheckCircle2,
  XCircle,
  Link2,
} from "lucide-react";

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

interface NominationRow {
  id: string;
  fullName: string;
  email: string;
  accountStatus: "PENDING_APPROVAL" | "ACTIVE" | "REJECTED" | "SUSPENDED";
  requestedRole: string | null;
  registrationNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export default function NetworkPage() {
  const [data, setData] = useState<{
    referralCode: string;
    myUpline: { id: string; fullName: string } | null;
    partners: PartnerRow[];
    nominations: NominationRow[];
    totalPartners: number;
    totalTeamVerifiedAlp: string;
    privacyNotice: string;
    error?: string;
  } | null>(null);

  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [showNominateForm, setShowNominateForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [intendedRole, setIntendedRole] = useState<"PROSPECTIVE_PARTNER" | "BUSINESS_EXECUTIVE">(
    "PROSPECTIVE_PARTNER"
  );
  const [registrationNote, setRegistrationNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadNetwork() {
    const res = await fetch("/api/network");
    const json = await res.json();
    setData(json);
  }

  useEffect(() => {
    void loadNetwork();
  }, []);

  const referralLink =
    typeof window !== "undefined" && data?.referralCode
      ? `${window.location.origin}/?ref=${encodeURIComponent(data.referralCode)}`
      : "";

  async function handleCopy(type: "code" | "link", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // ignore
    }
  }

  async function handleNominate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg(null);
    try {
      const res = await fetch("/api/network/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          password,
          intendedRole,
          registrationNote: registrationNote || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormMsg({ type: "err", text: json.error ?? "Gagal mengajukan anggota baru" });
        return;
      }
      setFormMsg({ type: "ok", text: json.message });
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setRegistrationNote("");
      await loadNetwork();
    } finally {
      setSubmitting(false);
    }
  }

  if (!data) return <div className="text-sm text-slate-500">Memuat data jaringan...</div>;
  if (data.error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
        {data.error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Network — Performa Tim</h1>
          <p className="text-sm text-slate-500">
            Kelola rekrutmen tim di bawah Anda (dengan approval Owner) dan pantau metrik jaringan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowNominateForm((v) => !v);
            setFormMsg(null);
          }}
          className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          {showNominateForm ? "Tutup Form Pengajuan" : "Ajukan Anggota Baru"}
        </button>
      </div>

      {/* Personal Leader Referral Link Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-blue-700" />
              Kode &amp; Link Pendaftaran Tim Anda
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bagikan link ini ke calon partner agar otomatis tercatat di bawah Anda dan masuk
              antrean approval Owner.
            </p>
          </div>
          {data.myUpline && (
            <div className="text-xs text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              Leader Anda: <strong className="text-slate-900">{data.myUpline.fullName}</strong>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Kode Leader</div>
              <div className="font-mono font-bold text-slate-900 text-sm">{data.referralCode}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy("code", data.referralCode)}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 flex items-center gap-1"
            >
              {copied === "code" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === "code" ? "Tersalin" : "Salin"}
            </button>
          </div>

          <div className="md:col-span-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Link Pendaftaran Khusus
              </div>
              <div className="font-mono text-xs text-slate-700 truncate">{referralLink}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy("link", referralLink)}
              className="px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1 shrink-0"
            >
              {copied === "link" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === "link" ? "Link Tersalin" : "Salin Link"}
            </button>
          </div>
        </div>
      </div>

      {/* Nominate New Partner Form */}
      {showNominateForm && (
        <form
          onSubmit={handleNominate}
          className="bg-white border border-blue-200 rounded-xl p-5 space-y-4 shadow-sm"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Ajukan Anggota Baru ke Owner
            </h2>
            <p className="text-xs text-slate-500">
              Anggota baru akan tercatat dengan Anda sebagai Leader/Upline dan aktif setelah
              disetujui Owner.
            </p>
          </div>

          {formMsg && (
            <div
              className={`rounded-lg px-3 py-2 text-sm ${
                formMsg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-red-50 border border-red-200 text-red-800"
              }`}
            >
              {formMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama calon partner"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                No. WhatsApp / HP
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email <span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@domain.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kata Sandi Awal <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role yang Diajukan
              </label>
              <select
                value={intendedRole}
                onChange={(e) =>
                  setIntendedRole(e.target.value as "PROSPECTIVE_PARTNER" | "BUSINESS_EXECUTIVE")
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="PROSPECTIVE_PARTNER">Calon Partner</option>
                <option value="BUSINESS_EXECUTIVE">Business Executive (BE)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Catatan untuk Owner (Opsional)
              </label>
              <input
                type="text"
                value={registrationNote}
                onChange={(e) => setRegistrationNote(e.target.value)}
                placeholder="Contoh: Sudah ikut BOP tanggal 15"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium disabled:opacity-50"
          >
            {submitting ? "Mengirim Pengajuan..." : "Kirim ke Inbox Approval Owner"}
          </button>
        </form>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-900 flex items-center gap-2">
        <Shield className="w-4 h-4 shrink-0" />
        <span>{data.privacyNotice}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Partner Aktif di Tim Anda</div>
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
                  Belum ada partner aktif di jaringan Anda.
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

      {/* Leader's Nominations / Pending Requests Table */}
      {data.nominations && data.nominations.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Riwayat Pengajuan &amp; Referral Anggota Anda
            </h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status Approval Owner</th>
                <th className="px-4 py-3">Catatan / Alasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.nominations.map((n) => (
                <tr key={n.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{n.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{n.email}</td>
                  <td className="px-4 py-3">
                    {n.accountStatus === "PENDING_APPROVAL" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-900">
                        <Clock className="w-3 h-3" /> Menunggu Owner
                      </span>
                    )}
                    {n.accountStatus === "ACTIVE" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-900">
                        <CheckCircle2 className="w-3 h-3" /> Disetujui &amp; Aktif
                      </span>
                    )}
                    {n.accountStatus === "REJECTED" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-900">
                        <XCircle className="w-3 h-3" /> Ditolak
                      </span>
                    )}
                    {n.accountStatus === "SUSPENDED" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {n.rejectionReason ? `Ditolak: ${n.rejectionReason}` : n.registrationNote ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
