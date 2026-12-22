"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  Eye,
  EyeOff,
  Download,
  Upload,
  Loader2,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import { ExcelGridEditor } from "@/components/admin/ExcelGridEditor";
import { getStudentExcelColumns } from "@/components/admin/excel-columns";
import {
  ViewModeToggle,
  type EditorViewMode,
} from "@/components/admin/ViewModeToggle";
import { useModalLock } from "@/lib/useModalLock";
import type {
  ApprovalStatusType,
  StudentItem,
  StudentProgramType,
  StudentStatusType,
} from "@/types";

interface FacultyOption {
  id: string;
  name: string;
  slug: string;
  email: string;
}

const PROGRAM_LABELS: Record<StudentProgramType, string> = {
  UG: "UG (B.Tech)",
  PG: "PG (M.Tech / M.Sc)",
  FIVE_YEAR: "5-Year Integrated",
  DUAL_DEGREE: "Dual Degree",
  PHD_SCHOLAR: "Ph.D. Scholar",
};

const PROGRAM_LIST: StudentProgramType[] = [
  "PHD_SCHOLAR",
  "UG",
  "PG",
  "FIVE_YEAR",
  "DUAL_DEGREE",
];

function emptyStudentForm(forcedSupervisorId?: string) {
  return {
    rollNumber: "",
    name: "",
    email: "",
    personalEmail: "",
    phone: "",
    programType: "PHD_SCHOLAR" as StudentProgramType,
    batchYear: String(new Date().getFullYear()),
    joiningDate: "",
    expectedGraduationYear: "",
    academicStatus: "ACTIVE" as StudentStatusType,
    hallOfResidence: "",
    fellowshipType: "",
    cgpa: "",
    researchTopic: "",
    thesisTitle: "",
    bio: "",
    skillsText: "",
    image: "/media/people-overview.jpg",
    posterImage: "",
    linkedinId: "",
    googleScholar: "",
    orcid: "",
    researchGate: "",
    github: "",
    twitter: "",
    website: "",
    supervisorId: forcedSupervisorId || "",
    coSupervisorId: "",
    isPublished: true,
    approvalStatus: "APPROVED" as ApprovalStatusType,
    sortOrder: 0,
  };
}

