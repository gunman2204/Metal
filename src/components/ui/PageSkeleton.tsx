import React from "react";

interface PageSkeletonProps {
  label?: string;
  cards?: number;
  withSidebar?: boolean;
}

export function PageSkeleton({
  label = "Loading department content...",
  cards = 6,
  withSidebar = false,
}: PageSkeletonProps) {
  return (
    <div className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      {/* Cohesive Steel-Navy Top Band matching page headers */}
      <div className="theme-dark bg-[#0F1B24] pt-28 sm:pt-36 pb-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-[var(--color-brand-amber)]">
            <span className="w-4 h-4 border-2 border-[var(--color-brand-amber)] border-t-transparent rounded-full animate-spin" />
            <span>{label}</span>
          </div>
          <div className="space-y-3 max-w-3xl">
            <div className="h-9 sm:h-11 w-4/5 bg-white/10 animate-pulse" />
            <div className="h-4 w-3/5 bg-white/10 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Main Cool Steel Skeleton Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {withSidebar ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3 space-y-2.5 bg-white border border-slate-200 p-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 w-full bg-slate-200/80 animate-pulse"
                />
              ))}
            </div>
            <div className="lg:col-span-9 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 bg-white border border-slate-200 p-4 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-96 bg-white border border-slate-200 animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: cards }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 shadow-xs overflow-hidden"
              >
                <div className="h-44 bg-slate-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-slate-200 animate-pulse" />
                  <div className="h-5 w-4/5 bg-slate-200 animate-pulse" />
                  <div className="h-4 w-full bg-slate-100 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
