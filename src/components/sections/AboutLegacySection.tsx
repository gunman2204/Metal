"use client";

import React from "react";
import Image from "next/image";
import { Reveal } from "@/motion/Reveal";
import { Button } from "@/components/ui/Button";

interface AboutLegacySectionProps {
  legacyImage?: string;
}

export function AboutLegacySection({
  legacyImage = "/media/legacy-foundry.jpg",
}: AboutLegacySectionProps) {
  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Telemetry */}
        <div className="mb-6">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent">
            OUR STORY
          </span>
        </div>

        {/* 2-Column Split: Editorial Story + Historic / Foundry Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column (7 cols): Heading & Our Story Narrative */}
          <Reveal className="lg:col-span-7 space-y-6 sm:space-y-8">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary leading-[1.15]">
                A legacy of discovery.
              </h2>
              <p className="font-serif italic text-xl sm:text-2xl text-token-accent mt-3 font-normal leading-snug">
                Since 1954, advancing the science and engineering of metals and materials.
              </p>
            </div>

            <div className="p-6 sm:p-8 bg-surface-elevated border border-token-subtle space-y-3">
              <span className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-token-primary block">
                OUR STORY
              </span>
              <p className="font-sans text-sm sm:text-base text-token-secondary leading-relaxed">
                The department spans classical metallurgy, advanced processing, multi-scale modelling and functional materials research. Established over seven decades ago at the historic Hijli Detention Camp site as the first IIT, the Department of Metallurgical and Materials Engineering has shaped India’s industrial foundation and fostered generations of world-renowned metallurgists.
              </p>
              <div className="pt-2">
                <Button href="/about" variant="primary" withArrow size="md">
                  Read Our History
                </Button>
              </div>
            </div>
          </Reveal>

          {/* Right Column (5 cols): Historic / Foundry Photography */}
          <Reveal delay={0.2} className="lg:col-span-5">
            <div className="relative border border-token-subtle bg-surface-elevated p-2 shadow-md group">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5">
                <Image
                  src={legacyImage || "/media/legacy-foundry.jpg"}
                  alt="Historic metallurgical foundry and casting furnace"
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <p className="text-[11px] font-sans text-token-muted mt-2 text-right tracking-wide">
                Departmental archives · Established 1954
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

