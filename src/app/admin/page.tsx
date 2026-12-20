"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  UserPlus,
  Users,
  GitBranch,
  Clock,
  AlertTriangle,
  Copy,
  Check,
  KeyRound,
  Search,
  Edit3,
  ShieldAlert,
  Crown,
} from "lucide-react";

type AccountStatus = "PENDING_APPROVAL" | "ACTIVE" | "REJECTED" | "SUSPENDED";
type BusinessRole =
  | "PROSPECTIVE_PARTNER"
  | "BUSINESS_EXECUTIVE"
  | "BUSINESS_PARTNER"
  | "DELEGATED_COACH";

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  accountStatus: AccountStatus;
  referralCode: string | null;
  roles: string[];
  careerLevel: string | null;
  requestedUpline: { id: string; fullName: string; email: string } | null;
  requestedRole: string | null;
  registrationNote: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  upline: { id: string; fullName: string; email: string } | null;
  recruiter: { id: string; fullName: string } | null;
  directDownlineCount: number;
}

interface EligibleLeader {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  referralCode: string | null;
}

interface Summary {
  total: number;
  pendingCount: number;
  activeCount: number;
  suspendedCount: number;
  rejectedCount: number;
  orphanActiveCount: number;
}

const ROLE_OPTIONS: { value: BusinessRole; label: string }[] = [
  { value: "PROSPECTIVE_PARTNER", label: "Calon Partner" },
  { value: "BUSINESS_EXECUTIVE", label: "Business Executive (BE)" },
  { value: "BUSINESS_PARTNER", label: "Business Partner (BP)" },
  { value: "DELEGATED_COACH", label: "Delegated Coach" },
];

function roleLabel(role: string): string {
  switch (role) {
    case "PLATFORM_ADMIN":
      return "Owner / Admin";
    case "BUSINESS_PARTNER":
      return "Business Partner (BP)";
    case "BUSINESS_EXECUTIVE":
      return "Business Executive (BE)";
    case "PROSPECTIVE_PARTNER":
      return "Calon Partner";
    case "DELEGATED_COACH":
      return "Delegated Coach";
    default:
      return role;
  }
}

function getPrimaryBusinessRole(roles: string[]): BusinessRole {
  if (roles.includes("BUSINESS_PARTNER")) return "BUSINESS_PARTNER";
  if (roles.includes("BUSINESS_EXECUTIVE")) return "BUSINESS_EXECUTIVE";
  if (roles.includes("DELEGATED_COACH")) return "DELEGATED_COACH";
  return "PROSPECTIVE_PARTNER";
}

function statusBadge(status: AccountStatus) {
  switch (status) {
    case "PENDING_APPROVAL":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-900">
          <Clock className="w-3 h-3" /> Menunggu Approval
        </span>
      );
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-900">
          <CheckCircle2 className="w-3 h-3" /> Aktif
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-900">
          <XCircle className="w-3 h-3" /> Ditolak
        </span>
      );
    case "SUSPENDED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
          <ShieldAlert className="w-3 h-3" /> Nonaktif
        </span>
      );
  }
}

