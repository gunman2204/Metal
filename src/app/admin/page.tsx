"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiMutate } from "@/lib/api-client";
import {
  LayoutDashboard,
  Inbox,
  Users,
  FlaskConical,
  Atom,
  Briefcase,
  FileText,
  Newspaper,
  GraduationCap,
  BookOpen,
  Award,
  Film,
  Cloud,
  Settings,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Search,
  X,
  ExternalLink,
  Lock,
  ArrowUp,
  ArrowDown,
  Shield,
  UserCog,
  HelpCircle,
  CalendarDays,
  Globe,
} from "lucide-react";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import { AdminOverviewPanel } from "@/components/admin/AdminOverviewPanel";
import { AdminInquiriesPanel } from "@/components/admin/AdminInquiriesPanel";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";
import { AdminCloudinaryPanel } from "@/components/admin/AdminCloudinaryPanel";
import { AdminStudentsPanel } from "@/components/admin/AdminStudentsPanel";
import { AdminFormsPanel } from "@/components/admin/AdminFormsPanel";
import { FacultyProfilePanel } from "@/components/admin/FacultyProfilePanel";
import { AdminAccountsPanel } from "@/components/admin/AdminAccountsPanel";
import { AdminRoomsPanel } from "@/components/admin/AdminRoomsPanel";
import { ExcelGridEditor } from "@/components/admin/ExcelGridEditor";
import { getCmsExcelColumns } from "@/components/admin/excel-columns";
import {
  ViewModeToggle,
  type EditorViewMode,
} from "@/components/admin/ViewModeToggle";
import { useModalLock } from "@/lib/useModalLock";
import type { CmsResource } from "@/lib/admin-crud";
import type { AuthSession } from "@/types";

type AdminTabId =
  | "overview"
  | "students"
  | "forms"
  | "accounts"
  | "faculty-profile"
  | "rooms"
  | "cloudinary"
  | CmsResource;

interface TabDef {
  id: AdminTabId;
  label: string;
  group: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_TABS: TabDef[] = [
  {
    id: "overview",
    label: "Overview",
    group: "Start",
    description: "Department summary and quick links to all 6 website sections.",
    icon: LayoutDashboard,
  },
  // 1. ABOUT
  {
    id: "settings",
    label: "Homepage & About",
    group: "1. About",
    description: "Hero carousel slides, notice sticker, and contact info.",
    icon: Settings,
  },
  {
    id: "alumni",
    label: "Notable Alumni",
    group: "1. About",
    description: "Showcase distinguished alumni stories and achievements.",
    icon: Award,
  },
  {
    id: "media",
    label: "Gallery & Videos",
    group: "1. About",
    description: "Manage virtual tour videos and photo gallery highlights.",
    icon: Film,
  },
  // 2. RESEARCH
  {
    id: "research",
    label: "Research Areas",
    group: "2. Research",
    description: "Edit core research pillars and thematic thrust descriptions.",
    icon: Atom,
  },
  {
    id: "projects",
    label: "Sponsored Projects",
    group: "2. Research",
    description: "Manage funded R&D projects, agencies, grants, and PIs.",
    icon: Briefcase,
  },
  {
    id: "publications",
    label: "Publications",
    group: "2. Research",
    description: "Maintain highlighted departmental research publications.",
    icon: FileText,
  },
  // 3. PEOPLE (Website Profiles: Faculty, Ph.D. Scholars, Staff)
  {
    id: "people",
    label: "Faculty & Ph.D. Profiles",
    group: "3. People",
    description:
      "Manage public website profiles for faculty, Ph.D. scholars, and staff.",
    icon: Users,
  },
  {
    id: "accounts",
    label: "Faculty Login Emails",
    group: "3. People",
    description: "Authorize faculty accounts for self-service & rooms.",
    icon: Shield,
  },
  // 4. ACADEMICS
  {
    id: "programs",
    label: "Degree Programs",
    group: "4. Academics",
    description: "Edit B.Tech, Dual Degree, M.Tech, and Ph.D. programs.",
    icon: GraduationCap,
  },
  {
    id: "courses",
    label: "Courses",
    group: "4. Academics",
    description: "Update course codes, credits, and instructors.",
    icon: BookOpen,
  },
  // 5. FACILITIES
  {
    id: "facilities",
    label: "Labs & Facilities",
    group: "5. Facilities",
    description: "Update laboratory equipment lists and in-charge details.",
    icon: FlaskConical,
  },
  {
    id: "cloudinary",
    label: "Uploaded Photos",
    group: "5. Facilities",
    description: "Browse or clean up uploaded images.",
    icon: Cloud,
  },
  // 6. NEWS
  {
    id: "news",
    label: "News & Events",
    group: "6. News",
    description: "Publish department news, seminars, awards, and events.",
    icon: Newspaper,
  },
  {
    id: "inquiries",
    label: "Contact Messages",
    group: "6. News",
    description: "Read messages submitted from the Contact page.",
    icon: Inbox,
  },
];

const FACULTY_TABS: TabDef[] = [
  {
    id: "faculty-profile",
    label: "My Profile",
    group: "Faculty Portal",
    description: "Update your personal biography, cover photo, and links.",
    icon: UserCog,
  },
];

const SORTABLE_TABS = new Set<AdminTabId>([
  "people",
  "facilities",
  "research",
  "projects",
  "publications",
  "programs",
  "courses",
  "alumni",
  "media",
]);

function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(arr: unknown): string {
  return Array.isArray(arr) ? arr.join("\n") : "";
}

function slugifyClient(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loginMode, setLoginMode] = useState<"ADMIN" | "FACULTY">("ADMIN");
  const [password, setPassword] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [facultyUsePassword, setFacultyUsePassword] = useState(false);
  const [facultyPassword, setFacultyPassword] = useState("");
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<EditorViewMode>("normal");
  const [showGuide, setShowGuide] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const visibleTabs = session?.role === "FACULTY" ? FACULTY_TABS : ADMIN_TABS;

