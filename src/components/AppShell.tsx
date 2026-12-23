"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Calculator,
  Award,
  BookOpen,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Network,
  LogOut,
  Menu,
  X,
  UserCheck,
  Crown,
  ChevronRight,
  Info,
} from "lucide-react";

interface UserInfo {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  referralCode?: string | null;
  upline?: { id: string; fullName: string } | null;
}

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/workspace": {
    title: "Business Command Center",
    subtitle: "Ringkasan KPI, sales funnel & prioritas harian",
  },
  "/workspace/bank-nama": {
    title: "Bank Nama",
    subtitle: "Manajemen relasi & scoring prospek",
  },
  "/workspace/sales": {
    title: "Pipeline Penjualan",
    subtitle: "Tahapan peluang & kalender aktivitas",
  },
  "/workspace/alp-komisi": {
    title: "ALP & Komisi",
    subtitle: "Produksi terverifikasi & simulasi komisi",
  },
  "/workspace/career": {
    title: "Perjalanan Karier",
    subtitle: "Progres jenjang BE menuju BP",
  },
  "/workspace/produk": {
    title: "Produk Allianz",
    subtitle: "Katalog, contoh premi, benefit & ilustrasi timeline",
  },
  "/workspace/playbook": {
    title: "Sales Playbook",
    subtitle: "Objection handling, skrip WA & pengetahuan CI",
  },
  "/workspace/fna": {
    title: "Kalkulator FNA",
    subtitle: "Analisis kebutuhan proteksi & pencocokan RIPLAY",
  },
  "/workspace/ai": {
    title: "Asisten AI",
    subtitle: "Co-pilot penjualan, produk & strategi prospek",
  },
  "/network": {
    title: "Tim & Jaringan Saya",
    subtitle: "Performa partner, kode referral & nominasi",
  },
  "/admin": {
    title: "Owner Admin",
    subtitle: "Approval pendaftaran & manajemen hierarki user",
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "PG";
  const last = parts[parts.length - 1];
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section: string;
  badge?: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [hasPlatformAdmin, setHasPlatformAdmin] = useState(true);
  const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
  const [claimingOwner, setClaimingOwner] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function loadMe() {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        router.replace("/");
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setHasPlatformAdmin(data.hasPlatformAdmin ?? true);
      setPendingApprovalCount(data.pendingApprovalCount ?? 0);
    } catch {
      router.replace("/");
    }
  }

  useEffect(() => {
    void loadMe();
    const onProfileUpdated = () => void loadMe();
    window.addEventListener("pgos:profile-updated", onProfileUpdated);
    return () => window.removeEventListener("pgos:profile-updated", onProfileUpdated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isOwner = user?.roles.includes("PLATFORM_ADMIN") ?? false;
  const canAccessNetwork =
    user?.roles.some((r) =>
      ["BUSINESS_PARTNER", "BUSINESS_EXECUTIVE", "DELEGATED_COACH", "PLATFORM_ADMIN"].includes(r)
    ) ?? false;

  const isNetworkMode = pathname.startsWith("/network");
  const isAdminMode = pathname.startsWith("/admin");

  const workspaceNav: NavItem[] = [
    { href: "/workspace", label: "Ringkasan", icon: LayoutDashboard, section: "Bisnis" },
    { href: "/workspace/bank-nama", label: "Bank Nama", icon: Users, section: "Bisnis" },
    { href: "/workspace/sales", label: "Pipeline Penjualan", icon: Briefcase, section: "Bisnis" },
    { href: "/workspace/alp-komisi", label: "ALP & Komisi", icon: Calculator, section: "Bisnis" },
    { href: "/workspace/career", label: "Perjalanan Karier", icon: Award, section: "Bisnis" },
    {
      href: "/workspace/produk",
      label: "Produk Allianz",
      icon: BookOpen,
      section: "Penjualan & Edukasi",
      badge: "38",
    },
    {
      href: "/workspace/playbook",
      label: "Sales Playbook",
      icon: MessageSquareText,
      section: "Penjualan & Edukasi",
    },
    {
      href: "/workspace/fna",
      label: "Kalkulator FNA",
      icon: ShieldCheck,
      section: "Penjualan & Edukasi",
    },
    {
      href: "/workspace/ai",
      label: "Asisten AI",
      icon: Sparkles,
      section: "Penjualan & Edukasi",
    },
  ];

  const networkNav: NavItem[] = [
    { href: "/network", label: "Tim & Jaringan Saya", icon: Network, section: "Jaringan" },
  ];
  const adminNav: NavItem[] = [
    { href: "/admin", label: "Approval & Hierarki User", icon: UserCheck, section: "Administrasi" },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  async function handleClaimOwner() {
    setClaimingOwner(true);
    try {
      const res = await fetch("/api/admin/bootstrap-owner", { method: "POST" });
      if (res.ok) {
        await loadMe();
        router.push("/admin");
      }
    } finally {
      setClaimingOwner(false);
    }
  }

  const navItems =
    isAdminMode && isOwner
      ? adminNav
      : isNetworkMode && canAccessNetwork
        ? networkNav
        : workspaceNav;

  const groupedNav = navItems.reduce<Record<string, typeof navItems>>((acc, item) => {
    const key = item.section ?? "Menu";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const currentMeta = ROUTE_TITLES[pathname] ?? {
    title: "PartnerGrowth OS",
    subtitle: "Workspace Produktivitas Partner",
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f4f7fb]">
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#06132b] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-extrabold text-xs shadow-inner">
            PG
          </div>
          <div>
            <div className="font-bold text-sm leading-tight">PartnerGrowth OS</div>
            <div className="text-[11px] text-blue-200/80 leading-tight">{currentMeta.title}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-white transition"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Executive Dark Sidebar */}
      <aside
        className={`${
          mobileOpen ? "fixed inset-y-0 left-0 z-30 flex w-72" : "hidden"
        } md:sticky md:top-0 md:h-screen md:flex md:w-[272px] flex-col bg-gradient-to-b from-[#071530] via-[#0a1d42] to-[#081633] text-slate-100 shrink-0 shadow-xl`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-white flex items-center justify-center font-extrabold text-sm shadow-lg shadow-blue-500/30 ring-1 ring-white/25">
              PG
            </div>
            <div>
              <div className="font-bold text-white text-sm tracking-tight">PartnerGrowth OS</div>
              <div className="text-[11px] text-sky-200/75 font-medium">
                Executive Business Suite
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Tutup Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        {(canAccessNetwork || isOwner) && (
          <div className="px-3.5 pt-4 pb-3 border-b border-white/10 space-y-2">
            <div className="grid grid-cols-2 gap-1 p-1 bg-white/[0.07] rounded-xl text-xs font-semibold ring-1 ring-white/10">
              <Link
                href="/workspace"
                onClick={() => setMobileOpen(false)}
                className={`py-1.5 text-center rounded-lg transition ${
                  !isNetworkMode && !isAdminMode
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                My Workspace
              </Link>
              <Link
                href="/network"
                onClick={() => setMobileOpen(false)}
                className={`py-1.5 text-center rounded-lg transition ${
                  isNetworkMode
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                My Network
              </Link>
            </div>

            {isOwner && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isAdminMode
                    ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-sm"
                    : "bg-indigo-500/20 text-indigo-100 hover:bg-indigo-500/30 ring-1 ring-indigo-400/30"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" />
                  Owner Admin
                </span>
                {pendingApprovalCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold shadow">
                    {pendingApprovalCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto pg-scroll px-3 py-4 space-y-5">
          {Object.entries(groupedNav).map(([sectionName, items]) => (
            <div key={sectionName} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-sky-200/50">
                {sectionName}
              </div>
              {items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                const badge = item.badge;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition ${
                      active
                        ? "bg-gradient-to-r from-blue-600 to-blue-500/90 text-white shadow-md shadow-blue-950/40 ring-1 ring-white/15"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.08]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition ${
                          active ? "text-white" : "text-sky-300/75 group-hover:text-sky-200"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badge ? (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-sky-400/15 text-sky-200 group-hover:bg-sky-400/25"
                        }`}
                      >
                        {badge}
                      </span>
                    ) : (
                      active && <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Footer Card */}
        <div className="p-3.5 border-t border-white/10 bg-black/15">
          {user && (
            <div className="mb-2.5 p-2.5 rounded-xl bg-white/[0.06] ring-1 ring-white/10 flex items-start gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow">
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                  <span className="truncate">{user.fullName}</span>
                  {isOwner && (
                    <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                      Owner
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                {user.upline && (
                  <div className="text-[10px] text-slate-300/80 truncate">
                    Leader: <span className="font-medium text-sky-200">{user.upline.fullName}</span>
                  </div>
                )}
                {user.referralCode && (
                  <div className="text-[10px] text-sky-300 font-mono">
                    Kode: {user.referralCode}
                  </div>
                )}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-rose-200 hover:bg-rose-500/15 rounded-xl transition ring-1 ring-white/10 hover:ring-rose-400/30"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar dari Akun
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Frosted Utility Bar */}
        <div className="sticky top-0 z-20 hidden md:flex items-center justify-between gap-4 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-6 py-3">
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 leading-tight truncate">
              {currentMeta.title}
            </div>
            <div className="text-xs text-slate-500 truncate">{currentMeta.subtitle}</div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-[11px] font-medium text-amber-900 shrink-0">
            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              Platform independen (bukan aplikasi resmi Allianz) · Simulasi &amp; Edukasi
            </span>
          </div>
        </div>

        {/* Compact Mobile Disclaimer */}
        <div className="md:hidden bg-amber-50 border-b border-amber-200/80 px-4 py-1.5 text-[11px] text-amber-900">
          Platform produktivitas independen (bukan aplikasi resmi Allianz). Aturan komisi/ALP/promosi
          yang belum terverifikasi berjalan dalam Mode Simulasi.
        </div>

        {/* One-time safe Owner Bootstrap Banner (only visible if zero PLATFORM_ADMIN exists) */}
        {user && !hasPlatformAdmin && (
          <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm shadow-sm">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 shrink-0 text-amber-300" />
              <span>
                Belum ada <strong>Owner Platform</strong> yang ditetapkan di database. Jika Anda
                adalah Owner sistem ini, klaim akses Owner sekarang untuk mengaktifkan Approval &amp;
                Kontrol Upline.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClaimOwner}
              disabled={claimingOwner}
              className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold px-3.5 py-1.5 rounded-lg text-xs shrink-0 disabled:opacity-50 shadow-sm"
            >
              {claimingOwner ? "Memproses..." : "Klaim Akses Owner"}
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pg-animate-in">
          {children}
        </main>
      </div>
    </div>
  );
}
