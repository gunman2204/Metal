"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Save } from "lucide-react";
import type { ContactInquiryItem } from "@/types";

export function AdminInquiriesPanel() {
  const [inquiries, setInquiries] = useState<ContactInquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "NEW" | "IN_REVIEW" | "RESOLVED">(
    "ALL"
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<
    Record<string, ContactInquiryItem["status"]>
  >({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries");
      const data = (await res.json()) as {
        ok: boolean;
        items?: ContactInquiryItem[];
      };
      if (res.ok && data.ok) {
        const list = data.items ?? [];
        setInquiries(list);
        const noteMap: Record<string, string> = {};
        const statusMap: Record<string, ContactInquiryItem["status"]> = {};
        for (const item of list) {
          noteMap[item.id] = item.adminNote ?? "";
          statusMap[item.id] = item.status;
        }
        setNotes(noteMap);
        setStatuses(statusMap);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveInquiry(id: string) {
    setFeedback(null);
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: statuses[id],
        adminNote: notes[id],
      }),
    });
    if (res.ok) {
      setFeedback("Inquiry updated.");
      await load();
    }
  }

  async function deleteInquiry(id: string) {
    if (!window.confirm("Delete this inquiry permanently?")) return;
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback("Inquiry deleted.");
      await load();
    }
  }

  const visible = inquiries.filter(
    (inq) => filter === "ALL" || inq.status === filter
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "NEW", "IN_REVIEW", "RESOLVED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                filter === tab
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              {tab.replace("_", " ")}
            </button>
          ))}
        </div>
        {feedback && (
          <span className="text-xs font-medium text-emerald-700">
            {feedback}
          </span>
        )}
      </div>

      {loading ? (
        <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
          Loading inquiries...
        </div>
      ) : visible.length === 0 ? (
        <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
          No inquiries in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((inq) => (
            <div
              key={inq.id}
              className="bg-white border border-slate-200 p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-slate-900">
                      {inq.subject}
                    </h3>
                    <span className="font-mono text-[10px] px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800">
                      {inq.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    From {inq.name} ({inq.email}) ·{" "}
                    {new Date(inq.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={statuses[inq.id] ?? inq.status}
                    onChange={(e) =>
                      setStatuses((prev) => ({
                        ...prev,
                        [inq.id]: e.target.value as ContactInquiryItem["status"],
                      }))
                    }
                    className="px-2.5 py-1.5 border border-slate-300 text-xs bg-white"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                  <button
                    onClick={() => void saveInquiry(inq.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                  <button
                    onClick={() => void deleteInquiry(inq.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-200 text-red-700 text-xs hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {inq.message}
              </p>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Internal Admin Note
                </label>
                <input
                  type="text"
                  value={notes[inq.id] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [inq.id]: e.target.value }))
                  }
                  placeholder="Add follow-up notes or assigned faculty..."
                  className="w-full px-3 py-1.5 border border-slate-300 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
