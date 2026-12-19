import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function ScholarProfileLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ShimmerBlock className="h-4 w-44" />

        <div className="bg-white border border-slate-300 overflow-hidden shadow-md">
          <ShimmerBlock className="h-40 sm:h-52 w-full" />
          <div className="p-6 sm:p-10 flex flex-col sm:flex-row gap-6 sm:items-end -mt-14 relative">
            <ShimmerBlock className="w-28 h-36 sm:w-32 sm:h-40 border-4 border-white shrink-0" />
            <div className="space-y-2.5 flex-1 pb-2">
              <ShimmerBlock className="h-3 w-36" />
              <ShimmerBlock className="h-8 w-64 max-w-full" />
              <ShimmerBlock className="h-4 w-48" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8 bg-white border border-slate-300 p-6 sm:p-8 space-y-3">
            <ShimmerBlock className="h-6 w-48" />
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-11/12" />
            <ShimmerBlock className="h-4 w-4/5" />
          </div>
          <div className="md:col-span-4 bg-white border border-slate-300 p-6 space-y-3">
            <ShimmerBlock className="h-5 w-32" />
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    </main>
  );
}
