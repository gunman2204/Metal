import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function HomeLoading() {
  return (
    <main className="w-full overflow-hidden">
      {/* Band 1: Full-Height Dark Hero Carousel Skeleton */}
      <section className="relative min-h-[92vh] sm:min-h-screen w-full flex flex-col justify-between bg-[#0B141B] text-white pt-28 pb-10 sm:pt-36 sm:pb-14">
        {/* Top-Right Notice Sticker Skeleton */}
        <div className="hidden lg:block absolute right-0 top-24 sm:top-28 w-[300px] bg-[#0E1922] border border-white/15 border-r-0 border-l-4 border-l-[var(--color-brand-amber)] p-3.5 space-y-2">
          <ShimmerBlock dark className="h-3 w-28" />
          <ShimmerBlock dark className="h-4 w-full" />
          <ShimmerBlock dark className="h-3 w-24" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto py-8 space-y-6">
          <ShimmerBlock dark className="h-4 w-48" />
          <div className="space-y-3 max-w-2xl">
            <ShimmerBlock dark className="h-12 sm:h-16 w-4/5" />
            <ShimmerBlock dark className="h-12 sm:h-16 w-full" />
            <ShimmerBlock dark className="h-12 sm:h-16 w-3/5" />
          </div>
          <div className="space-y-2 max-w-lg pt-2">
            <ShimmerBlock dark className="h-4 w-full" />
            <ShimmerBlock dark className="h-4 w-4/5" />
          </div>
          <div className="flex flex-wrap gap-4 pt-3">
            <ShimmerBlock dark className="h-12 w-44" />
            <ShimmerBlock dark className="h-12 w-44 border border-white/20" />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6 border-t border-white/15 flex items-center justify-between gap-4">
          <ShimmerBlock dark className="h-4 w-64" />
          <div className="flex items-center gap-2">
            <ShimmerBlock dark className="h-7 w-7" />
            <ShimmerBlock dark className="h-2 w-12" />
            <ShimmerBlock dark className="h-7 w-7" />
          </div>
        </div>
      </section>

      {/* Band 2: About (5 cols) + News & Events (7 cols) Split Skeleton */}
      <section className="theme-light bg-surface-base py-16 sm:py-24 border-b border-token-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <ShimmerBlock className="h-3 w-40" />
            <ShimmerBlock className="h-10 w-4/5" />
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-5/6" />
            <div className="grid grid-cols-3 gap-4 bg-white border border-slate-200 border-l-4 border-l-[var(--color-brand-copper)] p-4">
              <ShimmerBlock className="h-10 w-full" />
              <ShimmerBlock className="h-10 w-full" />
              <ShimmerBlock className="h-10 w-full" />
            </div>
            <ShimmerBlock className="h-20 w-full bg-white border border-slate-200" />
            <ShimmerBlock className="h-11 w-44" />
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 border-t-4 border-t-[var(--color-brand-copper)] p-6 space-y-4">
            <div className="flex justify-between items-end border-b border-slate-200 pb-4">
              <ShimmerBlock className="h-8 w-44" />
              <ShimmerBlock className="h-4 w-28" />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="py-3 border-b border-slate-100 space-y-2">
                <ShimmerBlock className="h-4 w-32" />
                <ShimmerBlock className="h-5 w-4/5" />
                <ShimmerBlock className="h-3 w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
