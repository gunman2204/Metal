import React from "react";
import {
  HeroBandSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function AcademicsLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading academic programs & courses..." tabs={3} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        {/* Program Switcher Pills */}
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <ShimmerBlock key={i} className="h-9 w-28" />
          ))}
        </div>

        {/* Single Program Card Skeleton */}
        <div className="bg-white border border-slate-300 p-6 sm:p-10 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-5">
            <div className="space-y-2">
              <ShimmerBlock className="h-3 w-32" />
              <ShimmerBlock className="h-9 w-72 sm:w-96" />
            </div>
            <ShimmerBlock className="h-8 w-24" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-11/12" />
              <ShimmerBlock className="h-4 w-3/4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ShimmerBlock key={i} className="h-4 w-full" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 bg-slate-100 border border-slate-200 p-6 space-y-3">
              <ShimmerBlock className="h-4 w-36" />
              <ShimmerBlock className="h-5 w-48" />
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-4/5" />
              <ShimmerBlock className="h-10 w-full mt-2" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
