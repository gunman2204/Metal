import React from "react";
import {
  HeroBandSkeleton,
  PaginationSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function FacilitiesLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading laboratories & facilities..." tabs={2} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="flex flex-wrap gap-2 justify-between items-center">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <ShimmerBlock key={i} className="h-9 w-28" />
            ))}
          </div>
          <ShimmerBlock className="h-10 w-64" />
        </div>

        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <ShimmerBlock className="lg:col-span-5 aspect-[16/10] sm:aspect-[4/3] w-full" />
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
              <ShimmerBlock className="h-8 w-3/4" />
              <div className="flex gap-4">
                <ShimmerBlock className="h-4 w-36" />
                <ShimmerBlock className="h-4 w-44" />
              </div>
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-5/6" />
              <div className="space-y-2 pt-2">
                <ShimmerBlock className="h-3.5 w-3/4" />
                <ShimmerBlock className="h-3.5 w-2/3" />
                <ShimmerBlock className="h-3.5 w-1/2" />
              </div>
            </div>
          </div>
        ))}

        <PaginationSkeleton />
      </div>
    </main>
  );
}
