"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { Button } from "@/components/ui/Button";
import type { NewsItem } from "@/types";

interface AboutNewsSectionProps {
  legacyImage?: string;
  newsItems?: NewsItem[];
}

export function AboutNewsSection({
  legacyImage = "/media/legacy-foundry.jpg",
  newsItems = [],
}: AboutNewsSectionProps) {
  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "border-[var(--color-brand-copper)]/45 text-[var(--color-brand-copper)] bg-[var(--color-brand-copper)]/10";
      case "EVENT":
        return "border-slate-500/35 text-slate-700 bg-slate-100";
      case "ACHIEVEMENT":
        return "border-amber-600/45 text-amber-800 bg-amber-50";
      default:
        return "border-token-subtle text-token-primary bg-surface-sunken";
    }
  };

  return (
    <section className="theme-light bg-surface-base text-token-primary py-16 sm:py-24 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (5 cols): About Department & Heritage */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2.5">
                ABOUT THE DEPARTMENT · EST. 1954
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-token-primary leading-[1.12]">
                Seven decades of metallurgical discovery.
              </h2>
              <p className="font-sans text-sm sm:text-base text-token-secondary mt-4 leading-relaxed">
                Established at IIT Kharagpur in 1954, the Department of
                Metallurgical & Materials Engineering pioneers foundational
                alloy design, high-temperature process engineering, electron
                microscopy, and sustainable materials science.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-y border-token-subtle py-4">
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  1954
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  Founded
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  30+
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  Faculty
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  8+
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  Research Labs
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 bg-surface-elevated border border-token-subtle">
              <div className="relative w-20 h-14 overflow-hidden shrink-0 border border-token-subtle">
                <Image
                  src={legacyImage || "/media/legacy-foundry.jpg"}
                  alt="MME IIT Kharagpur Heritage Foundry"
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <p className="text-xs text-token-secondary leading-relaxed line-clamp-2">
                Shaping India’s steel, aerospace, and advanced energy materials
                leaders across seven decades.
              </p>
            </div>

            <div className="pt-1">
              <Button href="/about" variant="primary" withArrow size="md">
                Explore About Us
              </Button>
            </div>
          </Reveal>

          {/* Right Column (7 cols): Latest News & Events */}
          <Reveal delay={0.1} className="lg:col-span-7 bg-surface-elevated border border-token-subtle p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-token-subtle">
              <div>
                <span className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-token-accent block mb-1">
                  LATEST BULLETINS
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
                  News & Events
                </h3>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-token-accent hover:underline self-start sm:self-auto"
              >
                View All Bulletins <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-token-subtle">
              {newsItems.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="group block py-4 hover:bg-surface-base/70 -mx-2 px-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border shrink-0 ${getBadgeClass(
                          item.type
                        )}`}
                      >
                        {item.type}
                      </span>
                      <span className="font-mono text-[11px] text-token-muted truncate">
                        {item.date}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-token-muted group-hover:text-token-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </div>

                  <h4 className="font-serif text-base sm:text-lg text-token-primary group-hover:text-token-accent transition-colors leading-snug line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="font-sans text-xs text-token-muted mt-1 line-clamp-1">
                    {item.summary}
                  </p>
                </Link>
              ))}

              {newsItems.length === 0 && (
                <p className="py-8 text-sm text-token-muted text-center">
                  No recent bulletins published.
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
