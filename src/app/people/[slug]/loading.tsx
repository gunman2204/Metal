import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function FacultyProfileLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ShimmerBlock className="h-4 w-44" />

        {/* Profile Cover Card Skeleton */}
        <div className="bg-white border border-slate-300 overflow-hidden shadow-md">
          <ShimmerBlock className="h-44 sm:h-56 w-full" />
          <div className="p-6 sm:p-10 flex flex-col md:flex-row gap-6 md:items-end -mt-16 relative">
            <ShimmerBlock className="w-32 h-40 sm:w-36 sm:h-44 border-4 border-white shrink-0" />
            <div className="space-y-3 flex-1 pb-2">
              <ShimmerBlock className="h-3 w-32" />
              <ShimmerBlock className="h-9 w-72 max-w-full" />
              <ShimmerBlock className="h-4 w-56" />
              <div className="flex flex-wrap gap-2 pt-2">
                <ShimmerBlock className="h-7 w-28" />
                <ShimmerBlock className="h-7 w-28" />
                <ShimmerBlock className="h-7 w-28" />
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Bio / Research / Publications Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-300 p-6 sm:p-8 space-y-3">
              <ShimmerBlock className="h-6 w-48" />
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-11/12" />
              <ShimmerBlock className="h-4 w-4/5" />
            </div>
            <div className="bg-white border border-slate-300 p-6 sm:p-8 space-y-3">
              <ShimmerBlock className="h-6 w-52" />
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-5/6" />
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-300 p-6 space-y-3">
              <ShimmerBlock className="h-5 w-40" />
              <ShimmerBlock className="h-4 w-full" />
              <ShimmerBlock className="h-4 w-3/4" />
              <ShimmerBlock className="h-4 w-5/6" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
