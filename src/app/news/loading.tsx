import React from "react";
import {
  HeroBandSkeleton,
  PaginationSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function NewsLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading news & bulletins..." tabs={4} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <ShimmerBlock className="h-11 w-full max-w-md bg-white border border-slate-300" />

        <div className="bg-white border border-slate-300 divide-y divide-slate-200 px-5 sm:px-7">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="py-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShimmerBlock className="h-5 w-20" />
                  <ShimmerBlock className="h-4 w-28" />
                </div>
                <ShimmerBlock className="h-7 w-7" />
              </div>
              <ShimmerBlock className="h-6 w-4/5" />
              <ShimmerBlock className="h-4 w-full" />
            </div>
          ))}
        </div>

        <PaginationSkeleton />
      </div>
    </main>
  );
}
