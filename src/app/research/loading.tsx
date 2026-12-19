import React from "react";
import {
  HeroBandSkeleton,
  PaginationSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function ResearchLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading research pillars & projects..." tabs={3} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <ShimmerBlock className="lg:col-span-5 aspect-[16/10] sm:aspect-[4/3] w-full" />
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
              <ShimmerBlock className="h-3 w-32" />
              <ShimmerBlock className="h-8 w-3/4" />
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-5/6" />
              <div className="grid grid-cols-2 gap-3 pt-2">
                <ShimmerBlock className="h-4 w-full" />
                <ShimmerBlock className="h-4 w-full" />
                <ShimmerBlock className="h-4 w-4/5" />
                <ShimmerBlock className="h-4 w-5/6" />
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-200">
                <ShimmerBlock className="h-7 w-28" />
                <ShimmerBlock className="h-7 w-32" />
              </div>
            </div>
          </div>
        ))}

        <PaginationSkeleton />
      </div>
    </main>
  );
}
