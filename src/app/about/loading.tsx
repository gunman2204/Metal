import React from "react";
import {
  HeroBandSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function AboutLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading department overview...">
        <div className="pt-6">
          <ShimmerBlock
            dark
            className="aspect-[21/7] max-h-[360px] w-full border border-white/15"
          />
        </div>
      </HeroBandSkeleton>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="flex flex-wrap gap-2 border-b border-slate-300 pb-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <ShimmerBlock key={i} className="h-10 w-36" />
          ))}
        </div>

        <div className="bg-white border border-slate-300 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            <ShimmerBlock className="h-3 w-24" />
            <ShimmerBlock className="h-9 w-4/5" />
            <ShimmerBlock className="h-3 w-48" />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-11/12" />
            <ShimmerBlock className="h-4 w-4/5" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
              <ShimmerBlock className="h-24 w-full" />
              <ShimmerBlock className="h-24 w-full" />
              <ShimmerBlock className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
