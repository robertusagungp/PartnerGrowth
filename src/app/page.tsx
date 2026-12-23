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
  BookOpen,
  TrendingUp,
  Sparkles,
  Calculator,
} from "lucide-react";

interface LeaderPreview {
  valid: boolean;
  code: string;
  leaderName: string;
  careerLevel: string;
}

const PLATFORM_HIGHLIGHTS = [
  {
    icon: BookOpen,
    title: "38 Produk Allianz + Timeline Ilustrasi",
    desc: "Dilengkapi contoh premi, rincian santunan, dan ilustrasi timeline yang mudah dijelaskan ke nasabah.",
  },
  {
    icon: TrendingUp,
    title: "Bank Nama, Pipeline & Simulasi ALP",
    desc: "Pantau prospek prioritas, jadwal follow-up, hingga konversi ALP & komisi secara terstruktur.",
  },
  {
    icon: Calculator,
    title: "Kalkulator FNA Tervalidasi RIPLAY",
    desc: "Hitung gap proteksi ideal nasabah dan cocokan otomatis dengan aturan usia masuk produk.",
  },
  {
    icon: Sparkles,
    title: "Sales Playbook & Asisten AI",
    desc: "Skrip WA siap pakai, handling keberatan BPJS/unit link, serta kamus kondisi penyakit kritis.",
  },
];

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
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) router.replace("/workspace");
      })
      .catch(() => {});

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
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f4f7fb]">
      {/* Left Executive Hero Panel */}
      <section className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-hero-gradient text-white p-12 xl:p-16 flex-col justify-between">
        {/* Decorative ambient glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25 flex items-center justify-center font-extrabold text-sm shadow-lg">
            PG
          </div>
          <div>
            <div className="font-bold text-base tracking-tight">PartnerGrowth OS</div>
            <div className="text-xs text-sky-200/80">Executive Partner Productivity Suite</div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6 my-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 ring-1 ring-white/20 text-xs font-medium text-sky-100">
            <Sparkles className="w-3.5 h-3.5 text-sky-300" />
            Dirancang khusus untuk Partner Bisnis Asuransi Modern
          </div>
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15]">
            Grow Your Business.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-100">
              Build Your Network.
            </span>
          </h1>
          <p className="text-base text-blue-100/85 leading-relaxed">
            Satu workspace terpadu untuk mengelola Bank Nama, pipeline penjualan, simulasi ALP &amp;
            komisi, kalkulator FNA tervalidasi RIPLAY, hingga katalog produk Allianz lengkap dengan
            ilustrasi timeline.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {PLATFORM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white/[0.08] backdrop-blur-sm ring-1 ring-white/15 p-4 space-y-1.5"
                >
                  <div className="h-8 w-8 rounded-lg bg-sky-400/20 text-sky-200 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <p className="text-xs text-blue-100/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-blue-200/75">
          <ShieldCheck className="w-4 h-4 text-sky-300 shrink-0" />
          <span>
            Platform produktivitas independen (bukan aplikasi resmi Allianz). Akses tertutup berbasis
            Leader/Upline &amp; persetujuan Owner.
          </span>
        </div>
      </section>

      {/* Right Auth Form Panel */}
      <section className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md pg-card p-6 sm:p-8 pg-animate-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#003781] to-blue-600 text-white flex items-center justify-center font-extrabold text-sm shadow-md">
              PG
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">PartnerGrowth OS</h1>
              <p className="text-xs text-slate-500">
                Grow Your Business. Build Your Network. Achieve Your Goals.
              </p>
            </div>
          </div>

          <div className="mt-4 mb-6 rounded-xl bg-blue-50/70 border border-blue-200/70 px-3.5 py-2.5 text-xs text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#003781] shrink-0 mt-0.5" />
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
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition"
              >
                Kembali ke Halaman Masuk
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className={`py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
                    mode === "login"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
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
                  className={`py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
                    mode === "register"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserPlus className="w-4 h-4" /> Daftar
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700 font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                          Jalur Pendaftaran
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setRegisterMethod("leader");
                              setError(null);
                            }}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition ${
                              registerMethod === "leader"
                                ? "bg-[#003781] text-white"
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
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition ${
                              registerMethod === "invite"
                                ? "bg-[#003781] text-white"
                                : "bg-white text-slate-600 border border-slate-200"
                            }`}
                          >
                            Token Owner
                          </button>
                        </div>
                      </div>

                      {registerMethod === "leader" ? (
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-700">
                            Kode Leader / Upline <span className="text-rose-600">*</span>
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
                              className="pg-input flex-1 font-mono uppercase"
                            />
                            <button
                              type="button"
                              onClick={() => void lookupLeaderCode(leaderCode)}
                              disabled={checkingLeader || !leaderCode.trim()}
                              className="pg-btn-secondary px-3 text-xs shrink-0"
                            >
                              {checkingLeader ? "..." : "Cek"}
                            </button>
                          </div>

                          {leaderPreview && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>
                                Leader terverifikasi: <strong>{leaderPreview.leaderName}</strong> (
                                {leaderPreview.careerLevel})
                              </span>
                            </div>
                          )}
                          {leaderLookupError && (
                            <div className="text-xs text-rose-600 font-medium">
                              {leaderLookupError}
                            </div>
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
                          <label className="block text-xs font-semibold text-slate-700">
                            Token Undangan Resmi Owner <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={inviteToken}
                            onChange={(e) => setInviteToken(e.target.value)}
                            placeholder="Tempel token undangan dari Owner"
                            className="pg-input font-mono"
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
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Nama Lengkap <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Contoh: Andi Pratama"
                        className="pg-input"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        No. WhatsApp / HP (Opsional)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="pg-input"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@domain.com"
                    className="pg-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kata Sandi
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="pg-input"
                  />
                </div>

                {mode === "register" && registerMethod === "leader" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Catatan untuk Owner (Opsional)
                    </label>
                    <input
                      type="text"
                      value={registrationNote}
                      onChange={(e) => setRegistrationNote(e.target.value)}
                      placeholder="Contoh: Rekrutan tim Jakarta Selatan"
                      className="pg-input"
                    />
                  </div>
                )}

                <button type="submit" disabled={loading} className="pg-btn-primary w-full py-3">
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
      </section>
    </main>
  );
}
