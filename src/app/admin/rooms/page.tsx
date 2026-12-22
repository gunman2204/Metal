"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Globe,
  Lock,
  LogOut,
  Users,
} from "lucide-react";
import { AdminRoomsPanel } from "@/components/admin/AdminRoomsPanel";
import { apiMutate } from "@/lib/api-client";
import type { AuthSession } from "@/types";

export default function AdminRoomsPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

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

  async function handleLogout() {
    await apiMutate("/api/admin/auth", "DELETE");
    setAuthenticated(false);
    setSession(null);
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
          <h1 className="font-serif text-2xl text-slate-900">Room Portal</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Sign in as Admin or Faculty to manage rooms and bookings.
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
        <header className="bg-white border border-slate-200 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-700 block">
              {isFaculty ? "FACULTY PORTAL" : "MME ADMINISTRATION"}
            </span>
            <h1 className="font-serif text-2xl text-slate-900 mt-0.5">
              Room Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav
              aria-label="Management portals"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <Users className="w-3.5 h-3.5" />
                Students
              </Link>
              <Link
                href="/admin/rooms"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white"
              >
                <CalendarDays className="w-3.5 h-3.5 text-amber-300" />
                Rooms
              </Link>
            </nav>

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

        <AdminRoomsPanel
          mode={isFaculty ? "FACULTY" : "ADMIN"}
          userName={session.name}
          userEmail={session.email}
        />
      </div>
    </div>
  );
}