export function AdminStudentsPanel({
  mode,
  facultyId,
  defaultApprovalFilter = "ALL",
  submittedFormId,
  submittedFormTitle,
  onlySubmissions = false,
  onClearFormFilter,
}: {
  mode: "ADMIN" | "FACULTY";
  facultyId?: string;
  defaultApprovalFilter?: string;
  submittedFormId?: string;
  submittedFormTitle?: string;
  onlySubmissions?: boolean;
  onClearFormFilter?: () => void;
}) {
  const [items, setItems] = useState<StudentItem[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [programFilter, setProgramFilter] = useState<string>("ALL");
  const [approvalFilter, setApprovalFilter] = useState<string>(
    defaultApprovalFilter
  );
  const currentYearStr = String(new Date().getFullYear());
  const [batchFilter, setBatchFilter] = useState<string>(
    submittedFormId || onlySubmissions ? "ALL" : currentYearStr
  );
  const [advisorFilter, setAdvisorFilter] = useState<string>("ALL");
  const [groupByYear, setGroupByYear] = useState(true);
  const [viewMode, setViewMode] = useState<EditorViewMode>("normal");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [facets, setFacets] = useState<{
    totalAll: number;
    pendingCount: number;
    byProgram: Record<StudentProgramType, number>;
    years: Array<{ year: string; count: number }>;
  }>({
    totalAll: 0,
    pendingCount: 0,
    byProgram: {
      UG: 0,
      PG: 0,
      FIVE_YEAR: 0,
      DUAL_DEGREE: 0,
      PHD_SCHOLAR: 0,
    },
    years: [],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyStudentForm(facultyId));
  const [saving, setSaving] = useState(false);
  const [fetchingLinkedin, setFetchingLinkedin] = useState(false);
  const [linkedinHint, setLinkedinHint] = useState<string | null>(null);

  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvDefaultProgram, setCsvDefaultProgram] =
    useState<StudentProgramType>("UG");
  const [csvDefaultBatch, setCsvDefaultBatch] = useState(
    String(new Date().getFullYear())
  );
  const [importingCsv, setImportingCsv] = useState(false);

  const closeEditor = useCallback(() => {
    setModalOpen(false);
    setEditingId(null);
    setLinkedinHint(null);
  }, []);

  useModalLock(modalOpen, closeEditor);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [search]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (programFilter !== "ALL") qs.set("programType", programFilter);
      if (approvalFilter !== "ALL") qs.set("approvalStatus", approvalFilter);
      if (batchFilter !== "ALL") qs.set("batchYear", batchFilter);
      if (advisorFilter !== "ALL") qs.set("supervisorId", advisorFilter);
      if (submittedFormId) qs.set("submittedFormId", submittedFormId);
      if (onlySubmissions && !submittedFormId) qs.set("onlySubmissions", "true");
      if (debouncedSearch) qs.set("search", debouncedSearch);

      const res = await fetch(`/api/portal/students?${qs.toString()}`);
      const data = (await res.json()) as {
        ok: boolean;
        items?: StudentItem[];
        pagination?: {
          page: number;
          pageSize: number;
          totalCount: number;
          totalPages: number;
        };
        facets?: {
          totalAll: number;
          pendingCount: number;
          byProgram: Record<StudentProgramType, number>;
          years: Array<{ year: string; count: number }>;
        };
        facultyList?: FacultyOption[];
        error?: string;
      };
      if (res.ok && data.ok) {
        setItems(data.items ?? []);
        if (data.pagination) {
          setTotalCount(data.pagination.totalCount);
          setTotalPages(data.pagination.totalPages);
        } else {
          setTotalCount(data.items?.length ?? 0);
          setTotalPages(1);
        }
        if (data.facets) {
          setFacets(data.facets);
        }
        setFacultyList(data.facultyList ?? []);
      } else {
        setStatusMsg({
          type: "err",
          text: data.error || "Failed to load students.",
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error loading students." });
    } finally {
      setLoading(false);
    }
  }, [
    page,
    pageSize,
    programFilter,
    approvalFilter,
    batchFilter,
    advisorFilter,
    submittedFormId,
    onlySubmissions,
    debouncedSearch,
  ]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const counts = useMemo(() => {
    return {
      total: facets.totalAll,
      UG: facets.byProgram.UG,
      PG: facets.byProgram.PG,
      FIVE_YEAR: facets.byProgram.FIVE_YEAR,
      DUAL_DEGREE: facets.byProgram.DUAL_DEGREE,
      PHD_SCHOLAR: facets.byProgram.PHD_SCHOLAR,
      pending: facets.pendingCount,
    };
  }, [facets]);

  const yearBuckets = facets.years;
  const filtered = items;

  const groupedByYear = useMemo(() => {
    const groups: Array<{ year: string; rows: StudentItem[] }> = [];
    const map = new Map<string, StudentItem[]>();
    for (const s of items) {
      const y = s.batchYear || "Unspecified";
      const arr = map.get(y) ?? [];
      arr.push(s);
      map.set(y, arr);
    }
    for (const [year, rows] of map.entries()) {
      groups.push({ year, rows });
    }
    groups.sort((a, b) => b.year.localeCompare(a.year));
    return groups;
  }, [items]);

  const studentExcelColumns = useMemo(
    () =>
      getStudentExcelColumns({
        isAdmin: mode === "ADMIN",
        facultyList,
      }),
    [mode, facultyList]
  );

  async function handleExcelSave(
    changes: Array<{ row: Record<string, unknown>; isNew: boolean }>
  ) {
    let saved = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const change of changes) {
      try {
        const r = change.row;
        const payload = {
          ...r,
          socialLinks: {
            ...((r.socialLinks as Record<string, unknown> | undefined) ?? {}),
            linkedin: r.linkedinId ?? "",
          },
        };
        const res = change.isNew
          ? await apiMutate("/api/portal/students", "POST", payload)
          : await apiMutate(
              `/api/portal/students/${String(r.id)}`,
              "PATCH",
              payload
            );
        const data = (await res.json()) as { ok: boolean; error?: string };
        if (res.ok && data.ok) {
          saved++;
        } else {
          failed++;
          errors.push(
            `${String(r.name || r.rollNumber || "Row")}: ${data.error || "Save failed"}`
          );
        }
      } catch {
        failed++;
        errors.push("Network error saving row");
      }
    }

    if (saved > 0) {
      await loadStudents();
    }
    return { saved, failed, errors };
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyStudentForm(mode === "FACULTY" ? facultyId : ""));
    setLinkedinHint(null);
    setModalOpen(true);
  }

  function openEdit(item: StudentItem) {
    setEditingId(item.id);
    setForm({
      rollNumber: item.rollNumber,
      name: item.name,
      email: item.email,
      personalEmail: item.personalEmail ?? "",
      phone: item.phone ?? "",
      programType: item.programType,
      batchYear: item.batchYear,
      joiningDate: item.joiningDate ?? "",
      expectedGraduationYear: item.expectedGraduationYear ?? "",
      academicStatus: item.academicStatus,
      hallOfResidence: item.hallOfResidence ?? "",
      fellowshipType: item.fellowshipType ?? "",
      cgpa: item.cgpa ?? "",
      researchTopic: item.researchTopic ?? "",
      thesisTitle: item.thesisTitle ?? "",
      bio: item.bio ?? "",
      skillsText: item.skillsOrInterests.join(", "),
      image: item.image,
      posterImage: item.posterImage ?? "",
      linkedinId: item.linkedinId ?? "",
      googleScholar: item.socialLinks?.googleScholar ?? "",
      orcid: item.socialLinks?.orcid ?? "",
      researchGate: item.socialLinks?.researchGate ?? "",
      github: item.socialLinks?.github ?? "",
      twitter: item.socialLinks?.twitter ?? "",
      website: item.socialLinks?.website ?? "",
      supervisorId: item.supervisorId ?? "",
      coSupervisorId: item.coSupervisorId ?? "",
      isPublished: item.isPublished,
      approvalStatus: item.approvalStatus,
      sortOrder: item.sortOrder,
    });
    setLinkedinHint(null);
    setModalOpen(true);
  }

  async function handleFetchLinkedIn() {
    if (!form.linkedinId.trim()) {
      setLinkedinHint("Enter a LinkedIn ID or profile URL first.");
      return;
    }
    setFetchingLinkedin(true);
    setLinkedinHint(null);
    try {
      const res = await fetch("/api/media/fetch-linkedin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          linkedinId: form.linkedinId.trim(),
          folder: "students",
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        linkedinId?: string;
        message?: string;
      };
      if (data.linkedinId) {
        setForm((prev) => ({ ...prev, linkedinId: data.linkedinId! }));
      }
      if (data.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url! }));
        setLinkedinHint("LinkedIn photo fetched and saved.");
      } else {
        setLinkedinHint(
          data.message ||
            "LinkedIn blocked automated lookup. Upload a photo locally below."
        );
      }
    } catch {
      setLinkedinHint("Network error fetching LinkedIn photo.");
    } finally {
      setFetchingLinkedin(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const payload = {
        ...form,
        skillsOrInterests: form.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        socialLinks: {
          linkedin: form.linkedinId,
          googleScholar: form.googleScholar,
          orcid: form.orcid,
          researchGate: form.researchGate,
          github: form.github,
          twitter: form.twitter,
          website: form.website,
        },
      };

      const res = editingId
        ? await apiMutate(`/api/portal/students/${editingId}`, "PATCH", payload)
        : await apiMutate("/api/portal/students", "POST", payload);

      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMsg({
          type: "err",
          text: data.error || "Failed to save student record.",
        });
        return;
      }

      closeEditor();
      setStatusMsg({
        type: "ok",
        text: editingId ? "Student record updated." : "Student record added.",
      });
      await loadStudents();
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving student." });
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(item: StudentItem, patch: Record<string, unknown>) {
    const res = await apiMutate(`/api/portal/students/${item.id}`, "PATCH", {
      ...item,
      ...patch,
    });
    if (res.ok) {
      await loadStudents();
    }
  }

  async function handleDelete(item: StudentItem) {
    if (
      !window.confirm(
        `Delete "${item.name}" (${item.rollNumber})? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await apiMutate(`/api/portal/students/${item.id}`, "DELETE");
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (res.ok && data.ok) {
      setStatusMsg({ type: "ok", text: `Deleted ${item.name}.` });
      await loadStudents();
    } else {
      setStatusMsg({
        type: "err",
        text: data.error || "Failed to delete student.",
      });
    }
  }

  function exportCsv() {
    const headers = [
      "RollNumber",
      "Name",
      "Email",
      "ProgramType",
      "BatchYear",
      "Status",
      "Supervisor",
      "ResearchTopic",
      "Hall",
      "Fellowship",
      "Phone",
      "LinkedIn",
    ];
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filtered.map((s) =>
      [
        s.rollNumber,
        s.name,
        s.email,
        s.programType,
        s.batchYear,
        s.academicStatus,
        s.supervisorName ?? "",
        s.researchTopic ?? "",
        s.hallOfResidence ?? "",
        s.fellowshipType ?? "",
        s.phone ?? "",
        s.socialLinks?.linkedin ?? s.linkedinId ?? "",
      ]
        .map((v) => escape(String(v)))
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mme-students-${programFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCsvImport(e: React.FormEvent) {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setStatusMsg({
        type: "err",
        text: "Provide CSV header plus at least one data row.",
      });
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const parsedRows = lines.slice(1).map((line) => {
      const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      const rec: Record<string, string> = {};
      headers.forEach((h, idx) => {
        const val = cols[idx] ?? "";
        if (h === "roll" || h === "rollnumber" || h === "roll_no") {
          rec.rollNumber = val;
        } else if (h === "name") {
          rec.name = val;
        } else if (h === "email") {
          rec.email = val;
        } else if (h === "program" || h === "programtype") {
          rec.programType = val;
        } else if (h === "batch" || h === "batchyear") {
          rec.batchYear = val;
        } else if (h === "phone") {
          rec.phone = val;
        } else if (h === "hall" || h === "hallofresidence") {
          rec.hallOfResidence = val;
        } else if (h === "topic" || h === "researchtopic") {
          rec.researchTopic = val;
        } else if (h === "fellowship" || h === "fellowshiptype") {
          rec.fellowshipType = val;
        } else if (h === "cgpa") {
          rec.cgpa = val;
        }
      });
      return rec;
    });

    setImportingCsv(true);
    setStatusMsg(null);
    try {
      const res = await apiMutate("/api/portal/students", "POST", {
        action: "bulk_import",
        rows: parsedRows,
        defaultProgramType: csvDefaultProgram,
        defaultBatchYear: csvDefaultBatch,
      });
      const data = (await res.json()) as {
        ok: boolean;
        imported?: number;
        errors?: string[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatusMsg({ type: "err", text: data.error || "Import failed." });
        return;
      }
      setCsvOpen(false);
      setCsvText("");
      setStatusMsg({
        type: "ok",
        text: `Imported ${data.imported ?? 0} students.${
          data.errors && data.errors.length > 0
            ? ` (${data.errors.length} skipped)`
            : ""
        }`,
      });
      await loadStudents();
    } finally {
      setImportingCsv(false);
    }
  }

  function renderStudentTable(rows: StudentItem[]) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono uppercase tracking-wider text-slate-500">
              <th className="py-2.5 px-4">Student / Scholar</th>
              <th className="py-2.5 px-4">Program & Batch</th>
              <th className="py-2.5 px-4">Advisor / Topic</th>
              <th className="py-2.5 px-4">Review & Visibility</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {item.name}
                      </div>
                      <div className="text-xs font-mono text-slate-500">
                        {item.rollNumber} · {item.email}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-3 px-4 text-xs">
                  <span className="inline-block px-2 py-0.5 font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                    {PROGRAM_LABELS[item.programType]}
                  </span>
                  <div className="text-slate-500 mt-1">
                    Batch {item.batchYear}
                    {item.fellowshipType ? ` · ${item.fellowshipType}` : ""}
                  </div>
                </td>

                <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                  {item.supervisorName && (
                    <div className="font-medium text-slate-800 flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-amber-700" />
                      {item.supervisorName}
                    </div>
                  )}
                  {item.researchTopic && (
                    <div className="truncate text-slate-500 mt-0.5">
                      {item.researchTopic}
                    </div>
                  )}
                </td>

                <td className="py-3 px-4 text-xs space-y-1">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                        item.approvalStatus === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : item.approvalStatus === "PENDING_REVIEW"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      {item.approvalStatus.replace("_", " ")}
                    </span>
                  </div>

                  {item.programType === "PHD_SCHOLAR" ? (
                    <button
                      type="button"
                      onClick={() =>
                        void quickPatch(item, {
                          isPublished: !item.isPublished,
                          approvalStatus: "APPROVED",
                        })
                      }
                      className={`inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer ${
                        item.isPublished ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      {item.isPublished ? (
                        <>
                          <Eye className="w-3 h-3" /> Public on /people
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> Hidden
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <EyeOff className="w-3 h-3" /> Internal Only
                    </span>
                  )}
                </td>

                <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                  {item.approvalStatus === "PENDING_REVIEW" && (
                    <button
                      type="button"
                      onClick={() =>
                        void quickPatch(item, {
                          approvalStatus: "APPROVED",
                          isPublished: item.programType === "PHD_SCHOLAR",
                        })
                      }
                      title="Approve submission"
                      className="p-1.5 text-emerald-700 hover:bg-emerald-50 border border-emerald-200 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-1.5 text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="p-1.5 text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div
          className={`p-3 border text-xs font-medium flex items-center justify-between ${
            statusMsg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="underline text-[11px] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Compact Form-Filter Banner (when viewing submissions from a form) */}
      {(submittedFormId || onlySubmissions) && (
        <div className="bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
          <span>
            {submittedFormId ? (
              <>
                Showing submissions for form:{" "}
                <strong>{submittedFormTitle || submittedFormId}</strong>
              </>
            ) : (
              <>
                Showing all <strong>student intake form submissions</strong>.
              </>
            )}
          </span>
          {onClearFormFilter && (
            <button
              type="button"
              onClick={onClearFormFilter}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer"
            >
              <X className="w-3 h-3" /> Show All Students
            </button>
          )}
        </div>
      )}

      {/* Clean Single-Row Program Filter Tabs */}
      <div className="bg-white border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "ALL", label: "All", count: counts.total },
            { key: "PHD_SCHOLAR", label: "Ph.D.", count: counts.PHD_SCHOLAR },
            { key: "UG", label: "UG", count: counts.UG },
            { key: "PG", label: "PG", count: counts.PG },
            { key: "FIVE_YEAR", label: "5-Year", count: counts.FIVE_YEAR },
            { key: "DUAL_DEGREE", label: "Dual Degree", count: counts.DUAL_DEGREE },
          ].map((tile) => {
            const active =
              programFilter === tile.key && approvalFilter === "ALL";
            return (
              <button
                key={tile.key}
                type="button"
                onClick={() => {
                  setProgramFilter(tile.key);
                  setApprovalFilter("ALL");
                  setBatchFilter("ALL");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400"
                }`}
              >
                <span>{tile.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-white text-slate-500 border border-slate-200"
                  }`}
                >
                  {tile.count}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setProgramFilter("ALL");
              setApprovalFilter(
                approvalFilter === "PENDING_REVIEW" ? "ALL" : "PENDING_REVIEW"
              );
              setPage(1);
            }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              approvalFilter === "PENDING_REVIEW"
                ? "bg-amber-700 text-white border-amber-700"
                : "bg-amber-50 text-amber-900 border-amber-200 hover:border-amber-400"
            }`}
          >
            <span>Pending</span>
            <span
              className={`font-mono text-[10px] px-1.5 py-0.5 ${
                approvalFilter === "PENDING_REVIEW"
                  ? "bg-white/20 text-white"
                  : "bg-white text-amber-800 border border-amber-200"
              }`}
            >
              {counts.pending}
            </span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Internal database — completely independent from public website profiles.
        </p>
      </div>

      {/* Year-Wise Batch Quick Selector */}
      {yearBuckets.length > 0 && (
        <div className="bg-white border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              <Calendar className="w-3.5 h-3.5 text-amber-700" />
              Batch:
            </span>
            <button
              type="button"
              onClick={() => {
                setBatchFilter("ALL");
                setPage(1);
              }}
              className={`px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                batchFilter === "ALL"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              All
            </button>
            {yearBuckets.slice(0, 8).map((yb) => (
              <button
                key={yb.year}
                type="button"
                onClick={() => {
                  setBatchFilter(batchFilter === yb.year ? "ALL" : yb.year);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                  batchFilter === yb.year
                    ? "bg-amber-700 text-white border-amber-700"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                }`}
              >
                {yb.year}{" "}
                <span className="opacity-70 font-mono text-[10px]">
                  ({yb.count})
                </span>
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={groupByYear}
              onChange={(e) => setGroupByYear(e.target.checked)}
            />
            Group year-wise
          </label>
        </div>
      )}

      {/* Clean Single-Row Filters + Actions */}
      <div className="bg-white border border-slate-200 px-3 py-2.5 flex flex-col xl:flex-row xl:items-center gap-2.5 justify-between">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, roll no, email..."
              className="w-full h-9 pl-9 pr-3 border border-slate-300 text-xs focus:outline-none focus:border-slate-900"
            />
          </div>

          <select
            value={batchFilter}
            onChange={(e) => {
              setBatchFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 border border-slate-300 text-xs bg-white shrink-0"
          >
            <option value="ALL">All Batches</option>
            {yearBuckets.map((yb) => (
              <option key={yb.year} value={yb.year}>
                Batch {yb.year} ({yb.count})
              </option>
            ))}
          </select>

          {mode === "ADMIN" && (
            <select
              value={advisorFilter}
              onChange={(e) => {
                setAdvisorFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 px-2.5 border border-slate-300 text-xs bg-white max-w-[200px] shrink-0"
            >
              <option value="ALL">All Advisors</option>
              {facultyList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ViewModeToggle mode={viewMode} onChange={setViewMode} />
          <button
            type="button"
            onClick={exportCsv}
            className="h-9 inline-flex items-center gap-1.5 px-3 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          {mode === "ADMIN" && (
            <button
              type="button"
              onClick={() => setCsvOpen((v) => !v)}
              className="h-9 inline-flex items-center gap-1.5 px-3 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Import
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="h-9 inline-flex items-center gap-1.5 px-4 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {mode === "FACULTY" ? "Add Scholar / Student" : "Add Student"}
          </button>
        </div>
      </div>

      {/* Admin CSV Batch Importer */}
      {csvOpen && mode === "ADMIN" && (
        <form
          onSubmit={handleCsvImport}
          className="bg-white border border-slate-200 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-slate-900">
              Bulk Student CSV Import
            </h3>
            <button
              type="button"
              onClick={() => setCsvOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Supported CSV columns:{" "}
            <code className="bg-slate-100 px-1">
              rollNumber, name, email, programType, batchYear, phone, hall, fellowship, researchTopic, cgpa
            </code>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Default Program (if omitted in row)
              </label>
              <select
                value={csvDefaultProgram}
                onChange={(e) =>
                  setCsvDefaultProgram(e.target.value as StudentProgramType)
                }
                className="w-full px-3 py-2 border border-slate-300 text-xs bg-white"
              >
                {PROGRAM_LIST.map((p) => (
                  <option key={p} value={p}>
                    {PROGRAM_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Default Batch Year
              </label>
              <input
                value={csvDefaultBatch}
                onChange={(e) => setCsvDefaultBatch(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 text-xs"
              />
            </div>
          </div>
          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={
              "rollNumber,name,email,programType,batchYear,hall\n24MT10001,Aarav Sharma,aarav@kgpian.iitkgp.ac.in,UG,2024,LBS Hall"
            }
            className="w-full p-3 border border-slate-300 font-mono text-xs"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={importingCsv}
              className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {importingCsv ? "Importing..." : "Run Batch Upsert"}
            </button>
          </div>
        </form>
      )}

      {/* Students Table vs Excel Sheet Mode */}
      {viewMode === "excel" ? (
        loading ? (
          <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
            Loading students spreadsheet...
          </div>
        ) : (
          <ExcelGridEditor
            title="Students & Research Scholars Sheet"
            subtitle="Edit cells directly like Excel. For photo upload or full bio details, click 'Details' on any row."
            columns={studentExcelColumns}
            rows={filtered as unknown as Record<string, unknown>[]}
            getRowId={(r) => String(r.id)}
            createEmptyRow={() => ({
              rollNumber: "",
              name: "",
              email: "",
              programType:
                programFilter !== "ALL"
                  ? (programFilter as StudentProgramType)
                  : "PHD_SCHOLAR",
              batchYear:
                batchFilter !== "ALL"
                  ? batchFilter
                  : String(new Date().getFullYear()),
              supervisorId: mode === "FACULTY" ? facultyId ?? "" : "",
              academicStatus: "ACTIVE",
              approvalStatus: "APPROVED",
              isPublished: programFilter === "PHD_SCHOLAR",
              researchTopic: "",
              hallOfResidence: "",
              fellowshipType: "",
              phone: "",
              cgpa: "",
              linkedinId: "",
            })}
            onSaveChanges={handleExcelSave}
            onOpenFullEditor={(r) => openEdit(r as unknown as StudentItem)}
            onDeleteRow={(r) => void handleDelete(r as unknown as StudentItem)}
          />
        )
      ) : (
        <div className="bg-white border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
              Loading students directory...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No matching students found for these filters.
            </div>
          ) : groupByYear ? (
            <div className="divide-y divide-slate-200">
              {groupedByYear.map((group) => {
                const yearTotal =
                  yearBuckets.find((y) => y.year === group.year)?.count ??
                  group.rows.length;
                return (
                  <div key={group.year}>
                    <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-300">
                          BATCH {group.year}
                        </span>
                        <span className="text-xs text-slate-300">
                          ({group.rows.length} shown on this page · {yearTotal} total in batch)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBatchFilter(
                            batchFilter === group.year ? "ALL" : group.year
                          );
                          setPage(1);
                        }}
                        className="text-[11px] font-semibold text-amber-300 hover:underline cursor-pointer"
                      >
                        {batchFilter === group.year
                          ? "Show All Years"
                          : `Filter Only ${group.year}`}
                      </button>
                    </div>
                    {renderStudentTable(group.rows)}
                  </div>
                );
              })}
            </div>
          ) : (
            renderStudentTable(filtered)
          )}
        </div>
      )}

      {/* Server-Side Pagination Bar (for thousands of students) */}
      <div className="bg-white border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="text-slate-600">
          {totalCount === 0 ? (
            "0 matching records"
          ) : (
            <>
              Showing{" "}
              <strong>
                {(page - 1) * pageSize + 1}–
                {Math.min(page * pageSize, totalCount)}
              </strong>{" "}
              of <strong>{totalCount.toLocaleString()}</strong> students
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-slate-600 mr-2">
            Per page:
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 border border-slate-300 bg-white text-xs font-semibold"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </label>

          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage(1)}
            className="px-2.5 py-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            First
          </button>
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Prev
          </button>
          <span className="px-2 font-mono font-semibold text-slate-700">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            Next <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage(totalPages)}
            className="px-2.5 py-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            Last
          </button>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeEditor}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
              <h2 className="font-serif text-xl text-slate-900">
                {editingId ? "Edit Student / Scholar" : "Add Student / Scholar"}
              </h2>
              <button
                type="button"
                onClick={closeEditor}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              data-lenis-prevent
              className="p-6 overflow-y-auto overscroll-contain space-y-4 flex-1"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Roll Number *
                  </label>
                  <input
                    required
                    value={form.rollNumber}
                    onChange={(e) =>
                      setForm({ ...form, rollNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Institutional Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Personal Email
                  </label>
                  <input
                    type="email"
                    value={form.personalEmail}
                    onChange={(e) =>
                      setForm({ ...form, personalEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Program Category *
                  </label>
                  <select
                    value={form.programType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        programType: e.target.value as StudentProgramType,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                  >
                    {PROGRAM_LIST.map((p) => (
                      <option key={p} value={p}>
                        {PROGRAM_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Batch Year *
                  </label>
                  <input
                    required
                    value={form.batchYear}
                    onChange={(e) =>
                      setForm({ ...form, batchYear: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Phone
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Hall of Residence
                  </label>
                  <input
                    value={form.hallOfResidence}
                    onChange={(e) =>
                      setForm({ ...form, hallOfResidence: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Fellowship Type
                  </label>
                  <input
                    value={form.fellowshipType}
                    onChange={(e) =>
                      setForm({ ...form, fellowshipType: e.target.value })
                    }
                    placeholder="PMRF / Institute / CSIR / UGC"
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    CGPA (Private)
                  </label>
                  <input
                    value={form.cgpa}
                    onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Joining Date
                  </label>
                  <input
                    value={form.joiningDate}
                    onChange={(e) =>
                      setForm({ ...form, joiningDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Academic Status
                  </label>
                  <select
                    value={form.academicStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        academicStatus: e.target.value as StudentStatusType,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="GRADUATED">Graduated</option>
                    <option value="ON_LEAVE">On Leave</option>
                  </select>
                </div>
              </div>

              {mode === "ADMIN" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Faculty Supervisor
                    </label>
                    <select
                      value={form.supervisorId}
                      onChange={(e) =>
                        setForm({ ...form, supervisorId: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                    >
                      <option value="">-- None --</option>
                      {facultyList.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Co-Supervisor
                    </label>
                    <select
                      value={form.coSupervisorId}
                      onChange={(e) =>
                        setForm({ ...form, coSupervisorId: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                    >
                      <option value="">-- None --</option>
                      {facultyList.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Research Topic
                </label>
                <input
                  value={form.researchTopic}
                  onChange={(e) =>
                    setForm({ ...form, researchTopic: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Thesis / Project Title
                </label>
                <input
                  value={form.thesisTitle}
                  onChange={(e) =>
                    setForm({ ...form, thesisTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Skills / Research Interests (comma separated)
                </label>
                <input
                  value={form.skillsText}
                  onChange={(e) =>
                    setForm({ ...form, skillsText: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <CloudinaryImageUpload
                label="Portrait Photo"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="students"
              />

              <CloudinaryImageUpload
                label="Profile Cover / Poster Banner Photo (Optional)"
                value={form.posterImage}
                onChange={(url) => setForm({ ...form, posterImage: url })}
                folder="posters"
              />

              {/* LinkedIn + Social Handles */}
              <div className="p-4 border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-xs font-bold uppercase text-slate-700 block">
                  Social Handles & LinkedIn Photo Fetch
                </span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={form.linkedinId}
                    onChange={(e) =>
                      setForm({ ...form, linkedinId: e.target.value })
                    }
                    placeholder="LinkedIn ID or URL"
                    className="flex-1 px-3 py-2 border border-slate-300 text-sm bg-white"
                  />
                  <button
                    type="button"
                    disabled={fetchingLinkedin}
                    onClick={() => void handleFetchLinkedIn()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0A66C2] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {fetchingLinkedin ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    )}
                    Fetch LinkedIn Photo
                  </button>
                </div>
                {linkedinHint && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5">
                    {linkedinHint}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    value={form.googleScholar}
                    onChange={(e) =>
                      setForm({ ...form, googleScholar: e.target.value })
                    }
                    placeholder="Google Scholar URL"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={form.orcid}
                    onChange={(e) => setForm({ ...form, orcid: e.target.value })}
                    placeholder="ORCID ID / URL"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={form.github}
                    onChange={(e) =>
                      setForm({ ...form, github: e.target.value })
                    }
                    placeholder="GitHub username / URL"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={form.researchGate}
                    onChange={(e) =>
                      setForm({ ...form, researchGate: e.target.value })
                    }
                    placeholder="ResearchGate URL"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={form.twitter}
                    onChange={(e) =>
                      setForm({ ...form, twitter: e.target.value })
                    }
                    placeholder="X / Twitter handle"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={form.website}
                    onChange={(e) =>
                      setForm({ ...form, website: e.target.value })
                    }
                    placeholder="Personal website URL"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Approval Status
                  </label>
                  <select
                    value={form.approvalStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        approvalStatus: e.target.value as ApprovalStatusType,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                  >
                    <option value="APPROVED">Approved</option>
                    <option value="PENDING_REVIEW">Pending Review</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      disabled={form.programType !== "PHD_SCHOLAR"}
                      checked={
                        form.programType === "PHD_SCHOLAR" && form.isPublished
                      }
                      onChange={(e) =>
                        setForm({ ...form, isPublished: e.target.checked })
                      }
                    />
                    Publish on /people & Advisor Page (Ph.D. Scholars only)
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
