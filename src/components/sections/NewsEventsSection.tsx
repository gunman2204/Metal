"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { NEWS_DATA } from "@/content/news";

export function NewsEventsSection() {
  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "bg-[var(--color-brand-copper)] text-white";
      case "EVENT":
        return "bg-[#15212A] text-white";
      case "ACHIEVEMENT":
        return "bg-[var(--color-brand-amber)] text-[#0B141B]";
      default:
        return "bg-surface-sunken text-token-primary";
    }
  };

  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header telemetry and title (Slide 11) */}
        <Reveal className="mb-12 sm:mb-16">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
            LATEST BULLETINS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary">
            News & Events
          </h2>
          <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-2xl font-normal leading-relaxed">
            Achievements, seminars, research updates and department announcements.
          </p>
        </Reveal>

        {/* Editorial Rows (Slide 11) */}
        <div className="border-t border-token-subtle divide-y divide-token-subtle">
          {NEWS_DATA.slice(0, 4).map((item, idx) => (
            <Reveal key={item.id} index={idx}>
              <Link
                href={item.link || "/news"}
                className="group py-7 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-200 hover:bg-surface-elevated/80 px-4 -mx-4 rounded-none focus-ring"
              >
                {/* Left: Type Badge + Title */}
                <div className="flex items-start sm:items-center gap-4 sm:gap-6 flex-1">
                  <span
                    className={`font-sans text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 shrink-0 ${getBadgeClass(
                      item.type
                    )}`}
                  >
                    {item.type}
                  </span>
                  <div>
                    <h3 className="font-sans text-base sm:text-lg font-bold text-token-primary group-hover:text-token-accent transition-transform duration-300 group-hover:translate-x-1.5">
                      {item.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-muted mt-1 font-normal line-clamp-1">
                      {item.summary}
                    </p>
                  </div>
                </div>

                {/* Right: Date / Meta & Arrow */}
                <div className="flex items-center justify-between md:justify-end gap-6 pl-14 md:pl-0 shrink-0">
                  <span className="font-mono text-xs text-token-muted tracking-wider">
                    {item.date}
                  </span>
                  <div className="w-8 h-8 rounded-none border border-token-subtle group-hover:border-token-accent group-hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4 text-token-primary group-hover:text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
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

