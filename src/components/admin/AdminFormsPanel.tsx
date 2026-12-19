"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Copy, ExternalLink, Trash2, Check } from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import type { StudentIntakeFormItem, StudentProgramType } from "@/types";

const PROGRAM_OPTIONS: Array<{ value: StudentProgramType; label: string }> = [
  { value: "PHD_SCHOLAR", label: "Ph.D. Research Scholar" },
  { value: "UG", label: "UG (B.Tech)" },
  { value: "PG", label: "PG (M.Tech)" },
  { value: "FIVE_YEAR", label: "5-Year Integrated" },
  { value: "DUAL_DEGREE", label: "Dual Degree" },
];

export function AdminFormsPanel({ mode }: { mode: "ADMIN" | "FACULTY" }) {
  const [forms, setForms] = useState<StudentIntakeFormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [defaultBatchYear, setDefaultBatchYear] = useState(
    String(new Date().getFullYear())
  );
  const [allowedPrograms, setAllowedPrograms] = useState<StudentProgramType[]>([
    "PHD_SCHOLAR",
  ]);
  const [requireKgpEmail, setRequireKgpEmail] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);

  const loadForms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portal/forms");
      const data = (await res.json()) as {
        ok: boolean;
        items?: StudentIntakeFormItem[];
      };
      if (res.ok && data.ok) {
        setForms(data.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadForms();
  }, [loadForms]);

  function toggleProgram(p: StudentProgramType) {
    setAllowedPrograms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || allowedPrograms.length === 0) {
      setError("Title and at least one program category are required.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await apiMutate("/api/portal/forms", "POST", {
        title: title.trim(),
        description: description.trim() || undefined,
        defaultBatchYear: defaultBatchYear.trim() || undefined,
        allowedPrograms,
        requireKgpEmail,
        autoApprove,
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Failed to create intake form.");
        return;
      }
      setTitle("");
      setDescription("");
      await loadForms();
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(item: StudentIntakeFormItem) {
    const res = await apiMutate(`/api/portal/forms/${item.id}`, "PATCH", {
      isActive: !item.isActive,
    });
    if (res.ok) await loadForms();
  }

  async function deleteForm(item: StudentIntakeFormItem) {
    if (!window.confirm(`Delete intake form "${item.title}"?`)) return;
    const res = await apiMutate(`/api/portal/forms/${item.id}`, "DELETE");
    if (res.ok) await loadForms();
  }

  function copyLink(item: StudentIntakeFormItem) {
    const url = `${window.location.origin}/forms/${item.token}`;
    void navigator.clipboard.writeText(url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <div>
          <h2 className="font-serif text-xl text-slate-900">
            Issue Student Detail Intake Form
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === "FACULTY"
              ? "Students who submit via your form link are automatically linked under your supervision for review."
              : "Generate shareable batch or group links so students can enter their academic details, local/LinkedIn photos, and social handles."}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Form Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ph.D. Scholars Profile Collection 2026"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Default Batch Year
            </label>
            <input
              value={defaultBatchYear}
              onChange={(e) => setDefaultBatchYear(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
            Instructions / Description
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Instructions shown to students at top of form..."
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>

        <div>
          <span className="block text-xs font-bold uppercase text-slate-700 mb-2">
            Allowed Program Categories
          </span>
          <div className="flex flex-wrap gap-3">
            {PROGRAM_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="inline-flex items-center gap-1.5 text-xs text-slate-700 border border-slate-200 px-3 py-1.5 bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={allowedPrograms.includes(opt.value)}
                  onChange={() => toggleProgram(opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={requireKgpEmail}
              onChange={(e) => setRequireKgpEmail(e.target.checked)}
            />
            Require IIT KGP email (`@kgpian.iitkgp.ac.in` / `@iitkgp.ac.in`)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoApprove}
              onChange={(e) => setAutoApprove(e.target.checked)}
            />
            Auto-approve submissions immediately
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {creating ? "Generating Link..." : "Issue Form Link"}
          </button>
        </div>
      </form>

      {/* Active & Past Forms */}
      <div className="bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 font-serif text-base text-slate-900">
          Issued Intake Forms ({forms.length})
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading forms...
          </div>
        ) : forms.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No intake forms issued yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {forms.map((f) => (
              <div
                key={f.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">
                      {f.title}
                    </span>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 border ${
                        f.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}
                    >
                      {f.isActive ? "ACTIVE" : "PAUSED"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    /forms/{f.token} · {f.submissionCount} submissions ·{" "}
                    {f.allowedPrograms.join(", ")}
                    {f.issuedByFacultyName
                      ? ` · Advisor: ${f.issuedByFacultyName}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyLink(f)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === f.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === f.id ? "Copied" : "Copy Link"}
                  </button>
                  <a
                    href={`/forms/${f.token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => void toggleActive(f)}
                    className="px-2.5 py-1.5 border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {f.isActive ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteForm(f)}
                    className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                    title="Delete form"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
