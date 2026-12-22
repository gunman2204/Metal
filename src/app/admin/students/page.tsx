"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  ExternalLink,
  Globe,
  Inbox,
  Lock,
  LogOut,
  Users,
} from "lucide-react";
import { AdminStudentsPanel } from "@/components/admin/AdminStudentsPanel";
import { AdminFormsPanel } from "@/components/admin/AdminFormsPanel";
import { apiMutate } from "@/lib/api-client";
import type { AuthSession } from "@/types";

type StudentWorkspaceTab = "students" | "submissions" | "forms";

function parseTab(raw: string | null): StudentWorkspaceTab {
  if (raw === "forms") return "forms";
  if (raw === "submissions") return "submissions";
  return "students";
}

export default function AdminStudentsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-20">
          <span className="font-mono text-xs uppercase tracking-widest text-slate-500">
            Loading student workspace...
          </span>
        </div>
      }
    >
      <AdminStudentsPageInner />
    </Suspense>
  );
}

function AdminStudentsPageInner() {
  const searchParams = useSearchParams();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

  const [tab, setTab] = useState<StudentWorkspaceTab>(() =>
    parseTab(searchParams.get("tab"))
  );
  const [selectedFormFilter, setSelectedFormFilter] = useState<{
    id?: string;
    title?: string;
  }>({});

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth");
      const data = (await res.json()) as {
        authenticated: boolean;
        session?: AuthSession | null;
      };
      setAuthenticated(Boolean(data.authenticated));
      setSession(data.session ?? null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(parseTab(t));
  }, [searchParams]);

  async function handleLogout() {
    await apiMutate("/api/admin/auth", "DELETE");
    setAuthenticated(false);
    setSession(null);
  }

  function handleViewSubmissions(formId?: string, formTitle?: string) {
    setSelectedFormFilter({ id: formId, title: formTitle });
    setTab("submissions");
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-20">
        <span className="font-mono text-xs uppercase tracking-widest text-slate-500">
          Checking session...
        </span>
      </div>
    );
  }

  if (!authenticated || !session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 pt-20 pb-12">
        <div className="w-full max-w-md bg-white border border-slate-300 p-8 shadow-sm text-center space-y-4">
          <div className="w-11 h-11 bg-slate-900 text-amber-300 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl text-slate-900">
            Student Management Portal
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Sign in with your Admin password or Faculty account to manage
            students, review intake form submissions, and generate collection
            links.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center w-full py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const isFaculty = session.role === "FACULTY";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-6 pb-12">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Full-Width Header + Workspace Switcher */}
        <header className="bg-white border border-slate-200 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-700 block">
              {isFaculty
                ? `FACULTY WORKSPACE · ${session.email ?? ""}`
                : "MME ADMINISTRATION"}
            </span>
            <h1 className="font-serif text-2xl text-slate-900 mt-0.5">
              {isFaculty
                ? "My Scholars & Students"
                : "Student Management"}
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <Globe className="w-3.5 h-3.5" />
                {isFaculty ? "My Profile" : "Website"}
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white"
              >
                <Users className="w-3.5 h-3.5 text-amber-300" />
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

            <Link
              href="/people"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Public People
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Simple 3-Tab Sub-Navigation */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
          {[
            {
              id: "students" as const,
              label: isFaculty ? "My Students & Scholars" : "All Students & Scholars",
              icon: Users,
            },
            {
              id: "submissions" as const,
              label: "Form Submissions",
              icon: Inbox,
            },
            {
              id: "forms" as const,
              label: "Intake Forms",
              icon: ClipboardList,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === "students") {
                    setSelectedFormFilter({});
                  }
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-amber-700 text-slate-900 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-white/60"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active ? "text-amber-700" : "text-slate-400"
                  }`}
                />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Full-Width Workspace Content */}
        {tab === "students" && (
          <AdminStudentsPanel
            key="students-all"
            mode={isFaculty ? "FACULTY" : "ADMIN"}
            facultyId={session.facultyId}
          />
        )}

        {tab === "submissions" && (
          <AdminStudentsPanel
            key={`submissions-${selectedFormFilter.id || "all"}`}
            mode={isFaculty ? "FACULTY" : "ADMIN"}
            facultyId={session.facultyId}
            onlySubmissions={!selectedFormFilter.id}
            submittedFormId={selectedFormFilter.id}
            submittedFormTitle={selectedFormFilter.title}
            onClearFormFilter={() => {
              setSelectedFormFilter({});
              setTab("students");
            }}
          />
        )}

        {tab === "forms" && (
          <AdminFormsPanel
            mode={isFaculty ? "FACULTY" : "ADMIN"}
            onViewSubmissions={handleViewSubmissions}
          />
        )}
      </div>
    </div>
  );
}
