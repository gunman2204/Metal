import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-100 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Portal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-300">
          <div className="space-y-2">
            <ShimmerBlock className="h-3 w-48" />
            <ShimmerBlock className="h-8 w-56" />
          </div>
          <div className="flex gap-2">
            <ShimmerBlock className="h-9 w-28 bg-white border border-slate-300" />
            <ShimmerBlock className="h-9 w-32 bg-white border border-slate-300" />
            <ShimmerBlock className="h-9 w-24 bg-white border border-slate-300" />
          </div>
        </div>

        {/* 248px Grouped Sidebar + Workspace */}
        <div className="lg:grid lg:grid-cols-[248px_1fr] lg:gap-7 items-start">
          <aside className="hidden lg:block bg-white border border-slate-300 p-3 space-y-5">
            {[2, 4, 2, 5, 5].map((rows, groupIdx) => (
              <div key={groupIdx} className="space-y-1.5">
                <ShimmerBlock className="h-2.5 w-24 mx-2" />
                {Array.from({ length: rows }).map((_, i) => (
                  <ShimmerBlock key={i} className="h-8 w-full" />
                ))}
              </div>
            ))}
          </aside>

          <div className="space-y-5">
            <div className="bg-white border border-slate-300 px-5 py-4 flex justify-between items-center">
              <div className="space-y-2">
                <ShimmerBlock className="h-3 w-24" />
                <ShimmerBlock className="h-6 w-48" />
              </div>
              <ShimmerBlock className="h-4 w-64 hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-slate-300 p-4 flex gap-3.5"
                >
                  <ShimmerBlock className="w-10 h-10 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <ShimmerBlock className="h-5 w-48" />
                    <ShimmerBlock className="h-3.5 w-full" />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <ShimmerBlock
                  key={i}
                  className="h-24 bg-white border border-slate-300"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
