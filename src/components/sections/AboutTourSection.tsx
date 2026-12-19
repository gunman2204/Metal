"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { VideoModal } from "@/components/media/VideoModal";
import type { MediaItem } from "@/types";

interface AboutTourSectionProps {
  legacyImage?: string;
  mediaItems?: MediaItem[];
}

export function AboutTourSection({
  legacyImage = "/media/legacy-foundry.jpg",
  mediaItems = [],
}: AboutTourSectionProps) {
  const primaryTour = mediaItems[0];

  return (
    <section className="theme-light bg-surface-base text-token-primary py-16 sm:py-24 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column (6 cols): Concise About & Legacy Narrative + Explore About CTA */}
          <Reveal className="lg:col-span-6 space-y-6">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2.5">
                OUR STORY · EST. 1954
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-[-0.015em] text-token-primary leading-[1.12]">
                Seven decades of metallurgical discovery.
              </h2>
              <p className="font-sans text-sm sm:text-base text-token-secondary mt-4 leading-relaxed">
                Founded at IIT Kharagpur in 1954, the Department of Metallurgical
                and Materials Engineering unites foundational thermodynamics and
                physical metallurgy with frontier additive manufacturing, energy
                materials, and computational alloy design.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 border-y border-token-subtle py-4">
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  1954
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  Established
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  30+
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  Research Faculty
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-token-primary block">
                  8+
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-token-muted">
                  National Labs
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button href="/about" variant="primary" withArrow size="md">
                Explore About Us
              </Button>
              <Link
                href="/facilities"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-token-accent hover:underline"
              >
                Explore Laboratories <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>

          {/* Right Column (6 cols): Interactive Department Tour Video & Heritage Archive */}
          <Reveal delay={0.12} className="lg:col-span-6 space-y-4">
            <VideoModal
              title={primaryTour?.title ?? "Department & Laboratory Virtual Tour"}
              poster={
                primaryTour?.poster ??
                primaryTour?.src ??
                "/media/lab-tour.jpg"
              }
              youtubeId={primaryTour?.youtubeId ?? "vBfnZ4s99Kk"}
              caption={
                primaryTour?.caption ??
                "Watch our virtual tour across electron microscopy, thermo-mechanical simulation, and cleanroom labs."
              }
              className="border border-token-subtle shadow-md"
            />

            <div className="flex items-center gap-4 p-3.5 bg-surface-elevated border border-token-subtle">
              <div className="relative w-20 h-14 overflow-hidden shrink-0 border border-token-subtle bg-black/5">
                <Image
                  src={legacyImage || "/media/legacy-foundry.jpg"}
                  alt="Department metallurgical foundry archive"
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-token-accent block">
                  HERITAGE ARCHIVE
                </span>
                <p className="text-xs text-token-secondary line-clamp-2 mt-0.5">
                  Shaping India’s steel, aerospace, and advanced materials ecosystem since our founding at Hijli.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
