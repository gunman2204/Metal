import React from "react";

export function ShimmerBlock({
  className = "",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse ${dark ? "bg-white/10" : "bg-slate-200/90"} ${className}`}
    />
  );
}

export function HeroBandSkeleton({
  label = "Loading...",
  tabs = 0,
  children,
}: {
  label?: string;
  tabs?: number;
  children?: React.ReactNode;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={label}
      className="theme-dark bg-[#0F1B24] pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-[var(--color-brand-amber)]">
          <span className="w-3.5 h-3.5 border-2 border-[var(--color-brand-amber)] border-t-transparent rounded-full animate-spin" />
          <span>{label}</span>
        </div>

        <div className="space-y-3 max-w-3xl">
          <ShimmerBlock dark className="h-9 sm:h-12 w-4/5" />
          <ShimmerBlock dark className="h-4 w-full" />
          <ShimmerBlock dark className="h-4 w-2/3" />
        </div>

        {tabs > 0 && (
          <div className="flex flex-wrap gap-2 pt-4">
            {Array.from({ length: tabs }).map((_, i) => (
              <ShimmerBlock
                key={i}
                dark
                className="h-9 w-28 sm:w-36 border border-white/10"
              />
            ))}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}

export function TabBarSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-slate-300 pb-3">
      {Array.from({ length: count }).map((_, i) => (
        <ShimmerBlock key={i} className="h-10 w-32 sm:w-40" />
      ))}
    </div>
  );
}

export function PaginationSkeleton() {
  return (
    <div className="bg-white border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <ShimmerBlock className="h-4 w-44" />
      <div className="flex items-center gap-2">
        <ShimmerBlock className="h-8 w-16" />
        <ShimmerBlock className="h-8 w-8" />
        <ShimmerBlock className="h-8 w-8" />
        <ShimmerBlock className="h-8 w-8" />
        <ShimmerBlock className="h-8 w-16" />
      </div>
    </div>
  );
}
