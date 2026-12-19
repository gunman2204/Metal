"use client";

import React from "react";

export interface SectionTabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface SectionTabsProps<T extends string> {
  tabs: SectionTabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  variant?: "light" | "dark";
  className?: string;
}

export function SectionTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  variant = "light",
  className = "",
}: SectionTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex flex-wrap items-center gap-1.5 ${
        variant === "light"
          ? "bg-white border border-slate-300 p-1.5 shadow-xs"
          : ""
      } ${className}`}
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-copper)] ${
              active
                ? "bg-[var(--color-brand-copper)] text-white"
                : variant === "dark"
                  ? "bg-white/10 text-slate-200 border border-white/15 hover:bg-white/20 hover:text-white"
                  : "bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-mono leading-none ${
                  active
                    ? "bg-white/20 text-white"
                    : variant === "dark"
                      ? "bg-white/10 text-slate-300"
                      : "bg-slate-200/80 text-slate-700"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
