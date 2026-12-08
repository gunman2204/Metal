"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import type { AcademicProgram } from "@/types";

interface AcademicsSectionProps {
  programs?: AcademicProgram[];
}

export function AcademicsSection({ programs = [] }: AcademicsSectionProps) {
  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header telemetry and title (Slide 8) */}
        <Reveal className="mb-12 sm:mb-16">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
            ACADEMICS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary">
            Academics
          </h2>
          <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-2xl font-normal leading-relaxed">
            Programs, curriculum, courses and academic resources.
          </p>
        </Reveal>

        {/* Academic Degree Rows (Slide 8) */}
        <div className="border-t border-token-subtle divide-y divide-token-subtle">
          {programs.map((program, idx) => (
            <Reveal key={program.id} index={idx}>
              <Link
                href={`/academics#${program.slug}`}
                className="group py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-300 hover:bg-surface-elevated/70 px-4 -mx-4 rounded-none focus-ring"
              >
                {/* Left: Number + Title */}
                <div className="flex items-start sm:items-center gap-6 sm:gap-10">
                  <span className="font-mono text-sm sm:text-base font-bold text-token-accent tracking-widest pt-1 sm:pt-0">
                    {program.code}
                  </span>
                  <div>
                    <h3 className="font-sans text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-[0.06em] text-token-primary transition-transform duration-300 group-hover:translate-x-2">
                      {program.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-muted mt-1 font-normal">
                      {program.description.slice(0, 110)}...
                    </p>
                  </div>
                </div>

                {/* Right: Subtitle & Arrow */}
                <div className="flex items-center justify-between md:justify-end gap-6 pl-14 md:pl-0">
                  <span className="font-sans text-xs sm:text-sm text-token-secondary group-hover:text-token-primary transition-colors text-right">
                    {program.duration}
                  </span>
                  <div className="w-10 h-10 rounded-none border border-token-subtle group-hover:border-token-accent group-hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-all duration-300">
                    <ArrowUpRight className="w-5 h-5 text-token-primary group-hover:text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

