import React from "react";
import {
  HeroBandSkeleton,
  PaginationSkeleton,
  ShimmerBlock,
} from "@/components/ui/SkeletonPrimitives";

export default function PeopleLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pb-20">
      <HeroBandSkeleton label="Loading faculty & scholars directory..." />

      <section className="bg-surface-sunken border-t border-slate-300 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Search + Advisor Select + Role Tabs */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <ShimmerBlock className="h-12 flex-1 max-w-2xl bg-white border border-slate-300" />
              <ShimmerBlock className="h-12 w-full md:w-64 bg-white border border-slate-300" />
            </div>
            <div className="flex flex-wrap gap-2 border-b border-slate-300 pb-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <ShimmerBlock key={i} className="h-9 w-32 bg-white border border-slate-300" />
              ))}
            </div>
          </div>

          {/* 4-Column Portrait Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-slate-300 overflow-hidden shadow-xs"
              >
                <ShimmerBlock className="aspect-[3/4] w-full" />
                <div className="p-5 space-y-2.5 border-t border-slate-200">
                  <ShimmerBlock className="h-4 w-3/4" />
                  <ShimmerBlock className="h-3 w-1/2" />
                  <ShimmerBlock className="h-3 w-5/6" />
                  <ShimmerBlock className="h-3 w-28 mt-3" />
                </div>
              </div>
            ))}
          </div>

          <PaginationSkeleton />
        </div>
      </section>
    </main>
  );
}
