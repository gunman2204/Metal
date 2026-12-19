"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Maximize2,
  CheckCircle2,
  AlertCircle,
  Table2,
} from "lucide-react";

export interface ExcelSelectOption {
  value: string;
  label: string;
}

export interface ExcelColumn<T extends Record<string, unknown>> {
  key: string;
  label: string;
  type: "text" | "number" | "email" | "select" | "checkbox" | "tags";
  widthClass?: string;
  placeholder?: string;
  options?: ExcelSelectOption[];
  readOnly?: boolean;
  disabledWhen?: (row: T) => boolean;
}

interface ExcelGridEditorProps<T extends Record<string, unknown>> {
  title: string;
  subtitle?: string;
  columns: ExcelColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  createEmptyRow?: () => Partial<T>;
  onSaveChanges: (
    changes: Array<{ row: T; isNew: boolean }>
  ) => Promise<{ saved: number; failed: number; errors: string[] }>;
  onOpenFullEditor?: (row: T) => void;
  onDeleteRow?: (row: T) => void;
}

function getValueAsString(val: unknown, type: ExcelColumn<Record<string, unknown>>["type"]): string {
  if (val === null || val === undefined) return "";
  if (type === "tags") {
    if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean).join(", ");
    return String(val);
  }
  return String(val);
}

