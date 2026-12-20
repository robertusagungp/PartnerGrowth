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
} from "lucide-react";

interface UserInfo {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  referralCode?: string | null;
  upline?: { id: string; fullName: string } | null;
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

  const workspaceNav = [
    { href: "/workspace", label: "Ringkasan", icon: LayoutDashboard },
    { href: "/workspace/bank-nama", label: "Bank Nama", icon: Users },
    { href: "/workspace/sales", label: "Pipeline Penjualan", icon: Briefcase },
    { href: "/workspace/alp-komisi", label: "ALP & Komisi", icon: Calculator },
    { href: "/workspace/career", label: "Perjalanan Karier", icon: Award },
    { href: "/workspace/produk", label: "Produk Allianz", icon: BookOpen },
    { href: "/workspace/playbook", label: "Sales Playbook", icon: MessageSquareText },
    { href: "/workspace/fna", label: "Kalkulator FNA", icon: ShieldCheck },
    { href: "/workspace/ai", label: "Asisten AI", icon: Sparkles },
  ];

  const networkNav = [{ href: "/network", label: "Tim & Jaringan Saya", icon: Network }];
  const adminNav = [{ href: "/admin", label: "Approval & Hierarki User", icon: UserCheck }];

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

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            PG
          </div>
          <span className="font-semibold text-slate-900 text-sm">PartnerGrowth OS</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg border border-slate-200 text-slate-700"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:flex md:w-64 md:flex-col bg-white border-r border-slate-200 shrink-0`}
      >
        <div className="hidden md:flex items-center gap-2.5 px-5 py-4 border-b border-slate-200">
          <div className="h-8 w-8 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            PG
          </div>
          <div>
            <div className="font-semibold text-slate-900 text-sm">PartnerGrowth OS</div>
            <div className="text-[11px] text-slate-500">Workspace Produktivitas</div>
          </div>
        </div>

        {/* Mode Switcher */}
        {(canAccessNetwork || isOwner) && (
          <div className="p-3 border-b border-slate-200 space-y-2">
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
              <Link
                href="/workspace"
                onClick={() => setMobileOpen(false)}
                className={`py-1.5 text-center rounded-md ${
                  !isNetworkMode && !isAdminMode
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                My Workspace
              </Link>
              <Link
                href="/network"
                onClick={() => setMobileOpen(false)}
                className={`py-1.5 text-center rounded-md ${
                  isNetworkMode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                My Network
              </Link>
            </div>

            {isOwner && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
                  isAdminMode
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-indigo-50 text-indigo-900 hover:bg-indigo-100 border border-indigo-200"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" />
                  Owner Admin
                </span>
                {pendingApprovalCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                    {pendingApprovalCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-800"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          {user && (
            <div className="mb-2 px-2 space-y-0.5">
              <div className="text-sm font-medium text-slate-900 truncate flex items-center gap-1.5">
                <span className="truncate">{user.fullName}</span>
                {isOwner && (
                  <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-white">
                    Owner
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 truncate">{user.email}</div>
              {user.upline && (
                <div className="text-[11px] text-slate-500 truncate">
                  Leader: <span className="font-medium text-slate-700">{user.upline.fullName}</span>
                </div>
              )}
              {user.referralCode && (
                <div className="text-[11px] text-blue-700 font-mono">
                  Kode: {user.referralCode}
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-xs text-amber-900">
          Platform produktivitas independen (bukan aplikasi resmi Allianz). Aturan komisi/ALP/promosi
          yang belum terverifikasi berjalan dalam Mode Simulasi.
        </div>

        {/* One-time safe Owner Bootstrap Banner (only visible if zero PLATFORM_ADMIN exists) */}
        {user && !hasPlatformAdmin && (
          <div className="bg-indigo-600 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 shrink-0" />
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
              className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold px-3 py-1.5 rounded-lg text-xs shrink-0 disabled:opacity-50"
            >
              {claimingOwner ? "Memproses..." : "Klaim Akses Owner"}
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