export default function OwnerAdminPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [eligibleLeaders, setEligibleLeaders] = useState<EligibleLeader[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [tab, setTab] = useState<"approvals" | "directory" | "create">("approvals");
  const [directoryView, setDirectoryView] = useState<"table" | "tree">("table");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Approval card draft overrides per userId
  const [approveDrafts, setApproveDrafts] = useState<
    Record<string, { uplineId: string; role: BusinessRole }>
  >({});
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Edit user modal state
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [editUplineId, setEditUplineId] = useState("");
  const [editRole, setEditRole] = useState<BusinessRole>("PROSPECTIVE_PARTNER");
  const [editStatus, setEditStatus] = useState<"ACTIVE" | "SUSPENDED">("ACTIVE");

  // One-time credential banner shown right after creating user or resetting password
  const [credentialCard, setCredentialCard] = useState<{
    title: string;
    fullName: string;
    email: string;
    password: string;
    uplineName?: string;
  } | null>(null);

  // Direct create user form state
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<BusinessRole>("PROSPECTIVE_PARTNER");
  const [newUplineId, setNewUplineId] = useState("");
  const [newRecruiterId, setNewRecruiterId] = useState("");
  const [newNote, setNewNote] = useState("");
  const [creating, setCreating] = useState(false);

  // Owner pre-approved invitation token form
  const [invEmail, setInvEmail] = useState("");
  const [invName, setInvName] = useState("");
  const [invRole, setInvRole] = useState<BusinessRole>("PROSPECTIVE_PARTNER");
  const [invUplineId, setInvUplineId] = useState("");
  const [generatedInvite, setGeneratedInvite] = useState<{
    token: string;
    link: string;
    email: string;
    uplineName: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function fetchAdminData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memuat data Owner Admin");
        return;
      }
      setUsers(data.users ?? []);
      setEligibleLeaders(data.eligibleLeaders ?? []);
      setSummary(data.summary ?? null);

      const defaultLeaderId = data.eligibleLeaders?.[0]?.id ?? "";
      setNewUplineId((prev) => prev || defaultLeaderId);
      setInvUplineId((prev) => prev || defaultLeaderId);

      // Initialize approval drafts
      const drafts: Record<string, { uplineId: string; role: BusinessRole }> = {};
      for (const u of data.users as AdminUserRow[]) {
        if (u.accountStatus === "PENDING_APPROVAL") {
          drafts[u.id] = {
            uplineId: u.requestedUpline?.id ?? defaultLeaderId,
            role: (u.requestedRole as BusinessRole) ?? "PROSPECTIVE_PARTNER",
          };
        }
      }
      setApproveDrafts(drafts);
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchAdminData();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  }

  async function handleApprove(user: AdminUserRow) {
    const draft = approveDrafts[user.id];
    if (!draft?.uplineId) {
      setError("Leader / Upline wajib dipilih sebelum menyetujui user.");
      return;
    }
    setBusyId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uplineId: draft.uplineId,
          role: draft.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyetujui user");
        return;
      }
      showToast(
        `${user.fullName} berhasil disetujui & aktif di bawah Leader ${data.user?.uplineName ?? ""}.`
      );
      await fetchAdminData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(userId: string) {
    if (rejectReason.trim().length < 3) {
      setError("Alasan penolakan minimal 3 karakter.");
      return;
    }
    setBusyId(userId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menolak pengajuan");
        return;
      }
      setRejectTargetId(null);
      setRejectReason("");
      showToast("Pengajuan user telah ditolak.");
      await fetchAdminData();
    } finally {
      setBusyId(null);
    }
  }

  function generateRandomPassword(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
    let result = "Pg";
    const arr = new Uint32Array(8);
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(arr);
      for (let i = 0; i < arr.length; i++) {
        result += chars.charAt((arr[i] ?? 0) % chars.length);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }
    return result;
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;
    if (editNewPassword.trim() && editNewPassword.trim().length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    setBusyId(editingUser.id);
    setError(null);
    try {
      const isEditingOwner = editingUser.roles.includes("PLATFORM_ADMIN");
      const trimmedNewPassword = editNewPassword.trim();
      const payload = isEditingOwner
        ? {
            fullName: editFullName.trim(),
            phone: editPhone.trim() || null,
          }
        : {
            fullName: editFullName.trim(),
            email: editEmail.trim().toLowerCase(),
            phone: editPhone.trim() || null,
            newPassword: trimmedNewPassword || undefined,
            role: editRole,
            uplineId: editUplineId || undefined,
            accountStatus: editStatus,
          };

      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui user");
        return;
      }
      const updatedName = editFullName.trim() || editingUser.fullName;
      const updatedEmail = isEditingOwner ? editingUser.email : editEmail.trim().toLowerCase();
      const uplineObj = eligibleLeaders.find((l) => l.id === editUplineId);

      setEditingUser(null);
      setEditNewPassword("");
      showToast(`Profil & hierarki ${updatedName} berhasil diperbarui.`);

      if (trimmedNewPassword) {
        setCredentialCard({
          title: "Kata Sandi Baru Berhasil Diatur",
          fullName: updatedName,
          email: updatedEmail,
          password: trimmedNewPassword,
          uplineName: uplineObj?.fullName ?? editingUser.upline?.fullName,
        });
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pgos:profile-updated"));
      }
      await fetchAdminData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!newUplineId) {
      setError("Leader / Upline wajib dipilih.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newFullName,
          email: newEmail,
          phone: newPhone || undefined,
          password: newPassword,
          role: newRole,
          uplineId: newUplineId,
          recruiterId: newRecruiterId || undefined,
          registrationNote: newNote || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal membuat user baru");
        return;
      }
      showToast(
        `User ${data.user.fullName} berhasil dibuat & langsung aktif di bawah ${data.user.uplineName}.`
      );
      setCredentialCard({
        title: "Akun Tim Baru Berhasil Dibuat",
        fullName: data.user.fullName,
        email: data.user.email,
        password: newPassword,
        uplineName: data.user.uplineName,
      });
      setNewFullName("");
      setNewEmail("");
      setNewPhone("");
      setNewPassword("");
      setNewNote("");
      setNewRecruiterId("");
      await fetchAdminData();
      setTab("directory");
    } finally {
      setCreating(false);
    }
  }

  async function handleCreateInvitation(e: React.FormEvent) {
    e.preventDefault();
    if (!invUplineId) {
      setError("Leader / Upline wajib dipilih untuk undangan.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inviteeEmail: invEmail,
          inviteeFullName: invName || undefined,
          intendedRole: invRole,
          uplineId: invUplineId,
          expiresInDays: 7,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal membuat token undangan");
        return;
      }
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const link = `${origin}/?invite=${encodeURIComponent(data.invitation.rawToken)}&email=${encodeURIComponent(data.invitation.inviteeEmail)}`;
      setGeneratedInvite({
        token: data.invitation.rawToken,
        link,
        email: data.invitation.inviteeEmail,
        uplineName: data.invitation.uplineName,
      });
      setInvEmail("");
      setInvName("");
      showToast("Token undangan resmi berhasil dibuat.");
    } finally {
      setCreating(false);
    }
  }

  const pendingUsers = useMemo(
    () => users.filter((u) => u.accountStatus === "PENDING_APPROVAL"),
    [users]
  );

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== "ALL" && u.accountStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.upline?.fullName.toLowerCase().includes(q) ?? false) ||
        (u.referralCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [users, statusFilter, searchQuery]);

  // Build hierarchy tree from active users
  const hierarchyTree = useMemo(() => {
    const activeUsers = users.filter((u) => u.accountStatus === "ACTIVE");
    const byId = new Map(activeUsers.map((u) => [u.id, u]));
    const childrenMap = new Map<string, AdminUserRow[]>();
    const roots: AdminUserRow[] = [];
    const orphans: AdminUserRow[] = [];

    for (const u of activeUsers) {
      if (u.upline && byId.has(u.upline.id)) {
        const list = childrenMap.get(u.upline.id) ?? [];
        list.push(u);
        childrenMap.set(u.upline.id, list);
      } else if (u.roles.includes("PLATFORM_ADMIN")) {
        roots.push(u);
      } else {
        orphans.push(u);
      }
    }

    return { roots, orphans, childrenMap };
  }, [users]);

  function openEditModal(u: AdminUserRow) {
    setEditingUser(u);
    setEditFullName(u.fullName);
    setEditEmail(u.email);
    setEditPhone(u.phone ?? "");
    setEditNewPassword("");
    setEditUplineId(u.upline?.id ?? eligibleLeaders.find((l) => l.id !== u.id)?.id ?? "");
    setEditRole(getPrimaryBusinessRole(u.roles));
    setEditStatus(u.accountStatus === "SUSPENDED" ? "SUSPENDED" : "ACTIVE");
  }

  function renderTreeNode(node: AdminUserRow, depth = 0, visited = new Set<string>()) {
    if (visited.has(node.id)) return null;
    const nextVisited = new Set(visited);
    nextVisited.add(node.id);
    const children = hierarchyTree.childrenMap.get(node.id) ?? [];

    return (
      <div key={node.id} className={depth > 0 ? "ml-6 pl-4 border-l-2 border-slate-200 mt-2" : "mt-2"}>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {node.roles.includes("PLATFORM_ADMIN") && (
                <Crown className="w-4 h-4 text-indigo-600 shrink-0" />
              )}
              <span className="font-medium text-sm text-slate-900">{node.fullName}</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 font-medium">
                {node.roles.map(roleLabel).join(" · ")}
              </span>
              {node.referralCode && (
                <span className="text-[11px] font-mono text-slate-500">{node.referralCode}</span>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {node.email} · {children.length} downline langsung
            </div>
          </div>
          <button
            type="button"
            onClick={() => openEditModal(node)}
            className="text-xs px-2.5 py-1 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" /> Atur
          </button>
        </div>
        {children.map((child) => renderTreeNode(child, depth + 1, nextVisited))}
      </div>
    );
  }

  if (loading) {
    return <div className="text-sm text-slate-500">Memuat Panel Owner Admin...</div>;
  }

  if (error && users.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Crown className="w-6 h-6 text-indigo-700" />
            Owner Admin — Approval &amp; Hierarki User
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kontrol penuh persetujuan user baru, penetapan Leader/Upline, dan struktur jaringan.
          </p>
        </div>
        {users.find((u) => u.roles.includes("PLATFORM_ADMIN")) && (
          <button
            type="button"
            onClick={() => {
              const ownerRow = users.find((u) => u.roles.includes("PLATFORM_ADMIN"));
              if (ownerRow) openEditModal(ownerRow);
            }}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-medium flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Nama Tampil Owner
          </button>
        )}
      </div>

      {toast && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {credentialCard && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-2.5 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-semibold text-blue-950 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-blue-700" />
                {credentialCard.title}
              </div>
              <p className="text-xs text-blue-800 mt-0.5">
                Salin dan kirimkan kredensial ini ke tim Anda sekarang (kata sandi terenkripsi dan
                tidak bisa ditampilkan ulang setelah kotak ini ditutup).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCredentialCard(null)}
              className="text-xs text-blue-700 hover:underline shrink-0"
            >
              Tutup
            </button>
          </div>
          <div className="bg-white border border-blue-200 rounded-lg p-3 font-mono text-xs text-slate-800 space-y-1">
            <div>Nama: {credentialCard.fullName}</div>
            <div>Email Login: {credentialCard.email}</div>
            <div>Kata Sandi: {credentialCard.password}</div>
            {credentialCard.uplineName && <div>Leader: {credentialCard.uplineName}</div>}
          </div>
          <button
            type="button"
            onClick={() => {
              const origin = typeof window !== "undefined" ? window.location.origin : "";
              const shareText = [
                `Halo ${credentialCard.fullName}, akun PartnerGrowth OS Anda sudah siap:`,
                `Link Login: ${origin}`,
                `Email: ${credentialCard.email}`,
                `Kata Sandi: ${credentialCard.password}`,
                credentialCard.uplineName ? `Leader: ${credentialCard.uplineName}` : "",
              ]
                .filter(Boolean)
                .join("\n");
              void copyText("cred-card", shareText);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
          >
            {copiedKey === "cred-card" ? (
              <>
                <Check className="w-3.5 h-3.5" /> Kredensial Tersalin!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Salin Info Login (untuk WA)
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* KPI Summary */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setTab("approvals")}
            className={`text-left rounded-xl border p-4 transition ${
              summary.pendingCount > 0
                ? "bg-amber-50 border-amber-300"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="text-xs text-slate-600 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              Menunggu Approval
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.pendingCount}</div>
          </button>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              User Aktif
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.activeCount}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-600 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              Total Akun
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.total}</div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              summary.orphanActiveCount > 0
                ? "bg-red-50 border-red-200"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="text-xs text-slate-600 flex items-center gap-1.5">
              <AlertTriangle
                className={`w-3.5 h-3.5 ${
                  summary.orphanActiveCount > 0 ? "text-red-600" : "text-slate-400"
                }`}
              />
              Aktif Tanpa Upline
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {summary.orphanActiveCount}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab("approvals")}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
            tab === "approvals"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Clock className="w-4 h-4" />
          Inbox Approval
          {pendingUsers.length > 0 && (
            <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-red-600 text-white font-bold">
              {pendingUsers.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab("directory")}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
            tab === "directory"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <GitBranch className="w-4 h-4" />
          Direktori &amp; Hierarki Tim
        </button>

        <button
          type="button"
          onClick={() => setTab("create")}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
            tab === "create"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Tambah User / Undangan
        </button>
      </div>

      {/* TAB 1: APPROVAL INBOX */}
      {tab === "approvals" && (
        <div className="space-y-4">
          {pendingUsers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <div className="font-medium text-slate-900">Tidak ada pengajuan yang tertunda</div>
              <p className="text-xs text-slate-500">
                Semua pendaftaran via Link/Kode Leader atau pengajuan Leader akan muncul di sini
                untuk Anda setujui.
              </p>
            </div>
          ) : (
            pendingUsers.map((u) => {
              const draft = approveDrafts[u.id] ?? {
                uplineId: u.requestedUpline?.id ?? "",
                role: (u.requestedRole as BusinessRole) ?? "PROSPECTIVE_PARTNER",
              };
              const isRejecting = rejectTargetId === u.id;

              return (
                <div
                  key={u.id}
                  className="bg-white border border-amber-200 rounded-xl p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-slate-900">{u.fullName}</h3>
                        {statusBadge(u.accountStatus)}
                      </div>
                      <div className="text-sm text-slate-600 mt-0.5">
                        {u.email} {u.phone ? `· ${u.phone}` : ""}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Diajukan pada:{" "}
                        {new Date(u.createdAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {u.requestedUpline && (
                          <>
                            {" · "}Calon Leader awal:{" "}
                            <strong className="text-slate-700">{u.requestedUpline.fullName}</strong>
                          </>
                        )}
                      </div>
                      {u.registrationNote && (
                        <div className="mt-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700">
                          Catatan: {u.registrationNote}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Owner verification controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Tetapkan Leader / Upline Langsung <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={draft.uplineId}
                        onChange={(e) =>
                          setApproveDrafts((prev) => ({
                            ...prev,
                            [u.id]: { ...draft, uplineId: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="">-- Pilih Leader / Upline --</option>
                        {eligibleLeaders
                          .filter((l) => l.id !== u.id)
                          .map((leader) => (
                            <option key={leader.id} value={leader.id}>
                              {leader.fullName} ({leader.roles.map(roleLabel).join(", ")})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Role Awal
                      </label>
                      <select
                        value={draft.role}
                        onChange={(e) =>
                          setApproveDrafts((prev) => ({
                            ...prev,
                            [u.id]: { ...draft, role: e.target.value as BusinessRole },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isRejecting ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
                      <label className="block text-xs font-medium text-red-900">
                        Alasan Penolakan <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Contoh: Belum dikonfirmasi oleh Leader / data duplikat"
                        className="w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => void handleReject(u.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-medium disabled:opacity-50"
                        >
                          {busyId === u.id ? "Memproses..." : "Konfirmasi Tolak"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTargetId(null);
                            setRejectReason("");
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === u.id || !draft.uplineId}
                        onClick={() => void handleApprove(u)}
                        className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {busyId === u.id ? "Menyetujui..." : "Setujui & Aktifkan"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => {
                          setRejectTargetId(u.id);
                          setRejectReason("");
                        }}
                        className="px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-sm font-medium flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        Tolak
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: DIRECTORY & HIERARCHY TREE */}
      {tab === "directory" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, email, upline..."
                  className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="ALL">Semua Status</option>
                <option value="ACTIVE">Aktif</option>
                <option value="PENDING_APPROVAL">Menunggu Approval</option>
                <option value="SUSPENDED">Nonaktif</option>
                <option value="REJECTED">Ditolak</option>
              </select>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setDirectoryView("table")}
                className={`px-3 py-1.5 rounded-md ${
                  directoryView === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                Tabel User
              </button>
              <button
                type="button"
                onClick={() => setDirectoryView("tree")}
                className={`px-3 py-1.5 rounded-md ${
                  directoryView === "tree" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                Pohon Hierarki
              </button>
            </div>
          </div>

          {directoryView === "table" ? (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Leader / Upline</th>
                    <th className="px-4 py-3">Downline</th>
                    <th className="px-4 py-3">Kode Leader</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredDirectory.map((u) => {
                    const isPlatformAdmin = u.roles.includes("PLATFORM_ADMIN");
                    const isOrphan = u.accountStatus === "ACTIVE" && !isPlatformAdmin && !u.upline;

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900 flex items-center gap-1.5">
                            {isPlatformAdmin && <Crown className="w-3.5 h-3.5 text-indigo-600" />}
                            {u.fullName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {u.email} {u.phone ? `· ${u.phone}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {u.roles.map(roleLabel).join(", ")}
                        </td>
                        <td className="px-4 py-3">
                          {u.upline ? (
                            <div>
                              <div className="text-sm font-medium text-slate-800">
                                {u.upline.fullName}
                              </div>
                              {u.recruiter && u.recruiter.id !== u.upline.id && (
                                <div className="text-[11px] text-slate-500">
                                  Perekrut: {u.recruiter.fullName}
                                </div>
                              )}
                            </div>
                          ) : isPlatformAdmin ? (
                            <span className="text-xs text-indigo-700 font-medium">
                              Root (Owner)
                            </span>
                          ) : isOrphan ? (
                            <span className="inline-flex items-center gap-1 text-xs text-red-700 font-medium bg-red-50 px-2 py-0.5 rounded">
                              <AlertTriangle className="w-3 h-3" /> Belum ada Upline
                            </span>
                          ) : u.requestedUpline ? (
                            <span className="text-xs text-amber-800">
                              Diajukan: {u.requestedUpline.fullName}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{u.directDownlineCount}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {u.referralCode ?? "-"}
                        </td>
                        <td className="px-4 py-3">{statusBadge(u.accountStatus)}</td>
                        <td className="px-4 py-3 text-right">
                          {u.accountStatus === "PENDING_APPROVAL" ? (
                            <button
                              type="button"
                              onClick={() => setTab("approvals")}
                              className="text-xs font-medium text-amber-800 hover:underline"
                            >
                              Review Approval
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEditModal(u)}
                              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium"
                            >
                              Atur Upline / Role
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Struktur Jaringan Aktif
                </h3>
                {hierarchyTree.roots.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada root node Owner.</p>
                ) : (
                  hierarchyTree.roots.map((root) => renderTreeNode(root, 0))
                )}
              </div>

              {hierarchyTree.orphans.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
                  <div className="text-sm font-semibold text-red-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Akun Aktif Tanpa Upline ({hierarchyTree.orphans.length})
                  </div>
                  <p className="text-xs text-red-800">
                    Akun berikut dibuat sebelum aturan upline wajib aktif. Klik &quot;Atur&quot;
                    untuk menempatkan mereka di bawah Leader yang tepat.
                  </p>
                  {hierarchyTree.orphans.map((orphan) => renderTreeNode(orphan, 0))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DIRECT CREATE USER + OWNER PRE-APPROVED INVITATION */}
      {tab === "create" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Direct User Creation */}
          <form
            onSubmit={handleCreateUser}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-700" />
                Tambah User Langsung (Aktif Seketika)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Karena dibuat langsung oleh Owner, akun langsung aktif dengan Leader/Upline yang
                Anda tentukan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Nama partner"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  No. WhatsApp / HP
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Kata Sandi Awal <span className="text-red-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewPassword(generateRandomPassword())}
                    className="text-[11px] font-medium text-blue-700 hover:underline"
                  >
                    Generate Acak
                  </button>
                </div>
                <input
                  type="text"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Leader / Upline Langsung <span className="text-red-600">*</span>
              </label>
              <select
                required
                value={newUplineId}
                onChange={(e) => setNewUplineId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Leader / Upline --</option>
                {eligibleLeaders.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.fullName} ({l.roles.map(roleLabel).join(", ")})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as BusinessRole)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Perekrut (Opsional, jika beda)
                </label>
                <select
                  value={newRecruiterId}
                  onChange={(e) => setNewRecruiterId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Sama dengan Leader / Upline</option>
                  {eligibleLeaders.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Catatan internal"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm disabled:opacity-50"
            >
              {creating ? "Menyimpan..." : "Buat User & Kunci Upline"}
            </button>
          </form>

          {/* Owner Pre-approved Invitation Token */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-indigo-700" />
                Buat Link Undangan Resmi (Pre-Approved)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calon user dapat membuat kata sandi sendiri melalui link sekali pakai ini. Leader &amp;
                Role sudah Anda kunci sebelumnya.
              </p>
            </div>

            <form onSubmit={handleCreateInvitation} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Calon User <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  placeholder="calon@domain.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Calon User (Opsional)
                </label>
                <input
                  type="text"
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Leader / Upline Langsung <span className="text-red-600">*</span>
                </label>
                <select
                  required
                  value={invUplineId}
                  onChange={(e) => setInvUplineId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">-- Pilih Leader / Upline --</option>
                  {eligibleLeaders.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.fullName} ({l.roles.map(roleLabel).join(", ")})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                <select
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value as BusinessRole)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm disabled:opacity-50"
              >
                {creating ? "Membuat..." : "Generate Link Undangan"}
              </button>
            </form>

            {generatedInvite && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 space-y-2 text-xs">
                <div className="font-semibold text-emerald-900">
                  Link Undangan untuk {generatedInvite.email} (Leader: {generatedInvite.uplineName})
                </div>
                <div className="bg-white border border-emerald-200 rounded p-2 font-mono break-all text-[11px] text-slate-700">
                  {generatedInvite.link}
                </div>
                <button
                  type="button"
                  onClick={() => void copyText("inv-link", generatedInvite.link)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-700 text-white font-medium hover:bg-emerald-800"
                >
                  {copiedKey === "inv-link" ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Salin Link Aktivasi
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT PROFILE / UPLINE / ROLE / STATUS MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {editingUser.roles.includes("PLATFORM_ADMIN")
                  ? "Edit Profil Tampil Owner"
                  : "Atur Profil, Email, Password & Hierarki Tim"}
              </h3>
              {editingUser.roles.includes("PLATFORM_ADMIN") && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Email login tetap: <strong>{editingUser.email}</strong>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lengkap{" "}
                {editingUser.roles.includes("PLATFORM_ADMIN")
                  ? "(Ditampilkan ke Tim sebagai Nama Leader)"
                  : ""}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={editFullName}
                onChange={(e) => setEditFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {!editingUser.roles.includes("PLATFORM_ADMIN") && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Login Tim <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                No. WhatsApp / HP (Opsional)
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {!editingUser.roles.includes("PLATFORM_ADMIN") && (
              <>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Reset Kata Sandi (Opsional)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditNewPassword(generateRandomPassword())}
                      className="text-[11px] font-medium text-blue-700 hover:underline"
                    >
                      Generate Acak
                    </button>
                  </div>
                  <input
                    type="text"
                    minLength={8}
                    value={editNewPassword}
                    onChange={(e) => setEditNewPassword(e.target.value)}
                    placeholder="Kosongkan jika tidak ingin ubah password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                  />
                  <p className="text-[11px] text-slate-500">
                    Demi keamanan, password lama terenkripsi satu arah dan tidak dapat dilihat. Isi
                    kolom ini untuk menetapkan password baru bagi tim Anda.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Leader / Upline Langsung
                  </label>
                  <select
                    value={editUplineId}
                    onChange={(e) => setEditUplineId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Pilih Leader / Upline --</option>
                    {eligibleLeaders
                      .filter((l) => l.id !== editingUser.id)
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.fullName} ({l.roles.map(roleLabel).join(", ")})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Role Bisnis
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as BusinessRole)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Status Akun
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as "ACTIVE" | "SUSPENDED")}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="SUSPENDED">Nonaktifkan (Suspend)</option>
                  </select>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busyId === editingUser.id}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium disabled:opacity-50"
              >
                {busyId === editingUser.id ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
