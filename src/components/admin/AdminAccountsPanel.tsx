"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Plus, Trash2, KeyRound } from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import type { FacultyAccountItem } from "@/types";

interface FacultyOption {
  id: string;
  name: string;
  email: string;
}

export function AdminAccountsPanel() {
  const [accounts, setAccounts] = useState<FacultyAccountItem[]>([]);
  const [facultyMembers, setFacultyMembers] = useState<FacultyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [facultyMemberId, setFacultyMemberId] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/accounts");
      const data = (await res.json()) as {
        ok: boolean;
        items?: FacultyAccountItem[];
        facultyMembers?: FacultyOption[];
      };
      if (res.ok && data.ok) {
        setAccounts(data.items ?? []);
        setFacultyMembers(data.facultyMembers ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  async function syncFromFaculty() {
    setMsg(null);
    setErr(null);
    const res = await apiMutate("/api/admin/accounts", "POST", {
      action: "sync_from_faculty",
    });
    const data = (await res.json()) as { ok: boolean; synced?: number };
    if (res.ok && data.ok) {
      setMsg(
        `Synchronized ${data.synced ?? 0} @iitkgp.ac.in faculty accounts.`
      );
      await loadAccounts();
    }
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await apiMutate("/api/admin/accounts", "POST", {
        email,
        facultyMemberId: facultyMemberId || undefined,
        password: password || undefined,
        role: "FACULTY",
        isActive: true,
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErr(data.error || "Failed to save account.");
        return;
      }
      setEmail("");
      setPassword("");
      setFacultyMemberId("");
      setMsg("Faculty account saved.");
      await loadAccounts();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(acc: FacultyAccountItem) {
    await apiMutate("/api/admin/accounts", "POST", {
      action: "toggle_active",
      id: acc.id,
      isActive: !acc.isActive,
    });
    await loadAccounts();
  }

  async function deleteAccount(acc: FacultyAccountItem) {
    if (!window.confirm(`Remove portal access for ${acc.email}?`)) return;
    await apiMutate("/api/admin/accounts", "DELETE", { id: acc.id });
    await loadAccounts();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl text-slate-900">
            Faculty Portal Accounts (@iitkgp.ac.in)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Faculty log in using their `@iitkgp.ac.in` or `@metal.iitkgp.ac.in`
            email via SMTP OTP (or optional fallback password).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void syncFromFaculty()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync All Faculty Emails
        </button>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
          {err}
        </div>
      )}

      <form
        onSubmit={handleSaveAccount}
        className="bg-white border border-slate-200 p-5 space-y-4"
      >
        <h3 className="font-serif text-base text-slate-900">
          Provision or Set Password for a Faculty Account
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              IIT KGP Email *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prof@metal.iitkgp.ac.in"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Linked Faculty Profile
            </label>
            <select
              value={facultyMemberId}
              onChange={(e) => {
                const id = e.target.value;
                setFacultyMemberId(id);
                const found = facultyMembers.find((f) => f.id === id);
                if (found && !email) setEmail(found.email);
              }}
              className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
            >
              <option value="">-- Select Faculty --</option>
              {facultyMembers.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Optional Fallback Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank for OTP-only"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Faculty Account"}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Linked Faculty</th>
                  <th className="py-3 px-4">Auth Mode</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-900">
                      {acc.email}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {acc.facultyName || "Unlinked"}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <KeyRound className="w-3 h-3" />
                        SMTP OTP{acc.hasPassword ? " + Password" : ""}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <button
                        type="button"
                        onClick={() => void toggleActive(acc)}
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase border cursor-pointer ${
                          acc.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {acc.isActive ? "ACTIVE" : "DISABLED"}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void deleteAccount(acc)}
                        className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
