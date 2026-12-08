"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import type { NewsItem } from "@/types";

interface NewsEventsSectionProps {
  items?: NewsItem[];
}

export function NewsEventsSection({ items = [] }: NewsEventsSectionProps) {
  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "border-[var(--color-brand-copper)]/50 text-[var(--color-brand-copper)] bg-[var(--color-brand-copper)]/8";
      case "EVENT":
        return "border-slate-600/40 text-slate-800 bg-slate-100";
      case "ACHIEVEMENT":
        return "border-amber-600/50 text-amber-700 bg-amber-50";
      default:
        return "border-token-subtle text-token-primary bg-surface-sunken";
    }
  };

  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header telemetry and title */}
        <Reveal className="mb-10 sm:mb-14">
          <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
            LATEST BULLETINS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary">
            News & Events
          </h2>
          <p className="font-sans text-base sm:text-lg text-token-muted mt-2 max-w-2xl font-normal leading-relaxed">
            Achievements, seminars, research updates and department announcements.
          </p>
        </Reveal>

        {/* Editorial Rows with Perfectly Aligned Content & Eyebrow Metadata */}
        <div className="border-t border-token-subtle divide-y divide-token-subtle">
          {items.slice(0, 4).map((item, idx) => (
            <Reveal key={item.id} index={idx}>
              <Link
                href={`/news/${item.slug}`}
                className="group block py-6 sm:py-7 px-4 -mx-4 hover:bg-surface-elevated/80 transition-all duration-200 focus-ring"
              >
                {/* Eyebrow Meta Line: Category Tag + Date + Speaker/Location + Read Indicator */}
                <div className="flex items-center justify-between gap-4 mb-2.5">
                  <div className="flex items-center gap-3">
                    {/* Refined Architectural Category Tag */}
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getBadgeClass(
                        item.type
                      )}`}
                    >
                      {item.type}
                    </span>
                    <span className="text-token-muted/40 font-mono text-xs">/</span>
                    <span className="font-mono text-xs text-token-muted uppercase tracking-wider">
                      {item.date}
                    </span>
                    {item.speakerOrAuthor && (
                      <>
                        <span className="hidden md:inline text-token-muted/40 font-mono text-xs">/</span>
                        <span className="hidden md:inline font-sans text-xs text-token-secondary font-medium truncate max-w-md">
                          {item.speakerOrAuthor}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Right: Sleek Diagonal Arrow with Label on Hover */}
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-token-muted group-hover:text-token-accent transition-colors shrink-0">
                    <span className="hidden sm:inline opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                      Read Bulletin
                    </span>
                    <div className="w-7 h-7 rounded-none border border-token-subtle group-hover:border-token-accent group-hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-all duration-200">
                      <ArrowUpRight className="w-3.5 h-3.5 text-token-primary group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>

                {/* Title: 100% Left-Aligned Across Every Single Row */}
                <h3 className="font-serif text-lg sm:text-xl md:text-2xl font-normal text-token-primary group-hover:text-token-accent transition-colors leading-snug">
                  {item.title}
                </h3>

                {/* Summary Description */}
                <p className="font-sans text-xs sm:text-sm text-token-muted mt-2 font-normal leading-relaxed line-clamp-2 max-w-4xl">
                  {item.summary}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* View All News CTA */}
        <div className="mt-10 text-center">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 px-6 py-3 border border-token-subtle bg-surface-elevated text-token-primary hover:border-token-accent hover:text-token-accent text-xs font-bold uppercase tracking-widest transition-colors focus-ring"
          >
            View All Department News & Bulletins →
          </Link>
        </div>
      </div>
    </section>
  );
}
