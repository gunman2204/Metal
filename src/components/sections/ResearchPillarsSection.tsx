"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import type { ResearchArea } from "@/types";

interface ResearchPillarsSectionProps {
  pillars?: ResearchArea[];
}

export function ResearchPillarsSection({
  pillars = [],
}: ResearchPillarsSectionProps) {
  return (
    <section className="theme-dark bg-[#0B141B] text-white py-20 sm:py-28 border-b border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Telemetry & Heading (Slide 6) */}
        <Reveal className="mb-10 sm:mb-14">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            RESEARCH PILLARS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-5.5xl font-normal tracking-tight text-white leading-[1.15]">
            Research that shapes
            <br />
            what comes next.
          </h2>
        </Reveal>

        {/* Hero Microstructural Graphic / Banner */}
        <Reveal delay={0.1} className="mb-12 sm:mb-16">
          <div className="relative aspect-[21/9] sm:aspect-[24/8] w-full overflow-hidden border border-white/15 bg-[#15212A] shadow-xl">
            <Image
              src="/media/ebsd-orientation.jpg"
              alt="EBSD grain boundary orientation map in polycrystalline alloy"
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B141B]/90 via-[#0B141B]/30 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 right-4 font-mono text-[11px] text-white/70 uppercase tracking-widest">
              Electron Backscatter Diffraction (EBSD) Inverse Pole Figure
            </div>
          </div>
        </Reveal>

        {/* 3 Research Pillars Horizontal Grid (Slide 6) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar, idx) => (
            <Reveal
              key={pillar.id}
              index={idx}
              className="h-full"
            >
              <Link
                href={`/research#${pillar.slug}`}
                className="group block h-full p-6 sm:p-8 bg-[#15212A] border-t-2 border-[var(--color-brand-copper)] border-x border-b border-white/10 hover:border-white/30 transition-all duration-300 focus-ring"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-sm font-bold text-[var(--color-brand-amber)] tracking-widest">
                    {pillar.number}
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-white/50 group-hover:text-[var(--color-brand-amber)] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                </div>

                <h3 className="font-sans text-lg sm:text-xl font-bold uppercase tracking-[0.08em] text-white transition-transform duration-300 group-hover:translate-x-1">
                  {pillar.title}
                </h3>

                <p className="font-sans text-xs sm:text-sm font-medium text-[var(--color-brand-amber)] mt-1 tracking-wide">
                  {pillar.tagline}
                </p>

                <p className="font-sans text-xs sm:text-sm text-white/70 mt-3 line-clamp-3 font-normal leading-relaxed">
                  {pillar.description}
                </p>

                <div className="mt-6 pt-4 border-t border-white/10 text-xs font-semibold uppercase tracking-wider text-white/60 group-hover:text-white transition-colors">
                  Explore Pillar Details →
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

