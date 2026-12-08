"use client";

import React from "react";
import Image from "next/image";
import { Reveal } from "@/motion/Reveal";
import { ParallaxMedia } from "@/motion/ParallaxMedia";
import { Button } from "@/components/ui/Button";

interface FacilitiesSectionProps {
  bannerImage?: string;
}

export function FacilitiesSection({
  bannerImage = "/media/facilities-advanced.jpg",
}: FacilitiesSectionProps) {
  return (
    <section className="relative min-h-[80vh] flex flex-col justify-between theme-dark bg-[#0B141B] text-white py-20 sm:py-28 overflow-hidden border-b border-white/10">
      {/* Background Photographic Layer with Parallax */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ParallaxMedia className="w-full h-full">
          <div className="relative w-full h-[120%] -top-[10%]">
            <Image
              src={bannerImage || "/media/facilities-advanced.jpg"}
              alt="Advanced materials characterization and testing facility"
              fill
              className="object-cover object-center opacity-65 contrast-110"
              sizes="100vw"
            />
          </div>
        </ParallaxMedia>

        {/* Cinematic Charcoal Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B141B]/95 via-[#0B141B]/80 to-[#0B141B]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B141B] via-transparent to-[#0B141B]/70" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto">
        <div className="max-w-2xl">
          <Reveal className="space-y-6">
            <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block">
              FACILITIES & LABORATORIES
            </span>

            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.02em] text-white leading-[1.08]">
              Inside the
              <br />
              science.
            </h2>

            <p className="font-sans text-base sm:text-lg text-white/80 font-light leading-relaxed">
              Explore characterization, testing, processing and specialized research facilities equipped for atomic-resolution imaging, extreme thermo-mechanical physical simulation, and advanced materials synthesis.
            </p>

            <div className="pt-4">
              <Button href="/facilities" variant="primary" withArrow size="lg">
                Explore Facilities
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

