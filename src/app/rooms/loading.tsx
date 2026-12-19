import React from "react";
import {
  HeroBandSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function RoomsLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading room allotment & booking calendar..." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Status / Auth Strip Skeleton */}
        <div className="bg-white border border-slate-300 p-5 flex flex-col md:flex-row justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShimmerBlock className="w-10 h-10 shrink-0" />
            <div className="space-y-2">
              <ShimmerBlock className="h-4 w-56" />
              <ShimmerBlock className="h-3 w-72 max-w-full" />
            </div>
          </div>
          <ShimmerBlock className="h-10 w-44" />
        </div>

        {/* Horizontal Room Cards Strip */}
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="min-w-[240px] bg-white border border-slate-300 p-4 space-y-2 shrink-0"
            >
              <ShimmerBlock className="h-20 w-full" />
              <ShimmerBlock className="h-4 w-20" />
              <ShimmerBlock className="h-5 w-44" />
              <ShimmerBlock className="h-3 w-32" />
            </div>
          ))}
        </div>

        {/* Split Calendar + Daily Timeline Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-300 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
              <ShimmerBlock className="h-7 w-40" />
              <div className="flex gap-1.5">
                <ShimmerBlock className="h-8 w-14" />
                <ShimmerBlock className="h-8 w-8" />
                <ShimmerBlock className="h-8 w-8" />
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 35 }).map((_, i) => (
                <ShimmerBlock key={i} className="h-14 w-full" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-300 p-6 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
              <ShimmerBlock className="h-7 w-52" />
              <ShimmerBlock className="h-8 w-28" />
            </div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[64px_1fr] gap-3">
                <ShimmerBlock className="h-5 w-12 mt-2" />
                <ShimmerBlock className="h-11 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
