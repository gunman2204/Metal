"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import { AdminOverviewPanel } from "@/components/admin/AdminOverviewPanel";
import { AdminInquiriesPanel } from "@/components/admin/AdminInquiriesPanel";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";
import { AdminCloudinaryPanel } from "@/components/admin/AdminCloudinaryPanel";
import { useModalLock } from "@/lib/useModalLock";
import type { CmsResource } from "@/lib/admin-crud";

type AdminTabId = "overview" | "cloudinary" | CmsResource;

interface TabDef {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabDef[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
  { id: "people", label: "People", icon: Users },
  { id: "facilities", label: "Facilities", icon: FlaskConical },
  { id: "research", label: "Research", icon: Atom },
  { id: "projects", label: "Projects", icon: Briefcase },
  { id: "publications", label: "Publications", icon: FileText },
  { id: "news", label: "Blogs & News", icon: Newspaper },
  { id: "programs", label: "Programs", icon: GraduationCap },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "alumni", label: "Alumni", icon: Award },
  { id: "media", label: "Media", icon: Film },
  { id: "cloudinary", label: "Cloudinary", icon: Cloud },
  { id: "settings", label: "Site Settings", icon: Settings },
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
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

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
  const modalRef = useRef<HTMLDivElement>(null);

  const isCustomPanel =
    activeTab === "overview" ||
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
      const data = (await res.json()) as { authenticated: boolean };
      setAuthenticated(Boolean(data.authenticated));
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
      activeTab !== "overview" &&
      activeTab !== "inquiries" &&
      activeTab !== "settings" &&
      activeTab !== "cloudinary"
    ) {
      void loadResource(activeTab);
    }
  }, [authenticated, activeTab, loadResource]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (res.ok && data.ok) {
      setAuthenticated(true);
      setPassword("");
    } else {
      setAuthError(data.error || "Invalid password");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setItems([]);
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
      const method = isCreating ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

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

    const res = await fetch(`/api/admin/${resource}/${String(item.id)}`, {
      method: "DELETE",
    });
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
      fetch(`/api/admin/${resource}/${String(current.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...current, sortOrder: nextCurrentOrder }),
      }),
      fetch(`/api/admin/${resource}/${String(swap.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...swap, sortOrder: nextSwapOrder }),
      }),
    ]);

    await loadResource(resource);
  }

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return JSON.stringify(item).toLowerCase().includes(q);
  });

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
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white border border-slate-200 p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 text-white">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-slate-900">
                MME CMS Admin
              </h1>
              <p className="text-xs text-slate-500">
                Client-side management console
              </p>
            </div>
          </div>

          {authError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5">
              {authError}
            </p>
          )}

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
            className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 cursor-pointer"
          >
            Sign In to CMS
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
              NEON POSTGRES + PRISMA + CLOUDINARY
            </span>
            <h1 className="font-serif text-3xl text-slate-900 mt-1">
              Department CMS Console
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-100"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 py-5 border-b border-slate-200">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setStatusMsg(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Custom Panels vs Standard CRUD List */}
        <div className="pt-6">
          {activeTab === "overview" ? (
            <AdminOverviewPanel
              onNavigate={(tab) => {
                setActiveTab(tab);
                setSearch("");
              }}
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5">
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

                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-800 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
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

                        <div className="flex items-center gap-2 shrink-0">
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
            </>
          )}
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
  return {
    ...item,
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
