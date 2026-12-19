"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EASE, MOTION } from "@/motion/tokens";
import { MaskedHeadline } from "@/motion/MaskedHeadline";
import { Button } from "@/components/ui/Button";
import { AnnouncementRibbon } from "@/components/sections/AnnouncementRibbon";
import type { HeroSlide, SiteAnnouncement } from "@/types";

interface HeroSectionProps {
  heroImage?: string;
  heroSubtitle?: string;
  heroSlides?: HeroSlide[];
  announcements?: SiteAnnouncement[];
}

const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "building",
    image: "/media/building_image.jpeg",
    eyebrow: "DEPARTMENT BUILDING",
    caption: "Department of Metallurgical & Materials Engineering, IIT Kharagpur",
  },
  {
    id: "foundry",
    image: "/media/hero-molten.jpg",
    eyebrow: "PROCESS METALLURGY",
    caption: "High-Temperature Alloys, Melting & Primary Synthesis",
  },
  {
    id: "characterization",
    image: "/media/facilities-advanced.jpg",
    eyebrow: "ELECTRON MICROSCOPY",
    caption: "FEG-TEM, SEM-EBSD & Atomic-Scale Materials Characterization",
  },
  {
    id: "microstructure",
    image: "/media/microstructure-sem.jpg",
    eyebrow: "MATERIALS SCIENCE",
    caption: "Phase Transformations & Advanced Structural Alloys",
  },
];

export function HeroSection({
  heroImage,
  heroSubtitle,
  heroSlides,
  announcements,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const slides = useMemo<HeroSlide[]>(() => {
    const configured = (heroSlides ?? []).filter((s) => s.image?.trim());
    if (configured.length > 0) return configured;

    const list = [...DEFAULT_HERO_SLIDES];
    if (
      heroImage &&
      heroImage.trim() &&
      !list.some((s) => s.image === heroImage.trim())
    ) {
      list.unshift({
        id: "primary-hero",
        image: heroImage.trim(),
        eyebrow: "METALLURGY · IIT KGP",
        caption: "Advancing Metals, Alloys & Frontier Materials Since 1954",
      });
    }
    return list;
  }, [heroSlides, heroImage]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused || shouldReduceMotion) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, paused, shouldReduceMotion]);

  const activeSlide = slides[currentIndex % slides.length];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative min-h-[92vh] sm:min-h-screen w-full flex flex-col justify-between overflow-hidden theme-dark bg-[#0B141B] text-white pt-28 pb-10 sm:pt-36 sm:pb-14"
    >
      {/* Multi-Image Carousel Backdrop */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id + activeSlide.image}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.image}
              alt={activeSlide.caption || "IIT Kharagpur Metallurgical & Materials Engineering"}
              fill
              priority
              className="object-cover object-center brightness-75 contrast-105"
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Gradient Overlays for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B141B]/95 via-[#0B141B]/72 to-[#0B141B]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B141B] via-transparent to-[#0B141B]/60" />
      </div>

      {/* Editable Current News / Admissions Side Rectangular Ribbon (Top-Right Edge) */}
      <AnnouncementRibbon announcements={announcements} />

      {/* Main Hero Copy */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto py-8 sm:py-12">
        <div className="max-w-3xl">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.6,
              delay: MOTION.entrance.telemetry,
              ease: EASE,
            }}
            className="mb-4 sm:mb-6"
          >
            <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[var(--color-brand-amber)]">
              IIT KHARAGPUR · EST. 1954
            </span>
          </motion.div>

          <MaskedHeadline
            lines={["Engineering", "the materials", "of tomorrow."]}
            as="h1"
            className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.02em] leading-[1.08] text-white"
            accentWords={["materials", "tomorrow."]}
          />

          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: MOTION.entrance.subDistance }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: MOTION.entrance.sub,
              ease: EASE,
            }}
            className="mt-6 sm:mt-8 max-w-xl"
          >
            <p className="font-sans text-base sm:text-lg md:text-xl font-light text-white/90 leading-relaxed">
              Research. Education. Discovery.
              <br />
              <span className="text-white/75">
                {heroSubtitle ||
                  "Department of Metallurgical & Materials Engineering."}
              </span>
            </p>
          </motion.div>

          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: MOTION.entrance.subDistance }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: MOTION.entrance.ctas,
              ease: EASE,
            }}
            className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4"
          >
            <Button href="/research" variant="primary" withArrow size="lg">
              Explore Research
            </Button>
            <Button
              href="/about"
              variant="outline"
              withArrow
              size="lg"
              className="border-white/30 text-white hover:bg-white/10 hover:border-white"
            >
              About Department
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Carousel Controls & Slide Caption Strip */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {activeSlide.eyebrow && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-white/10 border border-white/20 text-amber-300 shrink-0">
              {activeSlide.eyebrow}
            </span>
          )}
          <p className="font-sans text-xs sm:text-sm text-white/80 truncate">
            {activeSlide.caption}
          </p>
        </div>

        {slides.length > 1 && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                setCurrentIndex(
                  (prev) => (prev - 1 + slides.length) % slides.length
                )
              }
              aria-label="Previous hero slide"
              className="p-2 border border-white/25 bg-black/30 hover:bg-white/15 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id + idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View slide ${idx + 1}: ${s.caption || s.id}`}
                  className={`h-1.5 transition-all cursor-pointer ${
                    idx === currentIndex % slides.length
                      ? "w-7 bg-amber-400"
                      : "w-2 bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setCurrentIndex((prev) => (prev + 1) % slides.length)
              }
              aria-label="Next hero slide"
              className="p-2 border border-white/25 bg-black/30 hover:bg-white/15 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