export function ExcelGridEditor<T extends Record<string, unknown>>({
  title,
  subtitle,
  columns,
  rows,
  getRowId,
  createEmptyRow,
  onSaveChanges,
  onOpenFullEditor,
  onDeleteRow,
}: ExcelGridEditorProps<T>) {
  const [draftEdits, setDraftEdits] = useState<Record<string, Partial<T>>>({});
  const [newRows, setNewRows] = useState<Array<{ tempId: string; data: Partial<T> }>>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Clear edits when the underlying rows list reloads after a save
  useEffect(() => {
    setDraftEdits((prev) => {
      const validIds = new Set(rows.map((r) => getRowId(r)));
      const next: Record<string, Partial<T>> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (validIds.has(k)) next[k] = v;
      }
      return next;
    });
  }, [rows, getRowId]);

  const dirtyCount = useMemo(
    () => Object.keys(draftEdits).length + newRows.length,
    [draftEdits, newRows]
  );

  function getMergedRow(row: T): T {
    const id = getRowId(row);
    const patch = draftEdits[id];
    return patch ? ({ ...row, ...patch } as T) : row;
  }

  function updateExistingCell(row: T, col: ExcelColumn<T>, nextVal: unknown) {
    const id = getRowId(row);
    const parsedVal =
      col.type === "tags"
        ? String(nextVal ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : col.type === "number"
          ? Number(nextVal) || 0
          : nextVal;

    setDraftEdits((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? {}),
        [col.key]: parsedVal,
      },
    }));
    setFeedback(null);
  }

  function updateNewCell(tempId: string, col: ExcelColumn<T>, nextVal: unknown) {
    const parsedVal =
      col.type === "tags"
        ? String(nextVal ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : col.type === "number"
          ? Number(nextVal) || 0
          : nextVal;

    setNewRows((prev) =>
      prev.map((nr) =>
        nr.tempId === tempId
          ? { ...nr, data: { ...nr.data, [col.key]: parsedVal } }
          : nr
      )
    );
    setFeedback(null);
  }

  function addBlankRow() {
    if (!createEmptyRow) return;
    const tempId = `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setNewRows((prev) => [{ tempId, data: createEmptyRow() }, ...prev]);
    setFeedback(null);
  }

  function discardAll() {
    if (dirtyCount > 0 && !window.confirm("Discard all unsaved spreadsheet changes?")) {
      return;
    }
    setDraftEdits({});
    setNewRows([]);
    setFeedback(null);
  }

  async function saveAll() {
    if (dirtyCount === 0) return;
    setSaving(true);
    setFeedback(null);
    try {
      const changes: Array<{ row: T; isNew: boolean }> = [];

      for (const nr of newRows) {
        changes.push({ row: nr.data as T, isNew: true });
      }
      for (const row of rows) {
        const id = getRowId(row);
        if (draftEdits[id]) {
          changes.push({ row: getMergedRow(row), isNew: false });
        }
      }

      const result = await onSaveChanges(changes);
      if (result.failed === 0) {
        setDraftEdits({});
        setNewRows([]);
        setFeedback({
          type: "ok",
          text: `Saved ${result.saved} ${result.saved === 1 ? "row" : "rows"} to the database.`,
        });
      } else {
        setFeedback({
          type: "err",
          text: `Saved ${result.saved}, failed ${result.failed}: ${result.errors.slice(0, 2).join(" | ")}`,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Spreadsheet Header & Controls */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/90 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <h3 className="font-serif text-lg text-slate-900">{title}</h3>
            <span className="text-[11px] font-medium px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full">
              Excel Sheet Mode
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {subtitle ||
              "Click any cell to edit directly like Excel. Use Tab to move to the next cell, then click Save Changes."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {createEmptyRow && (
            <button
              type="button"
              onClick={addBlankRow}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row in Sheet
            </button>
          )}

          {dirtyCount > 0 && (
            <button
              type="button"
              onClick={discardAll}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Discard ({dirtyCount})
            </button>
          )}

          <button
            type="button"
            onClick={() => void saveAll()}
            disabled={saving || dirtyCount === 0}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              dirtyCount > 0
                ? "bg-emerald-700 text-white hover:bg-emerald-800 shadow-sm"
                : "bg-slate-200 text-slate-500 cursor-not-allowed"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving
              ? "Saving..."
              : dirtyCount > 0
                ? `Save Changes (${dirtyCount})`
                : "All Saved"}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 text-xs font-medium border-b flex items-center gap-2 ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Responsive Mobile Scroll Hint */}
      <div className="sm:hidden px-3 py-1.5 bg-amber-50 border-b border-amber-100 text-[11px] text-amber-800">
        Swipe horizontally to view and edit all spreadsheet columns.
      </div>

      {/* Excel Table Container */}
      <div className="overflow-x-auto max-h-[68vh] overflow-y-auto relative">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-20 bg-slate-100 shadow-[0_1px_0_0_#cbd5e1]">
            <tr>
              <th className="sticky left-0 z-30 bg-slate-100 border-r border-b border-slate-300 px-2.5 py-2.5 text-center font-mono text-[11px] text-slate-500 w-10">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`border-r border-b border-slate-300 px-2.5 py-2.5 font-semibold text-slate-700 whitespace-nowrap ${
                    col.widthClass ?? "min-w-[160px]"
                  }`}
                >
                  {col.label}
                </th>
              ))}
              {(onOpenFullEditor || onDeleteRow) && (
                <th className="border-b border-slate-300 px-2.5 py-2.5 text-right font-semibold text-slate-700 whitespace-nowrap min-w-[90px]">
                  Row Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {/* Unsaved Newly Added Rows */}
            {newRows.map((nr, idx) => {
              const rowData = nr.data as T;
              return (
                <tr key={nr.tempId} className="bg-emerald-50/70">
                  <td className="sticky left-0 z-10 bg-emerald-100/90 border-r border-b border-slate-200 px-2 py-1 text-center font-mono text-[10px] font-bold text-emerald-800">
                    NEW {idx + 1}
                  </td>
                  {columns.map((col) => {
                    const isDisabled = Boolean(
                      col.readOnly || col.disabledWhen?.(rowData)
                    );
                    const val = rowData[col.key];
                    return (
                      <td
                        key={col.key}
                        className="border-r border-b border-slate-200 p-0 align-middle"
                      >
                        {col.type === "checkbox" ? (
                          <div className="flex items-center justify-center h-9 px-2">
                            <input
                              type="checkbox"
                              disabled={isDisabled}
                              checked={Boolean(val)}
                              onChange={(e) =>
                                updateNewCell(nr.tempId, col, e.target.checked)
                              }
                              className="w-4 h-4 accent-emerald-700 cursor-pointer disabled:opacity-40"
                            />
                          </div>
                        ) : col.type === "select" ? (
                          <select
                            disabled={isDisabled}
                            value={String(val ?? col.options?.[0]?.value ?? "")}
                            onChange={(e) =>
                              updateNewCell(nr.tempId, col, e.target.value)
                            }
                            className="w-full h-9 px-2 bg-transparent text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-600 disabled:opacity-50"
                          >
                            {(col.options ?? []).map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={
                              col.type === "number"
                                ? "number"
                                : col.type === "email"
                                  ? "email"
                                  : "text"
                            }
                            disabled={isDisabled}
                            placeholder={col.placeholder}
                            value={getValueAsString(val, col.type)}
                            onChange={(e) =>
                              updateNewCell(nr.tempId, col, e.target.value)
                            }
                            className="w-full h-9 px-2.5 bg-transparent text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-600 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        )}
                      </td>
                    );
                  })}
                  {(onOpenFullEditor || onDeleteRow) && (
                    <td className="border-b border-slate-200 px-2 py-1 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setNewRows((prev) =>
                            prev.filter((r) => r.tempId !== nr.tempId)
                          )
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50 border border-red-200 bg-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}

            {/* Existing Rows */}
            {rows.length === 0 && newRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="py-12 text-center text-sm text-slate-500"
                >
                  No records match your filters. Click{" "}
                  <strong>Add Row in Sheet</strong> above to add one directly.
                </td>
              </tr>
            ) : (
              rows.map((baseRow, idx) => {
                const rowId = getRowId(baseRow);
                const isDirty = Boolean(draftEdits[rowId]);
                const merged = getMergedRow(baseRow);

                return (
                  <tr
                    key={rowId}
                    className={`transition-colors ${
                      isDirty
                        ? "bg-amber-50/80"
                        : idx % 2 === 0
                          ? "bg-white hover:bg-slate-50/70"
                          : "bg-slate-50/35 hover:bg-slate-50/70"
                    }`}
                  >
                    <td
                      className={`sticky left-0 z-10 border-r border-b border-slate-200 px-2 py-1 text-center font-mono text-[11px] ${
                        isDirty
                          ? "bg-amber-100 text-amber-900 font-bold"
                          : "bg-slate-50 text-slate-500"
                      }`}
                    >
                      {idx + 1}
                    </td>

                    {columns.map((col) => {
                      const isDisabled = Boolean(
                        col.readOnly || col.disabledWhen?.(merged)
                      );
                      const cellEdited =
                        draftEdits[rowId] && col.key in draftEdits[rowId];
                      const val = merged[col.key];

                      return (
                        <td
                          key={col.key}
                          className={`border-r border-b border-slate-200 p-0 align-middle ${
                            cellEdited ? "bg-amber-100/60" : ""
                          }`}
                        >
                          {col.type === "checkbox" ? (
                            <div className="flex items-center justify-center h-9 px-2">
                              <input
                                type="checkbox"
                                disabled={isDisabled}
                                checked={Boolean(val)}
                                onChange={(e) =>
                                  updateExistingCell(
                                    baseRow,
                                    col,
                                    e.target.checked
                                  )
                                }
                                className="w-4 h-4 accent-amber-700 cursor-pointer disabled:opacity-40"
                              />
                            </div>
                          ) : col.type === "select" ? (
                            <select
                              disabled={isDisabled}
                              value={String(
                                val ?? col.options?.[0]?.value ?? ""
                              )}
                              onChange={(e) =>
                                updateExistingCell(baseRow, col, e.target.value)
                              }
                              className="w-full h-9 px-2 bg-transparent text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-600 disabled:opacity-50"
                            >
                              {(col.options ?? []).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={
                                col.type === "number"
                                  ? "number"
                                  : col.type === "email"
                                    ? "email"
                                    : "text"
                              }
                              disabled={isDisabled}
                              placeholder={col.placeholder}
                              value={getValueAsString(val, col.type)}
                              onChange={(e) =>
                                updateExistingCell(baseRow, col, e.target.value)
                              }
                              className="w-full h-9 px-2.5 bg-transparent text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-600 disabled:bg-slate-100/70 disabled:text-slate-400"
                            />
                          )}
                        </td>
                      );
                    })}

                    {(onOpenFullEditor || onDeleteRow) && (
                      <td className="border-b border-slate-200 px-2 py-1 text-right whitespace-nowrap space-x-1">
                        {onOpenFullEditor && (
                          <button
                            type="button"
                            onClick={() => onOpenFullEditor(merged)}
                            title="Open full card editor (photos, poster, bio)"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 bg-white cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            Details
                          </button>
                        )}
                        {onDeleteRow && (
                          <button
                            type="button"
                            onClick={() => onDeleteRow(baseRow)}
                            title="Delete row"
                            className="p-1 text-red-700 hover:bg-red-50 border border-red-200 bg-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
