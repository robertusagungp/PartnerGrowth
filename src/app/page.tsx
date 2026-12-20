"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ArrowRight,
  UserPlus,
  LogIn,
  CheckCircle2,
  Clock,
  Users,
  KeyRound,
} from "lucide-react";

interface LeaderPreview {
  valid: boolean;
  code: string;
  leaderName: string;
  careerLevel: string;
}

export default function AuthLandingPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [registerMethod, setRegisterMethod] = useState<"leader" | "invite">("leader");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [leaderCode, setLeaderCode] = useState("");
  const [inviteToken, setInviteToken] = useState("");
  const [registrationNote, setRegistrationNote] = useState("");

  const [leaderPreview, setLeaderPreview] = useState<LeaderPreview | null>(null);
  const [leaderLookupError, setLeaderLookupError] = useState<string | null>(null);
  const [checkingLeader, setCheckingLeader] = useState(false);

  const [pendingSuccess, setPendingSuccess] = useState<{
    message: string;
    leaderName: string;
    email: string;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function lookupLeaderCode(rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    if (!code || code.length < 4) {
      setLeaderPreview(null);
      setLeaderLookupError(null);
      return;
    }
    setCheckingLeader(true);
    setLeaderLookupError(null);
    try {
      const res = await fetch(`/api/auth/referral?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (res.ok && data.valid) {
        setLeaderPreview(data);
        setLeaderLookupError(null);
      } else {
        setLeaderPreview(null);
        setLeaderLookupError(data.error ?? "Kode Leader tidak ditemukan");
      }
    } catch {
      setLeaderPreview(null);
    } finally {
      setCheckingLeader(false);
    }
  }

  useEffect(() => {
    // Check if already logged in
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) router.replace("/workspace");
      })
      .catch(() => {});

    // Read ?ref= or ?invite= query params from URL
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref")?.trim().toUpperCase();
      const invite = params.get("invite")?.trim();
      const prefillEmail = params.get("email")?.trim();

      if (prefillEmail) setEmail(prefillEmail);

      if (invite) {
        setMode("register");
        setRegisterMethod("invite");
        setInviteToken(invite);
      } else if (ref) {
        setMode("register");
        setRegisterMethod("leader");
        setLeaderCode(ref);
        void lookupLeaderCode(ref);
      }
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : {
              email,
              password,
              fullName,
              phone: phone.trim() || undefined,
              leaderCode: registerMethod === "leader" ? leaderCode.trim().toUpperCase() : undefined,
              inviteToken: registerMethod === "invite" ? inviteToken.trim() : undefined,
              registrationNote: registrationNote.trim() || undefined,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan");
        return;
      }

      if (mode === "register" && data.status === "PENDING_APPROVAL") {
        setPendingSuccess({
          message:
            data.message ??
            "Pendaftaran berhasil dikirim dan sedang menunggu persetujuan Owner.",
          leaderName: data.leaderName ?? leaderPreview?.leaderName ?? "-",
          email: data.user?.email ?? email,
        });
        return;
      }

      router.push("/workspace");
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="h-9 w-9 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold">
            PG
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">PartnerGrowth OS</h1>
            <p className="text-xs text-slate-500">
              Grow Your Business. Build Your Network. Achieve Your Goals.
            </p>
          </div>
        </div>

        <div className="mt-4 mb-6 rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-xs text-slate-600 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <span>
            Platform produktivitas bisnis independen. Bukan aplikasi resmi Allianz. Pendaftaran
            user baru wajib memiliki Leader/Upline yang jelas dan persetujuan Owner.
          </span>
        </div>

        {pendingSuccess ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                Menunggu Persetujuan Owner
              </div>
              <p className="text-sm text-amber-800">{pendingSuccess.message}</p>
              <div className="pt-2 border-t border-amber-200 text-xs text-amber-900 space-y-1">
                <div>
                  <span className="font-medium">Email Terdaftar:</span> {pendingSuccess.email}
                </div>
                <div>
                  <span className="font-medium">Leader / Upline:</span> {pendingSuccess.leaderName}
                </div>
                <div>
                  <span className="font-medium">Status:</span> PENDING APPROVAL
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPendingSuccess(null);
                setMode("login");
                setPassword("");
              }}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`py-2 text-sm font-medium rounded-md flex items-center justify-center gap-1.5 ${
                  mode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                <LogIn className="w-4 h-4" /> Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`py-2 text-sm font-medium rounded-md flex items-center justify-center gap-1.5 ${
                  mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                <UserPlus className="w-4 h-4" /> Daftar
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  {/* Method selector: Leader Code vs Owner Invite Token */}
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                        Jalur Pendaftaran (Wajib Upline)
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRegisterMethod("leader");
                            setError(null);
                          }}
                          className={`px-2 py-1 text-[11px] font-medium rounded ${
                            registerMethod === "leader"
                              ? "bg-blue-700 text-white"
                              : "bg-white text-slate-600 border border-slate-200"
                          }`}
                        >
                          Kode Leader
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRegisterMethod("invite");
                            setError(null);
                          }}
                          className={`px-2 py-1 text-[11px] font-medium rounded ${
                            registerMethod === "invite"
                              ? "bg-blue-700 text-white"
                              : "bg-white text-slate-600 border border-slate-200"
                          }`}
                        >
                          Token Owner
                        </button>
                      </div>
                    </div>

                    {registerMethod === "leader" ? (
                      <div className="space-y-2">
                        <label className="block text-xs font-medium text-slate-700">
                          Kode Leader / Upline <span className="text-red-600">*</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            value={leaderCode}
                            onChange={(e) => {
                              setLeaderCode(e.target.value.toUpperCase());
                              setLeaderPreview(null);
                              setLeaderLookupError(null);
                            }}
                            onBlur={() => void lookupLeaderCode(leaderCode)}
                            placeholder="Contoh: PG-7K4M9Q"
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <button
                            type="button"
                            onClick={() => void lookupLeaderCode(leaderCode)}
                            disabled={checkingLeader || !leaderCode.trim()}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 disabled:opacity-50"
                          >
                            {checkingLeader ? "..." : "Cek"}
                          </button>
                        </div>

                        {leaderPreview && (
                          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>
                              Leader terverifikasi: <strong>{leaderPreview.leaderName}</strong> (
                              {leaderPreview.careerLevel})
                            </span>
                          </div>
                        )}
                        {leaderLookupError && (
                          <div className="text-xs text-red-600">{leaderLookupError}</div>
                        )}
                        <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                          <Users className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                          <span>
                            Akun yang mendaftar lewat Kode/Link Leader akan masuk ke antrean
                            approval Owner sebelum aktif.
                          </span>
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-slate-700">
                          Token Undangan Resmi Owner <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={inviteToken}
                          onChange={(e) => setInviteToken(e.target.value)}
                          placeholder="Tempel token undangan dari Owner"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                          <span>
                            Token resmi dari Owner sudah menentukan Leader/Upline Anda dan langsung
                            mengaktifkan akun.
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Andi Pratama"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      No. WhatsApp / HP (Opsional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kata Sandi</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {mode === "register" && registerMethod === "leader" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Catatan untuk Owner (Opsional)
                  </label>
                  <input
                    type="text"
                    value={registrationNote}
                    onChange={(e) => setRegistrationNote(e.target.value)}
                    placeholder="Contoh: Rekrutan tim Jakarta Selatan"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition"
              >
                {loading
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk ke Workspace"
                    : registerMethod === "leader"
                      ? "Ajukan Pendaftaran (Approval Owner)"
                      : "Aktifkan Akun dengan Token"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
