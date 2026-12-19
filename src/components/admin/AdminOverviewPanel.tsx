"use client";

import React, { useEffect, useState } from "react";
import { Database, Cloud, Inbox, RefreshCw, HardDrive, Mail } from "lucide-react";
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
  onNavigateCustom?: (tab: "students" | "forms" | "accounts") => void;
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
      <div className="p-12 text-center text-sm text-slate-500 bg-white border border-slate-200">
        Loading department CMS overview...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-sm text-red-600 bg-white border border-slate-200">
        Failed to load overview metrics.
      </div>
    );
  }

  const cards: Array<{ label: string; value: number; tab: CmsResource }> = [
    { label: "People & Staff", value: data.counts.people, tab: "people" },
    { label: "Facilities", value: data.counts.facilities, tab: "facilities" },
    { label: "Research Pillars", value: data.counts.research, tab: "research" },
    { label: "Sponsored Projects", value: data.counts.projects, tab: "projects" },
    { label: "Publications", value: data.counts.publications, tab: "publications" },
    { label: "News & Blogs", value: data.counts.news, tab: "news" },
    { label: "Programs", value: data.counts.programs, tab: "programs" },
    { label: "Courses", value: data.counts.courses, tab: "courses" },
    { label: "Alumni Stories", value: data.counts.alumni, tab: "alumni" },
    { label: "Media Items", value: data.counts.media, tab: "media" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800">
            <Database className="w-3.5 h-3.5" />
            Database Connected
          </span>
          <span
            className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 border ${
              data.services.cloudinary
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            {data.services.cloudinary
              ? "Cloud Photo Backup Ready"
              : "Local Photo Storage Only"}
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 border bg-slate-50 border-slate-200 text-slate-800">
            <HardDrive className="w-3.5 h-3.5" />
            Uploads: {(data.services.storageDriver ?? "local").toUpperCase()}
          </span>
          <span
            className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 border ${
              data.services.smtp
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            {data.services.smtp ? "Faculty Email OTP Active" : "Email OTP (Dev Mode)"}
          </span>
          <button
            onClick={() => onNavigate("inquiries")}
            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            <Inbox className="w-3.5 h-3.5" />
            {data.counts.inquiriesNew} New Inquiries ({data.counts.inquiriesTotal} total)
          </button>
        </div>

        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {onNavigateCustom && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigateCustom("students")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Students Database
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.studentsTotal ?? 0}
            </span>
          </button>
          <button
            onClick={() => onNavigateCustom("students")}
            className="bg-amber-50 border border-amber-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 block">
              Pending Reviews
            </span>
            <span className="font-serif text-3xl text-amber-900 mt-1 block">
              {data.counts.studentsPending ?? 0}
            </span>
          </button>
          <button
            onClick={() => onNavigateCustom("students")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Public Ph.D. Scholars
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.scholarsPublished ?? 0}
            </span>
          </button>
          <button
            onClick={() => onNavigateCustom("forms")}
            className="bg-white border border-slate-200 p-4 text-left hover:border-amber-700 cursor-pointer"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Active Intake Forms
            </span>
            <span className="font-serif text-3xl text-slate-900 mt-1 block">
              {data.counts.intakeForms ?? 0}
            </span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((card) => (
          <button
            key={card.tab}
            onClick={() => onNavigate(card.tab)}
            className="p-4 bg-white border border-slate-200 hover:border-amber-600 text-left transition-colors cursor-pointer"
          >
            <p className="text-2xl font-serif text-slate-900">{card.value}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">
              {card.label}
            </p>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-serif text-lg text-slate-900">
            Recent Contact Form Inquiries
          </h2>
          <button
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
