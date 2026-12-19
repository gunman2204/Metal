import React from "react";
import {
  HeroBandSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function ContactLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading contact & directions..." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-slate-300 p-6 space-y-3"
              >
                <ShimmerBlock className="h-4 w-36" />
                <ShimmerBlock className="h-5 w-3/4" />
                <ShimmerBlock className="h-4 w-full" />
                <ShimmerBlock className="h-4 w-2/3" />
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-300 p-6 sm:p-8 space-y-5">
            <ShimmerBlock className="h-7 w-56" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ShimmerBlock className="h-11 w-full" />
              <ShimmerBlock className="h-11 w-full" />
            </div>
            <ShimmerBlock className="h-11 w-full" />
            <ShimmerBlock className="h-11 w-full" />
            <ShimmerBlock className="h-32 w-full" />
            <ShimmerBlock className="h-11 w-44" />
          </div>
        </div>
      </div>
    </main>
  );
}
