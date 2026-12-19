import React from "react";
import { ShimmerBlock } from "@/components/ui/SkeletonPrimitives";

export default function NewsArticleLoading() {
  return (
    <main className="theme-light bg-surface-base min-h-screen pt-28 sm:pt-36 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ShimmerBlock className="h-4 w-40" />

        <article className="bg-white border border-slate-300 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <ShimmerBlock className="h-5 w-20" />
            <ShimmerBlock className="h-4 w-28" />
          </div>

          <div className="space-y-3">
            <ShimmerBlock className="h-9 w-full" />
            <ShimmerBlock className="h-9 w-3/4" />
          </div>

          <ShimmerBlock className="aspect-[16/9] w-full" />

          <div className="space-y-3 pt-2">
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-full" />
            <ShimmerBlock className="h-4 w-11/12" />
            <ShimmerBlock className="h-4 w-4/5" />
          </div>
        </article>
      </div>
    </main>
  );
}
