"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Cloud,
  Database,
  HardDrive,
  Inbox,
  Mail,
  Newspaper,
  RefreshCw,
  Settings,
  UserCheck,
} from "lucide-react";
import type { CmsResource } from "@/lib/admin-crud";

interface OverviewData {
  counts: {
    people: number;
    facilities: number;
    research: number;
    news: number;
    programs: number;
    courses: number;
    alumni: number;
    media: number;
    projects: number;
    publications: number;
    inquiriesTotal: number;
    inquiriesNew: number;
    studentsTotal?: number;
    studentsPending?: number;
    scholarsPublished?: number;
    intakeForms?: number;
    roomsCount?: number;
    roomBookingsPending?: number;
  };
  recentInquiries: Array<{
    id: string;
    name: string;
    subject: string;
    category: string;
    status: string;
    createdAt: string;
  }>;
  services: {
    database: boolean;
    cloudinary: boolean;
    storageDriver?: "local" | "cloudinary" | "hybrid";
    smtp?: boolean;
  };
}

export function AdminOverviewPanel({
  onNavigate,
  onNavigateCustom,
}: {
  onNavigate: (tab: CmsResource) => void;
  onNavigateCustom?: (
    tab: "students" | "forms" | "accounts" | "rooms" | "settings"
  ) => void;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const json = (await res.json()) as { ok: boolean } & OverviewData;
      if (res.ok && json.ok) {
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 bg-white border border-slate-200 p-4 animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-sm text-red-600 bg-white border border-slate-200">
        Failed to load dashboard summary.
      </div>
    );
  }

  const quickActions = [
    {
      title: "Manage Students & Scholars",
      desc: "Filter by UG, PG, 5-Year, Dual Degree, or Ph.D. batch year and approve profiles.",
      icon: UserCheck,
      badge: `${data.counts.studentsTotal ?? 0} Records`,
      action: () => onNavigateCustom?.("students"),
    },
    {
      title: "Room Allotment & Calendar",
      desc: "Add seminar halls or classrooms and approve faculty room booking requests.",
      icon: CalendarDays,
      badge:
        (data.counts.roomBookingsPending ?? 0) > 0
          ? `${data.counts.roomBookingsPending} Pending`
          : `${data.counts.roomsCount ?? 0} Rooms`,
      action: () => onNavigateCustom?.("rooms"),
    },
    {
      title: "Post News or Symposium Notice",
      desc: "Publish department news bulletins, seminars, and award announcements.",
      icon: Newspaper,
      badge: `${data.counts.news} Bulletins`,
      action: () => onNavigate("news"),
    },
    {
      title: "Edit Homepage Slides & Notice Sticker",
      desc: "Update hero carousel photos and the live admissions/news ribbon on homepage.",
      icon: Settings,
      badge: "Live Homepage",
      action: () => onNavigateCustom?.("settings"),
    },
  ];

  const cards: Array<{ label: string; value: number; tab: CmsResource }> = [
    { label: "Faculty & Staff", value: data.counts.people, tab: "people" },
    { label: "Labs & Facilities", value: data.counts.facilities, tab: "facilities" },
    { label: "Research Areas", value: data.counts.research, tab: "research" },
    { label: "Sponsored Projects", value: data.counts.projects, tab: "projects" },
    { label: "Publications", value: data.counts.publications, tab: "publications" },
    { label: "News & Events", value: data.counts.news, tab: "news" },
    { label: "Degree Programs", value: data.counts.programs, tab: "programs" },
    { label: "Courses", value: data.counts.courses, tab: "courses" },
    { label: "Notable Alumni", value: data.counts.alumni, tab: "alumni" },
    { label: "Gallery & Videos", value: data.counts.media, tab: "media" },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Common Tasks for Staff */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.title}
                type="button"
                onClick={qa.action}
                className="bg-white border border-slate-200 hover:border-amber-700 p-4 text-left transition-all flex items-start justify-between gap-4 group cursor-pointer"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-amber-800" />
                  </div>
                  <div>
                    <p className="font-serif text-lg text-slate-900 group-hover:text-amber-800">
                      {qa.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {qa.desc}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200">
                    {qa.badge}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pending Review Alerts & Counters */}
      {onNavigateCustom && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigateCustom("students")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Total Students
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.studentsTotal ?? 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateCustom("students")}
            className="bg-amber-50 border border-amber-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 block">
              Pending Approvals
            </span>
            <span className="font-serif text-3xl text-amber-900 mt-1 block">
              {data.counts.studentsPending ?? 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateCustom("rooms")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Active Rooms
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.roomsCount ?? 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateCustom("forms")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block flex items-center gap-1">
              <ClipboardList className="w-3 h-3" /> Active Forms
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.intakeForms ?? 0}
            </span>
          </button>
        </div>
      )}

      {/* Website Content Counts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Website Content Sections
          </h2>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Counts
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {cards.map((card) => (
            <button
              key={card.tab}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="p-3.5 bg-white border border-slate-200 hover:border-amber-600 text-left transition-colors cursor-pointer"
            >
              <p className="text-2xl font-serif text-slate-900">{card.value}</p>
              <p className="text-[11px] font-semibold text-slate-600 mt-1">
                {card.label}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* System Status Strip */}
      <div className="bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800">
            <Database className="w-3.5 h-3.5" /> Database Online
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-700">
            <HardDrive className="w-3.5 h-3.5" /> Photos:{" "}
            {(data.services.storageDriver ?? "local").toUpperCase()}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 border ${
              data.services.cloudinary
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-slate-50 border-slate-200 text-slate-600"
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            {data.services.cloudinary ? "Cloud Ready" : "Local Storage"}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 border ${
              data.services.smtp
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            {data.services.smtp ? "Faculty OTP Active" : "Email OTP (Dev Mode)"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Scholars Public:{" "}
            {data.counts.scholarsPublished ?? 0}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("inquiries")}
          className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
        >
          <Inbox className="w-3.5 h-3.5" />
          {data.counts.inquiriesNew} Unread Messages ({data.counts.inquiriesTotal})
        </button>
      </div>

      {/* Recent Contact Messages */}
      <div className="bg-white border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-serif text-lg text-slate-900">
            Recent Contact Messages
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("inquiries")}
            className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
          >
            Open Inbox →
          </button>
        </div>
        {data.recentInquiries.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No form submissions recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {data.recentInquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {inq.subject}
                  </p>
                  <p className="text-xs text-slate-500">
                    {inq.name} · {inq.category} ·{" "}
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 w-fit">
                  {inq.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
