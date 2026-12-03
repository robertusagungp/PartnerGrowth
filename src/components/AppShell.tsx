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
} from "lucide-react";

interface UserInfo {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      })
      .catch(() => router.replace("/"));
  }, [router]);

  const canAccessNetwork =
    user?.roles.some((r) =>
      ["BUSINESS_PARTNER", "DELEGATED_COACH", "PLATFORM_ADMIN"].includes(r)
    ) ?? false;

  const isNetworkMode = pathname.startsWith("/network");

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

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  const navItems = isNetworkMode && canAccessNetwork ? networkNav : workspaceNav;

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
        {canAccessNetwork && (
          <div className="p-3 border-b border-slate-200">
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
              <Link
                href="/workspace"
                onClick={() => setMobileOpen(false)}
                className={`py-1.5 text-center rounded-md ${
                  !isNetworkMode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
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
            <div className="mb-2 px-2">
              <div className="text-sm font-medium text-slate-900 truncate">{user.fullName}</div>
              <div className="text-xs text-slate-500 truncate">{user.email}</div>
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
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
