"use client";

import React from "react";
import { LayoutList, Table2 } from "lucide-react";

export type EditorViewMode = "normal" | "excel";

export function ViewModeToggle({
  mode,
  onChange,
}: {
  mode: EditorViewMode;
  onChange: (next: EditorViewMode) => void;
}) {
  return (
    <div
      className="inline-flex items-center border border-slate-300 bg-slate-100 p-0.5 shrink-0"
      role="group"
      aria-label="Editor view mode"
    >
      <button
        type="button"
        onClick={() => onChange("normal")}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
          mode === "normal"
            ? "bg-white text-slate-900 shadow-xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <LayoutList className="w-3.5 h-3.5" />
        Normal Mode
      </button>
      <button
        type="button"
        onClick={() => onChange("excel")}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
          mode === "excel"
            ? "bg-emerald-700 text-white shadow-xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <Table2 className="w-3.5 h-3.5" />
        Excel Sheet Mode
      </button>
    </div>
  );
}
