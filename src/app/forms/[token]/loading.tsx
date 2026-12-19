import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function IntakeFormLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pt-28 sm:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-[#0F1B24] p-6 sm:p-8 space-y-3">
          <ShimmerBlock dark className="h-3 w-32" />
          <ShimmerBlock dark className="h-8 w-3/4" />
          <ShimmerBlock dark className="h-4 w-full" />
        </div>

        <div className="bg-white border border-slate-300 p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ShimmerBlock className="h-11 w-full" />
            <ShimmerBlock className="h-11 w-full" />
            <ShimmerBlock className="h-11 w-full" />
            <ShimmerBlock className="h-11 w-full" />
          </div>
          <ShimmerBlock className="h-28 w-full" />
          <ShimmerBlock className="h-24 w-full" />
          <ShimmerBlock className="h-11 w-48" />
        </div>
      </div>
    </main>
  );
}