  const isCustomPanel =
    activeTab === "overview" ||
    activeTab === "students" ||
    activeTab === "forms" ||
    activeTab === "accounts" ||
    activeTab === "faculty-profile" ||
    activeTab === "rooms" ||
    activeTab === "inquiries" ||
    activeTab === "settings" ||
    activeTab === "cloudinary";

  const isModalOpen = Boolean((isCreating || editingItem) && !isCustomPanel);

  const closeModal = useCallback(() => {
    setIsCreating(false);
    setEditingItem(null);
    setFormState({});
  }, []);

  useModalLock(isModalOpen, closeModal);

  useEffect(() => {
    if (isModalOpen) {
      modalRef.current?.focus();
    }
  }, [isModalOpen]);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth");
      const data = (await res.json()) as {
        authenticated: boolean;
        session?: AuthSession | null;
      };
      setAuthenticated(Boolean(data.authenticated));
      setSession(data.session ?? null);
      if (data.session?.role === "FACULTY") {
        setActiveTab("faculty-profile");
      }
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const loadResource = useCallback(async (resource: CmsResource) => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/${resource}`);
      const data = (await res.json()) as {
        ok: boolean;
        items?: Record<string, unknown>[];
        error?: string;
      };
      if (res.ok && data.ok) {
        setItems(data.items ?? []);
      } else {
        setStatusMsg({
          type: "err",
          text: data.error || `Failed to load ${resource}`,
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error loading data" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (
      authenticated &&
      session?.role === "ADMIN" &&
      activeTab !== "overview" &&
      activeTab !== "students" &&
      activeTab !== "forms" &&
      activeTab !== "accounts" &&
      activeTab !== "faculty-profile" &&
      activeTab !== "rooms" &&
      activeTab !== "inquiries" &&
      activeTab !== "settings" &&
      activeTab !== "cloudinary"
    ) {
      void loadResource(activeTab);
    }
  }, [authenticated, session?.role, activeTab, loadResource]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "admin_login", password }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        session?: AuthSession;
        error?: string;
      };
      if (res.ok && data.ok) {
        setAuthenticated(true);
        setSession(data.session ?? null);
        setActiveTab("overview");
        setPassword("");
      } else {
        setAuthError(data.error || "Invalid password");
      }
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleFacultyRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "faculty_request_otp",
          email: facultyEmail,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        setOtpSent(true);
        setAuthInfo(
          data.message || "Verification code sent to your IIT KGP email."
        );
      } else {
        setAuthError(data.error || "Unable to send OTP.");
      }
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleFacultyVerifyLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          facultyUsePassword
            ? {
                action: "faculty_password_login",
                email: facultyEmail,
                password: facultyPassword,
              }
            : {
                action: "faculty_verify_otp",
                email: facultyEmail,
                code: otpCode,
              }
        ),
      });
      const data = (await res.json()) as {
        ok: boolean;
        session?: AuthSession;
        error?: string;
      };
      if (res.ok && data.ok) {
        setAuthenticated(true);
        setSession(data.session ?? null);
        setActiveTab("faculty-profile");
        setOtpCode("");
        setFacultyPassword("");
      } else {
        setAuthError(data.error || "Authentication failed.");
      }
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await apiMutate("/api/admin/auth", "DELETE");
    setAuthenticated(false);
    setSession(null);
    setItems([]);
    setOtpSent(false);
    setAuthInfo(null);
  }

  function openCreate() {
    if (isCustomPanel) return;
    setIsCreating(true);
    setEditingItem(null);
    setFormState(getDefaultForm(activeTab as CmsResource, items.length));
  }

  function openEdit(item: Record<string, unknown>) {
    if (isCustomPanel) return;
    setIsCreating(false);
    setEditingItem(item);
    setFormState(prepareEditForm(item));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isCustomPanel) return;

    setSaving(true);
    setStatusMsg(null);

    try {
      const resource = activeTab as CmsResource;
      const payload = serializeForm(resource, formState);
      const url = isCreating
        ? `/api/admin/${resource}`
        : `/api/admin/${resource}/${String(editingItem?.id)}`;
      const res = await apiMutate(
        url,
        isCreating ? "POST" : "PATCH",
        payload
      );

      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMsg({
          type: "err",
          text: data.error || "Failed to save record",
        });
        return;
      }

      closeModal();
      setStatusMsg({
        type: "ok",
        text: isCreating
          ? "Record created and public pages revalidated."
          : "Record updated and public pages revalidated.",
      });
      await loadResource(resource);
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving record" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Record<string, unknown>) {
    if (isCustomPanel) return;
    const resource = activeTab as CmsResource;
    const label = String(item.name || item.title || item.code || item.id);
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;

    const res = await apiMutate(
      `/api/admin/${resource}/${String(item.id)}`,
      "DELETE"
    );
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (res.ok && data.ok) {
      setStatusMsg({ type: "ok", text: `Deleted "${label}".` });
      await loadResource(resource);
    } else {
      setStatusMsg({
        type: "err",
        text: data.error || "Failed to delete record",
      });
    }
  }

  async function handleMoveOrder(index: number, delta: -1 | 1) {
    if (isCustomPanel) return;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;

    const resource = activeTab as CmsResource;
    const current = items[index];
    const swap = items[target];

    const currentOrder = Number(current.sortOrder ?? index);
    const swapOrder = Number(swap.sortOrder ?? target);
    const nextCurrentOrder = currentOrder === swapOrder ? target : swapOrder;
    const nextSwapOrder = currentOrder === swapOrder ? index : currentOrder;

    await Promise.all([
      apiMutate(`/api/admin/${resource}/${String(current.id)}`, "PATCH", {
        ...current,
        sortOrder: nextCurrentOrder,
      }),
      apiMutate(`/api/admin/${resource}/${String(swap.id)}`, "PATCH", {
        ...swap,
        sortOrder: nextSwapOrder,
      }),
    ]);

    await loadResource(resource);
  }

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return JSON.stringify(item).toLowerCase().includes(q);
  });

  async function handleExcelSaveResource(
    changes: Array<{ row: Record<string, unknown>; isNew: boolean }>
  ) {
    const resource = activeTab as CmsResource;
    let saved = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const change of changes) {
      try {
        const r = { ...change.row };
        if (resource === "people") {
          r.socialLinks = {
            ...((r.socialLinks as Record<string, unknown> | undefined) ?? {}),
            linkedin: r.linkedinId ?? "",
          };
          if (change.isNew && !r.slug && r.name) {
            r.slug = slugifyClient(String(r.name));
          }
        }
        if (
          change.isNew &&
          !r.slug &&
          (r.name || r.title || r.degree) &&
          ["facilities", "research", "news", "programs"].includes(resource)
        ) {
          r.slug = slugifyClient(String(r.name || r.title || r.degree));
        }

        const url = change.isNew
          ? `/api/admin/${resource}`
          : `/api/admin/${resource}/${String(r.id)}`;
        const res = await apiMutate(url, change.isNew ? "POST" : "PATCH", r);
        const data = (await res.json()) as { ok: boolean; error?: string };
        if (res.ok && data.ok) {
          saved++;
        } else {
          failed++;
          errors.push(
            `${String(r.name || r.title || r.code || "Row")}: ${data.error || "Failed to save"}`
          );
        }
      } catch {
        failed++;
        errors.push("Network error saving row");
      }
    }

    if (saved > 0) {
      await loadResource(resource);
    }
    return { saved, failed, errors };
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-20">
        <p className="text-sm text-slate-500">Checking admin session...</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 pt-20">
        <div className="w-full max-w-md bg-white border border-slate-200 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 text-white">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-slate-900">
                MME Department Portal
              </h1>
              <p className="text-xs text-slate-500">
                Admin Console & Faculty Self-Service
              </p>
            </div>
          </div>

          {/* Role Selector Tabs */}
          <div className="grid grid-cols-2 border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setLoginMode("ADMIN");
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={`py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                loginMode === "ADMIN"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode("FACULTY");
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={`py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                loginMode === "FACULTY"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Faculty (@iitkgp)
            </button>
          </div>

          {authError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5">
              {authError}
            </p>
          )}
          {authInfo && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5">
              {authInfo}
            </p>
          )}

          {loginMode === "ADMIN" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter ADMIN_PASSWORD"
                  className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting ? "Signing In..." : "Sign In as Admin"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <form
                onSubmit={
                  facultyUsePassword || otpSent
                    ? handleFacultyVerifyLogin
                    : handleFacultyRequestOtp
                }
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="faculty-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Faculty IIT KGP Email
                  </label>
                  <input
                    id="faculty-email"
                    type="email"
                    required
                    value={facultyEmail}
                    onChange={(e) => setFacultyEmail(e.target.value)}
                    placeholder="name@metal.iitkgp.ac.in"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>

                {facultyUsePassword ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="faculty-password"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Password
                    </label>
                    <input
                      id="faculty-password"
                      type="password"
                      required
                      value={facultyPassword}
                      onChange={(e) => setFacultyPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                    />
                  </div>
                ) : (
                  otpSent && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="faculty-otp"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                      >
                        6-Digit Email Verification Code
                      </label>
                      <input
                        id="faculty-otp"
                        type="text"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full px-3.5 py-2.5 border border-slate-300 text-sm font-mono tracking-widest focus:outline-none focus:border-slate-900"
                      />
                    </div>
                  )
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting
                    ? "Processing..."
                    : facultyUsePassword || otpSent
                      ? "Sign In to Faculty Portal"
                      : "Send Login Code to @iitkgp Email"}
                </button>
              </form>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setFacultyUsePassword((v) => !v);
                    setAuthError(null);
                  }}
                  className="underline hover:text-slate-900 cursor-pointer"
                >
                  {facultyUsePassword
                    ? "Use Email OTP instead"
                    : "Sign in with Password instead"}
                </button>
                {otpSent && !facultyUsePassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode("");
                    }}
                    className="underline hover:text-slate-900 cursor-pointer"
                  >
                    Resend / Change Email
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-6 pb-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white border border-slate-200 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-700">
              {session?.role === "FACULTY"
                ? `FACULTY SELF-SERVICE · ${session.email ?? ""}`
                : "MME ADMINISTRATION"}
            </span>
            <h1 className="font-serif text-2xl text-slate-900 mt-0.5">
              {session?.role === "FACULTY"
                ? `Welcome, ${session.name ?? "Faculty Member"}`
                : "Website Management"}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Simple Workspace Switcher */}
            <nav
              aria-label="Management workspaces"
              className="inline-flex items-center border border-slate-300 bg-slate-50 p-0.5"
            >
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white"
              >
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                {session?.role === "FACULTY" ? "My Profile" : "Website"}
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <Users className="w-3.5 h-3.5" />
                Students
              </Link>
              <Link
                href="/admin/rooms"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Rooms
              </Link>
            </nav>

            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
              {showGuide ? "Hide Guide" : "Quick Guide"}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-100"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {showGuide && (
          <div className="mt-4 bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <strong className="block mb-1">1. Normal Mode vs Excel Sheet Mode</strong>
              Use <strong>Excel Sheet Mode</strong> to edit many rows quickly like a spreadsheet, or switch to <strong>Normal Mode</strong> and click <strong>Edit</strong> for photos, posters, and longer bios.
            </div>
            <div>
              <strong className="block mb-1">2. Student Privacy</strong>
              UG, PG, 5-Year, and Dual Degree students stay private inside the admin/faculty portal. Only approved <strong>Ph.D. Research Scholars</strong> marked Public show on the website.
            </div>
            <div>
              <strong className="block mb-1">3. Shareable Student Forms</strong>
              Go to <strong>Student Forms</strong> to generate a link so students can fill out their own details, upload photos, and submit for your approval.
            </div>
          </div>
        )}

        {/* Mobile Section Dropdown (Sections Only) */}
        <div className="lg:hidden pt-4 pb-2">
          <label
            htmlFor="mobile-section-select"
            className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Choose Section
          </label>
          <select
            id="mobile-section-select"
            value={visibleTabs.find((t) => t.id === activeTab)?.group ?? "Start"}
            onChange={(e) => {
              const firstInGroup = visibleTabs.find(
                (t) => t.group === e.target.value
              );
              if (firstInGroup) {
                setActiveTab(firstInGroup.id);
                setSearch("");
                setStatusMsg(null);
              }
            }}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm font-semibold text-slate-900"
          >
            {Array.from(new Set(visibleTabs.map((t) => t.group))).map(
              (groupName) => (
                <option key={groupName} value={groupName}>
                  {groupName}
                </option>
              )
            )}
          </select>
        </div>

        {/* Clean Sections-Only Sidebar + Main Tabbed Section Workspace */}
        <div className="pt-5 lg:grid lg:grid-cols-[216px_1fr] lg:gap-6 items-start">
          {/* Desktop Left Sidebar — ONLY Section Names */}
          <aside className="hidden lg:block bg-white border border-slate-200 p-2.5 space-y-1 sticky top-6">
            {Array.from(new Set(visibleTabs.map((t) => t.group))).map(
              (groupName) => {
                const sectionTabs = visibleTabs.filter(
                  (t) => t.group === groupName
                );
                const firstTab = sectionTabs[0];
                const Icon = firstTab.icon;
                const activeGroup =
                  visibleTabs.find((t) => t.id === activeTab)?.group ===
                  groupName;
                const displayName =
                  groupName === "Start"
                    ? "Overview"
                    : groupName.replace(/^\d+\.\s*/, "");
                return (
                  <button
                    key={groupName}
                    type="button"
                    onClick={() => {
                      if (!activeGroup) {
                        setActiveTab(firstTab.id);
                        setSearch("");
                        setStatusMsg(null);
                      }
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-left transition-colors cursor-pointer ${
                      activeGroup
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        activeGroup ? "text-amber-300" : "text-slate-500"
                      }`}
                    />
                    <span className="truncate">{displayName}</span>
                  </button>
                );
              }
            )}

            {session?.role === "ADMIN" && (
              <div className="pt-2 mt-2 border-t border-slate-200 space-y-1">
                <Link
                  href="/admin/students"
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition-colors"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Users className="w-4 h-4 shrink-0 text-amber-700" />
                    Students
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50 shrink-0" />
                </Link>
                <Link
                  href="/admin/rooms"
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition-colors"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <CalendarDays className="w-4 h-4 shrink-0 text-amber-700" />
                    Rooms
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50 shrink-0" />
                </Link>
              </div>
            )}
          </aside>

          {/* Main Workspace Area — Section Header + Horizontal Tabs Inside Section */}
          <div className="min-w-0 space-y-4">
            {(() => {
              const currentMeta = visibleTabs.find((t) => t.id === activeTab);
              if (!currentMeta) return null;
              const groupTabs = visibleTabs.filter(
                (t) => t.group === currentMeta.group
              );
              const sectionTitle =
                currentMeta.group === "Start"
                  ? "Overview"
                  : currentMeta.group.replace(/^\d+\.\s*/, "");
              return (
                <div className="bg-white border border-slate-200">
                  <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100">
                    <div>
                      <h2 className="font-serif text-xl text-slate-900">
                        {sectionTitle}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {currentMeta.description}
                      </p>
                    </div>
                  </div>

                  {groupTabs.length > 1 && (
                    <div className="px-3 flex flex-wrap items-center gap-1 bg-slate-50/70">
                      {groupTabs.map((t) => {
                        const TIcon = t.icon;
                        const active = t.id === activeTab;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(t.id);
                              setSearch("");
                              setStatusMsg(null);
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                              active
                                ? "border-amber-700 text-slate-900 bg-white"
                                : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60"
                            }`}
                          >
                            <TIcon
                              className={`w-3.5 h-3.5 ${
                                active ? "text-amber-700" : "text-slate-400"
                              }`}
                            />
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            <div>
              {activeTab === "overview" && session?.role === "ADMIN" ? (
                <AdminOverviewPanel
                  onNavigate={(tab) => {
                    setActiveTab(tab);
                    setSearch("");
                  }}
                  onNavigateCustom={(tab) => {
                    if (tab === "students") {
                      window.location.href = "/admin/students";
                      return;
                    }
                    if (tab === "forms") {
                      window.location.href = "/admin/students?tab=forms";
                      return;
                    }
                    if (tab === "rooms") {
                      window.location.href = "/admin/rooms";
                      return;
                    }
                    setActiveTab(tab);
                    setSearch("");
                  }}
                />
          ) : activeTab === "students" ? (
            <AdminStudentsPanel
              mode={session?.role === "FACULTY" ? "FACULTY" : "ADMIN"}
              facultyId={session?.facultyId}
            />
          ) : activeTab === "forms" ? (
            <AdminFormsPanel
              mode={session?.role === "FACULTY" ? "FACULTY" : "ADMIN"}
              onViewSubmissions={() => {
                window.location.href = "/admin/students?tab=submissions";
              }}
            />
          ) : activeTab === "accounts" && session?.role === "ADMIN" ? (
            <AdminAccountsPanel />
          ) : activeTab === "faculty-profile" ? (
            <FacultyProfilePanel />
          ) : activeTab === "rooms" ? (
            <AdminRoomsPanel
              mode={session?.role === "FACULTY" ? "FACULTY" : "ADMIN"}
              userName={session?.name}
              userEmail={session?.email}
            />
          ) : activeTab === "inquiries" ? (
            <AdminInquiriesPanel />
          ) : activeTab === "settings" ? (
            <AdminSettingsPanel />
          ) : activeTab === "cloudinary" ? (
            <AdminCloudinaryPanel />
          ) : (
            <>
              {/* Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${activeTab}...`}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 bg-white text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ViewModeToggle mode={viewMode} onChange={setViewMode} />
                  <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New
                  </button>
                </div>
              </div>

              {statusMsg && (
                <div
                  className={`mb-5 p-3.5 border text-xs font-medium ${
                    statusMsg.type === "ok"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              {viewMode === "excel" ? (
                loading ? (
                  <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
                    Loading spreadsheet...
                  </div>
                ) : (
                  <ExcelGridEditor
                    title={`${ADMIN_TABS.find((t) => t.id === activeTab)?.label ?? activeTab} Spreadsheet`}
                    subtitle="Edit cells directly like Excel. Click 'Details' on any row to upload photos or edit extended descriptions."
                    columns={getCmsExcelColumns(activeTab as CmsResource)}
                    rows={filteredItems}
                    getRowId={(r) => String(r.id)}
                    createEmptyRow={() =>
                      getDefaultForm(activeTab as CmsResource, items.length)
                    }
                    onSaveChanges={handleExcelSaveResource}
                    onOpenFullEditor={(r) => openEdit(r)}
                    onDeleteRow={(r) => void handleDelete(r)}
                  />
                )
              ) : (
              <div className="bg-white border border-slate-200 divide-y divide-slate-200">
                {loading ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    Loading {activeTab}...
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No records found.
                  </div>
                ) : (
                  filteredItems.map((item, idx) => {
                    const liveHref =
                      activeTab === "people" && item.slug
                        ? `/people/${String(item.slug)}`
                        : activeTab === "news" && item.slug
                          ? `/news/${String(item.slug)}`
                          : null;

                    return (
                      <div
                        key={String(item.id)}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {Boolean(item.image || item.coverImage || item.src) && (
                            <div className="w-12 h-12 border border-slate-200 bg-slate-100 shrink-0 overflow-hidden">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={String(
                                  item.image || item.coverImage || item.src
                                )}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-slate-900 truncate">
                                {String(item.name || item.title || item.code)}
                              </span>
                              {Boolean(item.code) && Boolean(item.title) && (
                                <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700">
                                  {String(item.code)}
                                </span>
                              )}
                              {Boolean(
                                item.role ||
                                  item.category ||
                                  item.type ||
                                  item.level ||
                                  item.impactArea ||
                                  item.agency
                              ) && (
                                <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800">
                                  {String(
                                    item.role ||
                                      item.category ||
                                      item.type ||
                                      item.level ||
                                      item.impactArea ||
                                      item.agency
                                  )}
                                </span>
                              )}
                              {item.isPublished === false && (
                                <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-slate-200 text-slate-700">
                                  Draft
                                </span>
                              )}
                              {item.featured === true && (
                                <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate">
                              {String(
                                item.designation ||
                                  item.location ||
                                  item.tagline ||
                                  item.date ||
                                  item.semester ||
                                  item.organization ||
                                  item.investigator ||
                                  item.authors ||
                                  item.caption ||
                                  ""
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {SORTABLE_TABS.has(activeTab) && !search.trim() && (
                            <>
                              <button
                                onClick={() => void handleMoveOrder(idx, -1)}
                                disabled={idx === 0}
                                title="Move up"
                                className="p-1.5 border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => void handleMoveOrder(idx, 1)}
                                disabled={idx === filteredItems.length - 1}
                                title="Move down"
                                className="p-1.5 border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {liveHref && (
                            <Link
                              href={liveHref}
                              target="_blank"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 bg-white text-xs text-slate-700 hover:bg-slate-100"
                              title="View live page"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}
                          <button
                            onClick={() => openEdit(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => void handleDelete(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              )}
            </>
          )}
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isCreating ? `New ${activeTab}` : `Edit ${activeTab}`}
          onClick={closeModal}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shrink-0">
              <h2 className="font-serif text-xl text-slate-900">
                {isCreating ? `New ${activeTab}` : `Edit ${activeTab}`}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex flex-col flex-1 min-h-0"
            >
              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-4"
              >
                {renderResourceFields(
                  activeTab as CmsResource,
                  formState,
                  setFormState,
                  isCreating
                )}
              </div>

              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function getDefaultForm(
  tab: CmsResource,
  nextOrder: number
): Record<string, unknown> {
  switch (tab) {
    case "people":
      return {
        name: "",
        slug: "",
        designation: "Assistant Professor",
        role: "faculty",
        email: "",
        phone: "",
        office: "",
        profileUrl: "",
        image: "/media/people-overview.jpg",
        posterImage: "",
        linkedinId: "",
        googleScholar: "",
        orcid: "",
        researchGate: "",
        github: "",
        twitter: "",
        website: "",
        isPublished: true,
        sortOrder: nextOrder,
        educationText: "",
        researchInterestsText: "",
        areasOfSpecializationText: "",
        coursesTaughtText: "",
        laboratoriesText: "",
        selectedPublications: [],
      };
    case "facilities":
      return {
        name: "",
        slug: "",
        category: "Characterization",
        facultyInCharge: "",
        location: "",
        description: "",
        image: "/media/facilities-advanced.jpg",
        bookingPolicy: "",
        sortOrder: nextOrder,
        keyEquipmentText: "",
      };
    case "research":
      return {
        number: "04",
        title: "",
        slug: "",
        tagline: "",
        description: "",
        image: "/media/microstructure-sem.jpg",
        sortOrder: nextOrder,
        topicsText: "",
        leadFacultyText: "",
        highlightedProjectsText: "",
      };
    case "projects":
      return {
        title: "",
        agency: "",
        amount: "",
        duration: "2024 - 2027",
        investigator: "",
        sortOrder: nextOrder,
      };
    case "publications":
      return {
        title: "",
        authors: "",
        journal: "",
        year: new Date().getFullYear(),
        citations: "",
        doi: "",
        sortOrder: nextOrder,
      };
    case "news":
      return {
        type: "NEWS",
        title: "",
        slug: "",
        date: "December 2026",
        speakerOrAuthor: "",
        location: "",
        coverImage: "",
        featured: false,
        isPublished: true,
        summary: "",
        contentText: "",
      };
    case "programs":
      return {
        code: "04",
        title: "",
        slug: "",
        level: "Postgraduate",
        duration: "2 Years",
        degree: "",
        description: "",
        eligibility: "",
        admissionPathway: "",
        sortOrder: nextOrder,
        curriculumHighlightsText: "",
      };
    case "courses":
      return {
        code: "",
        title: "",
        credits: "3-0-0 (3)",
        level: "UG",
        semester: "Semester V",
        description: "",
        sortOrder: nextOrder,
      };
    case "alumni":
      return {
        name: "",
        batch: "",
        currentRole: "",
        organization: "",
        impactArea: "Industry Leadership",
        quote: "",
        story: "",
        image: "/media/people-overview.jpg",
        sortOrder: nextOrder,
      };
    case "media":
      return {
        title: "",
        type: "video",
        category: "research",
        src: "/media/lab-tour.jpg",
        poster: "/media/lab-tour.jpg",
        youtubeId: "",
        caption: "",
        sortOrder: nextOrder,
      };
    default:
      return {};
  }
}

function prepareEditForm(item: Record<string, unknown>): Record<string, unknown> {
  const social =
    item.socialLinks && typeof item.socialLinks === "object"
      ? (item.socialLinks as Record<string, unknown>)
      : {};
  return {
    ...item,
    linkedinId: item.linkedinId ?? social.linkedin ?? "",
    googleScholar: social.googleScholar ?? "",
    orcid: social.orcid ?? "",
    researchGate: social.researchGate ?? "",
    github: social.github ?? "",
    twitter: social.twitter ?? "",
    website: social.website ?? "",
    educationText: arrayToLines(item.education),
    researchInterestsText: arrayToLines(item.researchInterests),
    areasOfSpecializationText: arrayToLines(item.areasOfSpecialization),
    coursesTaughtText: arrayToLines(item.coursesTaught),
    laboratoriesText: arrayToLines(item.laboratories),
    keyEquipmentText: arrayToLines(item.keyEquipment),
    topicsText: arrayToLines(item.topics),
    leadFacultyText: arrayToLines(item.leadFaculty),
    highlightedProjectsText: arrayToLines(item.highlightedProjects),
    contentText: arrayToLines(item.content),
    curriculumHighlightsText: arrayToLines(item.curriculumHighlights),
    selectedPublications: Array.isArray(item.selectedPublications)
      ? item.selectedPublications
      : [],
  };
}

function serializeForm(
  tab: CmsResource,
  form: Record<string, unknown>
): Record<string, unknown> {
  switch (tab) {
    case "people":
      return {
        ...form,
        socialLinks: {
          linkedin: form.linkedinId,
          googleScholar: form.googleScholar,
          orcid: form.orcid,
          researchGate: form.researchGate,
          github: form.github,
          twitter: form.twitter,
          website: form.website,
        },
        education: linesToArray(String(form.educationText ?? "")),
        researchInterests: linesToArray(String(form.researchInterestsText ?? "")),
        areasOfSpecialization: linesToArray(
          String(form.areasOfSpecializationText ?? "")
        ),
        coursesTaught: linesToArray(String(form.coursesTaughtText ?? "")),
        laboratories: linesToArray(String(form.laboratoriesText ?? "")),
      };
    case "facilities":
      return {
        ...form,
        keyEquipment: linesToArray(String(form.keyEquipmentText ?? "")),
      };
    case "research":
      return {
        ...form,
        topics: linesToArray(String(form.topicsText ?? "")),
        leadFaculty: linesToArray(String(form.leadFacultyText ?? "")),
        highlightedProjects: linesToArray(
          String(form.highlightedProjectsText ?? "")
        ),
      };
    case "news":
      return {
        ...form,
        content: linesToArray(String(form.contentText ?? "")),
      };
    case "programs":
      return {
        ...form,
        curriculumHighlights: linesToArray(
          String(form.curriculumHighlightsText ?? "")
        ),
      };
    default:
      return form;
  }
}

function TextField({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  placeholder,
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <textarea
        rows={rows}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: unknown;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <select
        value={String(value ?? options[0])}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-slate-300 text-sm bg-white focus:outline-none focus:border-slate-900"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function PublicationsEditor({
  publications,
  onChange,
}: {
  publications: Array<{
    title: string;
    journal: string;
    year: number;
    doi?: string;
  }>;
  onChange: (
    next: Array<{ title: string; journal: string; year: number; doi?: string }>
  ) => void;
}) {
  return (
    <div className="space-y-2 border border-slate-200 p-3 bg-slate-50/50">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Selected Publications ({publications.length})
        </span>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...publications,
              {
                title: "",
                journal: "",
                year: new Date().getFullYear(),
                doi: "",
              },
            ])
          }
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 cursor-pointer"
        >
          <Plus className="w-3 h-3" /> Add Publication
        </button>
      </div>

      {publications.map((pub, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 p-3 space-y-2 relative"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-slate-500">
              #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() =>
                onChange(publications.filter((_, i) => i !== idx))
              }
              className="text-xs text-red-600 hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>
          <input
            type="text"
            placeholder="Publication Title"
            value={pub.title}
            onChange={(e) => {
              const next = [...publications];
              next[idx] = { ...pub, title: e.target.value };
              onChange(next);
            }}
            className="w-full px-2.5 py-1.5 border border-slate-300 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Journal"
              value={pub.journal}
              onChange={(e) => {
                const next = [...publications];
                next[idx] = { ...pub, journal: e.target.value };
                onChange(next);
              }}
              className="px-2.5 py-1.5 border border-slate-300 text-xs"
            />
            <input
              type="number"
              placeholder="Year"
              value={pub.year}
              onChange={(e) => {
                const next = [...publications];
                next[idx] = {
                  ...pub,
                  year: Number(e.target.value) || new Date().getFullYear(),
                };
                onChange(next);
              }}
              className="px-2.5 py-1.5 border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="DOI (optional)"
              value={pub.doi ?? ""}
              onChange={(e) => {
                const next = [...publications];
                next[idx] = { ...pub, doi: e.target.value };
                onChange(next);
              }}
              className="px-2.5 py-1.5 border border-slate-300 text-xs"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function renderResourceFields(
  tab: CmsResource,
  form: Record<string, unknown>,
  setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>>,
  isCreating: boolean
) {
  const set = (key: string) => (val: unknown) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  switch (tab) {
    case "people":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Full Name"
              value={form.name}
              onChange={(val) => {
                setForm((prev) => ({
                  ...prev,
                  name: val,
                  ...(isCreating && !prev.slugTouched
                    ? { slug: slugifyClient(val) }
                    : {}),
                }));
              }}
              required
            />
            <TextField
              label="URL Slug"
              value={form.slug}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, slug: val, slugTouched: true }))
              }
              placeholder="auto-generated-from-name"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Designation"
              value={form.designation}
              onChange={set("designation")}
              required
            />
            <SelectField
              label="Role"
              value={form.role}
              options={["faculty", "scholar", "staff"]}
              onChange={set("role")}
            />
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField label="Phone" value={form.phone} onChange={set("phone")} />
            <TextField label="Office" value={form.office} onChange={set("office")} />
            <TextField
              label="External Profile URL"
              value={form.profileUrl}
              onChange={set("profileUrl")}
            />
          </div>
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished !== false}
                onChange={(e) => set("isPublished")(e.target.checked)}
              />
              Published on Public Directory
            </label>
          </div>
          <CloudinaryImageUpload
            label="Portrait Image"
            value={String(form.image ?? "")}
            onChange={set("image")}
            folder="people"
          />
          <CloudinaryImageUpload
            label="Profile Poster / Cover Banner Photo (Optional)"
            value={String(form.posterImage ?? "")}
            onChange={set("posterImage")}
            folder="posters"
          />
          <div className="p-3 border border-slate-200 bg-slate-50/50 space-y-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Social & Academic Handles
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                label="LinkedIn ID or URL"
                value={form.linkedinId}
                onChange={set("linkedinId")}
                placeholder="username or https://linkedin.com/in/..."
              />
              <TextField
                label="Google Scholar URL"
                value={form.googleScholar}
                onChange={set("googleScholar")}
              />
              <TextField
                label="ORCID ID / URL"
                value={form.orcid}
                onChange={set("orcid")}
              />
              <TextField
                label="ResearchGate URL"
                value={form.researchGate}
                onChange={set("researchGate")}
              />
              <TextField
                label="GitHub Handle / URL"
                value={form.github}
                onChange={set("github")}
              />
              <TextField
                label="X / Twitter Handle"
                value={form.twitter}
                onChange={set("twitter")}
              />
              <TextField
                label="Website URL"
                value={form.website}
                onChange={set("website")}
              />
            </div>
          </div>
          <TextAreaField
            label="Education (one per line)"
            value={form.educationText}
            onChange={set("educationText")}
          />
          <TextAreaField
            label="Research Interests (one per line)"
            value={form.researchInterestsText}
            onChange={set("researchInterestsText")}
          />
          <TextAreaField
            label="Specializations (one per line)"
            value={form.areasOfSpecializationText}
            onChange={set("areasOfSpecializationText")}
            rows={2}
          />
          <TextAreaField
            label="Courses Taught (one per line)"
            value={form.coursesTaughtText}
            onChange={set("coursesTaughtText")}
            rows={2}
          />
          <TextAreaField
            label="Laboratories (one per line)"
            value={form.laboratoriesText}
            onChange={set("laboratoriesText")}
            rows={2}
          />
          <PublicationsEditor
            publications={
              Array.isArray(form.selectedPublications)
                ? (form.selectedPublications as Array<{
                    title: string;
                    journal: string;
                    year: number;
                    doi?: string;
                  }>)
                : []
            }
            onChange={set("selectedPublications")}
          />
        </>
      );

    case "facilities":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Facility Name"
              value={form.name}
              onChange={set("name")}
              required
            />
            <TextField
              label="URL Slug"
              value={form.slug}
              onChange={set("slug")}
              placeholder="auto-generated"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Category"
              value={form.category}
              options={[
                "Characterization",
                "Mechanical Testing",
                "Processing & Synthesis",
                "Computation",
              ]}
              onChange={set("category")}
            />
            <TextField
              label="Faculty In-Charge"
              value={form.facultyInCharge}
              onChange={set("facultyInCharge")}
              required
            />
          </div>
          <TextField
            label="Location"
            value={form.location}
            onChange={set("location")}
            required
          />
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={set("description")}
          />
          <CloudinaryImageUpload
            label="Facility Image"
            value={String(form.image ?? "")}
            onChange={set("image")}
            folder="facilities"
          />
          <TextAreaField
            label="Key Equipment (one per line)"
            value={form.keyEquipmentText}
            onChange={set("keyEquipmentText")}
          />
          <TextField
            label="Booking Policy"
            value={form.bookingPolicy}
            onChange={set("bookingPolicy")}
          />
        </>
      );

    case "research":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <TextField
              label="Number"
              value={form.number}
              onChange={set("number")}
              required
            />
            <div className="sm:col-span-2">
              <TextField
                label="Title"
                value={form.title}
                onChange={set("title")}
                required
              />
            </div>
            <TextField
              label="URL Slug"
              value={form.slug}
              onChange={set("slug")}
              placeholder="auto-generated"
            />
          </div>
          <TextField
            label="Tagline"
            value={form.tagline}
            onChange={set("tagline")}
            required
          />
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={set("description")}
          />
          <CloudinaryImageUpload
            label="Pillar Image"
            value={String(form.image ?? "")}
            onChange={set("image")}
            folder="research"
          />
          <TextAreaField
            label="Topics (one per line)"
            value={form.topicsText}
            onChange={set("topicsText")}
          />
          <TextAreaField
            label="Lead Faculty (one per line)"
            value={form.leadFacultyText}
            onChange={set("leadFacultyText")}
            rows={2}
          />
          <TextAreaField
            label="Highlighted Projects (one per line)"
            value={form.highlightedProjectsText}
            onChange={set("highlightedProjectsText")}
            rows={2}
          />
        </>
      );

    case "projects":
      return (
        <>
          <TextField
            label="Project Title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Funding Agency"
              value={form.agency}
              onChange={set("agency")}
              required
            />
            <TextField
              label="Grant Amount"
              value={form.amount}
              onChange={set("amount")}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Duration"
              value={form.duration}
              onChange={set("duration")}
              required
            />
            <TextField
              label="Principal Investigator"
              value={form.investigator}
              onChange={set("investigator")}
              required
            />
          </div>
        </>
      );

    case "publications":
      return (
        <>
          <TextField
            label="Paper Title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Authors"
              value={form.authors}
              onChange={set("authors")}
              required
            />
            <TextField
              label="Journal"
              value={form.journal}
              onChange={set("journal")}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Year"
              type="number"
              value={form.year}
              onChange={(v) => set("year")(Number(v))}
              required
            />
            <TextField
              label="Citations (e.g. 48+)"
              value={form.citations}
              onChange={set("citations")}
            />
            <TextField
              label="DOI (optional)"
              value={form.doi}
              onChange={set("doi")}
            />
          </div>
        </>
      );

    case "news":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Type"
              value={form.type}
              options={["NEWS", "EVENT", "ACHIEVEMENT"]}
              onChange={set("type")}
            />
            <TextField
              label="Display Date"
              value={form.date}
              onChange={set("date")}
              required
            />
            <TextField
              label="URL Slug"
              value={form.slug}
              onChange={set("slug")}
              placeholder="auto-generated"
            />
          </div>
          <TextField
            label="Title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Speaker / Author"
              value={form.speakerOrAuthor}
              onChange={set("speakerOrAuthor")}
            />
            <TextField
              label="Location"
              value={form.location}
              onChange={set("location")}
            />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => set("featured")(e.target.checked)}
              />
              Featured Bulletin
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished !== false}
                onChange={(e) => set("isPublished")(e.target.checked)}
              />
              Published
            </label>
          </div>
          <CloudinaryImageUpload
            label="Cover Image (Optional)"
            value={String(form.coverImage ?? "")}
            onChange={set("coverImage")}
            folder="media"
          />
          <TextAreaField
            label="Summary"
            value={form.summary}
            onChange={set("summary")}
            rows={2}
          />
          <TextAreaField
            label="Article / Blog Body Paragraphs (one paragraph per line)"
            value={form.contentText}
            onChange={set("contentText")}
            rows={6}
          />
        </>
      );

    case "programs":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Code"
              value={form.code}
              onChange={set("code")}
              required
            />
            <TextField
              label="Title"
              value={form.title}
              onChange={set("title")}
              required
            />
            <SelectField
              label="Level"
              value={form.level}
              options={["Undergraduate", "Postgraduate", "Doctoral"]}
              onChange={set("level")}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Duration"
              value={form.duration}
              onChange={set("duration")}
              required
            />
            <TextField
              label="Degree"
              value={form.degree}
              onChange={set("degree")}
              required
            />
          </div>
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={set("description")}
          />
          <TextField
            label="Admission Pathway"
            value={form.admissionPathway}
            onChange={set("admissionPathway")}
            required
          />
          <TextField
            label="Eligibility"
            value={form.eligibility}
            onChange={set("eligibility")}
            required
          />
          <TextAreaField
            label="Curriculum Highlights (one per line)"
            value={form.curriculumHighlightsText}
            onChange={set("curriculumHighlightsText")}
          />
        </>
      );

    case "courses":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Course Code"
              value={form.code}
              onChange={set("code")}
              required
            />
            <TextField
              label="Credits"
              value={form.credits}
              onChange={set("credits")}
              required
            />
          </div>
          <TextField
            label="Title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Level"
              value={form.level}
              options={["UG", "PG"]}
              onChange={set("level")}
            />
            <TextField
              label="Semester"
              value={form.semester}
              onChange={set("semester")}
              required
            />
          </div>
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={set("description")}
          />
        </>
      );

    case "alumni":
      return (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Name"
              value={form.name}
              onChange={set("name")}
              required
            />
            <TextField
              label="Batch"
              value={form.batch}
              onChange={set("batch")}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Current Role"
              value={form.currentRole}
              onChange={set("currentRole")}
              required
            />
            <TextField
              label="Organization"
              value={form.organization}
              onChange={set("organization")}
              required
            />
          </div>
          <SelectField
            label="Impact Area"
            value={form.impactArea}
            options={[
              "Industry Leadership",
              "Academic Pioneering",
              "Research Breakthrough",
            ]}
            onChange={set("impactArea")}
          />
          <CloudinaryImageUpload
            label="Portrait Image"
            value={String(form.image ?? "")}
            onChange={set("image")}
            folder="alumni"
          />
          <TextAreaField
            label="Quote"
            value={form.quote}
            onChange={set("quote")}
            rows={2}
          />
          <TextAreaField
            label="Story"
            value={form.story}
            onChange={set("story")}
            rows={3}
          />
        </>
      );

    case "media":
      return (
        <>
          <TextField
            label="Title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Type"
              value={form.type}
              options={["video", "image"]}
              onChange={set("type")}
            />
            <SelectField
              label="Category"
              value={form.category}
              options={["tour", "research", "campus"]}
              onChange={set("category")}
            />
          </div>
          <CloudinaryImageUpload
            label="Media Source / Thumbnail"
            value={String(form.src ?? "")}
            onChange={set("src")}
            folder="media"
          />
          <CloudinaryImageUpload
            label="Poster Image (optional)"
            value={String(form.poster ?? "")}
            onChange={set("poster")}
            folder="media"
          />
          <TextField
            label="YouTube ID (if video)"
            value={form.youtubeId}
            onChange={set("youtubeId")}
          />
          <TextAreaField
            label="Caption"
            value={form.caption}
            onChange={set("caption")}
            rows={2}
          />
        </>
      );

    default:
      return null;
  }
}
