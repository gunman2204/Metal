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
  return (
    <section className="theme-light bg-surface-base text-token-primary py-16 sm:py-24 border-b border-slate-200">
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

            <div className="grid grid-cols-3 gap-4 py-4 bg-white border border-slate-200 shadow-xs px-4 border-l-4 border-l-[var(--color-brand-copper)]">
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

            <div className="flex items-center gap-3.5 p-3 bg-white border border-slate-200">
              <div className="relative w-20 h-14 overflow-hidden shrink-0 border border-slate-200">
                <Image
                  src={legacyImage || "/media/legacy-foundry.jpg"}
                  alt="MME IIT Kharagpur Heritage Foundry"
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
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

          {/* Right Column (7 cols): Minimal Title-Only News & Notices */}
          <Reveal
            delay={0.1}
            className="lg:col-span-7 bg-white border border-slate-200 border-t-4 border-t-[var(--color-brand-copper)] shadow-sm p-6 sm:p-8"
          >
            <div className="flex items-end justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <span className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-token-accent block mb-1">
                  NOTICES & BULLETINS
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-slate-900">
                  News & Events
                </h3>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-token-accent hover:underline shrink-0"
              >
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {newsItems.slice(0, 5).map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="group flex items-start justify-between gap-4 py-4 sm:py-5 -mx-2 px-2 hover:bg-slate-50 transition-colors"
                >
                  <h4 className="font-serif text-base sm:text-lg text-slate-900 group-hover:text-token-accent transition-colors leading-snug line-clamp-2">
                    {item.title}
                  </h4>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-token-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                </Link>
              ))}

              {newsItems.length === 0 && (
                <p className="py-10 text-sm text-slate-500 text-center">
                  No recent notices published.
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
