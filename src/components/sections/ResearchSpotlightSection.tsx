"use client";

import React from "react";
import Image from "next/image";
import { Reveal } from "@/motion/Reveal";
import { Spotlight } from "@/motion/Spotlight";
import { Button } from "@/components/ui/Button";

interface ResearchSpotlightSectionProps {
  spotlightImage?: string;
}

export function ResearchSpotlightSection({
  spotlightImage = "/media/research-spotlight.jpg",
}: ResearchSpotlightSectionProps) {
  return (
    <section className="theme-dark bg-[#0B141B] text-white py-20 sm:py-28 border-b border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Telemetry */}
        <div className="mb-6">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)]">
            RESEARCH SPOTLIGHT
          </span>
        </div>

        {/* 2-Column Split: Editorial Heading & Lead + Large Photographic Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column (5 cols) */}
          <Reveal className="lg:col-span-5 space-y-6">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-5.5xl font-normal tracking-tight text-white leading-[1.12]">
              Small structures.
              <br />
              <span className="italic text-[var(--color-brand-amber)]">
                Extraordinary
              </span>
              <br />
              possibilities.
            </h2>

            <p className="font-sans text-base sm:text-lg text-white/80 font-light leading-relaxed max-w-lg">
              A photographic introduction to research in materials, alloys, processing and future technologies at the frontier of materials engineering.
            </p>

            <div className="pt-2">
              <Button href="/research" variant="primary" withArrow size="md">
                Discover Research
              </Button>
            </div>
          </Reveal>

          {/* Right Column (7 cols): Immersive Micrograph / Spotlight Frame */}
          <Reveal delay={0.15} className="lg:col-span-7">
            <Spotlight className="group relative border border-white/15 bg-[#15212A] overflow-hidden shadow-2xl">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden">
                <Image
                  src={spotlightImage || "/media/research-spotlight.jpg"}
                  alt="High-resolution scanning electron micrograph of metallic microstructure"
                  fill
                  className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Caption Bar */}
              <div className="p-4 sm:p-5 bg-[#15212A] border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-mono text-white/70 uppercase tracking-widest text-[11px]">
                  FEATURED RESEARCH: MICROSTRUCTURAL IMAGING
                </span>
                <span className="font-sans text-[var(--color-brand-amber)] font-medium text-xs">
                  FEG-SEM Analysis
                </span>
              </div>
            </Spotlight>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

