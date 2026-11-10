"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { VideoModal } from "@/components/media/VideoModal";

export function VideoMediaSection() {
  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header telemetry and title (Slide 10) */}
        <Reveal className="mb-12 sm:mb-16">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
            MEDIA & TOURS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary">
            See research in motion.
          </h2>
          <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-2xl font-normal leading-relaxed">
            Curated tours, interviews and equipment demonstrations, playable on demand.
          </p>
        </Reveal>

        {/* Video Grid Layout (Slide 10) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Large Video Player (8 cols) */}
          <Reveal className="lg:col-span-8">
            <VideoModal
              title="Department Lab Tour"
              poster="/media/lab-tour.jpg"
              youtubeId="vBfnZ4s99Kk"
              caption="Walk through the advanced characterization laboratories, high-temperature synthesis units, and cleanrooms."
              className="border border-token-subtle shadow-md"
            />
          </Reveal>

          {/* Secondary Video Cards (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Reveal delay={0.1}>
              <a
                href="https://www.youtube.com/watch?v=vBfnZ4s99Kk"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-6 sm:p-7 bg-surface-elevated border border-token-subtle hover:border-token-accent transition-all duration-300 focus-ring shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-token-accent">
                    CAMPUS TOUR
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-token-muted group-hover:text-token-accent transition-colors" />
                </div>
                <h3 className="font-sans text-base sm:text-lg font-bold text-token-primary group-hover:text-token-accent transition-colors">
                  Watch the IIT KGP Campus Tour
                </h3>
                <p className="font-sans text-xs sm:text-sm text-token-muted mt-2 leading-relaxed">
                  Experience the historic 2,100-acre green campus, iconic Nehru Museum, and student tech culture.
                </p>
              </a>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="p-6 sm:p-7 bg-surface-elevated border border-token-subtle space-y-2 shadow-sm">
                <span className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-token-accent block">
                  RESEARCH DEMONSTRATION
                </span>
                <h3 className="font-sans text-base sm:text-lg font-bold text-token-primary">
                  In-Situ Thermo-Mechanical Simulation
                </h3>
                <p className="font-sans text-xs sm:text-sm text-token-muted leading-relaxed">
                  Real-time recording of dynamic recrystallization and rapid thermal cycling on the Gleeble 3800.
                </p>
                <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-token-accent pt-2">
                  Archived Technical Reel
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

