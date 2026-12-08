"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { EASE, MOTION } from "@/motion/tokens";
import { MaskedHeadline } from "@/motion/MaskedHeadline";
import { ParallaxMedia } from "@/motion/ParallaxMedia";
import { Button } from "@/components/ui/Button";

interface HeroSectionProps {
  heroImage?: string;
  heroSubtitle?: string;
}

export function HeroSection({
  heroImage = "/media/hero-molten.jpg",
  heroSubtitle,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden theme-dark bg-[#0B141B] text-white pt-28 pb-12 sm:pt-36 sm:pb-16">
      {/* Background Media with Parallax and Entrance Zoom */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ParallaxMedia className="w-full h-full">
          <motion.div
            initial={shouldReduceMotion ? { scale: 1.08 } : { scale: MOTION.imageZoom.from }}
            animate={{ scale: MOTION.imageZoom.to }}
            transition={{
              duration: MOTION.imageZoom.duration,
              ease: EASE,
            }}
            className="relative w-full h-[120%] -top-[10%]"
          >
            <Image
              src={heroImage || "/media/hero-molten.jpg"}
              alt="Molten metal pouring in metallurgical research foundry"
              fill
              priority
              className="object-cover object-center brightness-75 contrast-110"
              sizes="100vw"
            />
          </motion.div>
        </ParallaxMedia>

        {/* Cinematic Gradient Overlays to preserve high contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B141B]/95 via-[#0B141B]/75 to-[#0B141B]/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B141B] via-transparent to-[#0B141B]/60" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto py-12">
        <div className="max-w-3xl">
          {/* Eyebrow / Telemetry (Slide 2: 01 / HOME) */}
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

          {/* Masked Headline Lines (Slide 2: "Engineering the materials of tomorrow.") */}
          <MaskedHeadline
            lines={["Engineering", "the materials", "of tomorrow."]}
            as="h1"
            className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.02em] leading-[1.08] text-white"
            accentWords={["materials", "tomorrow."]}
          />

          {/* Subheading / Description (Fade & Rise 18px) */}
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
              <span className="text-white/70">
                {heroSubtitle || "Department of Metallurgical & Materials Engineering."}
              </span>
            </p>
          </motion.div>

          {/* Action CTAs (Slide 2: EXPLORE RESEARCH ↗, DISCOVER THE DEPARTMENT ↗) */}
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
              Discover The Department
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Hero Bottom Institutional Bar */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full border-t border-white/15 pt-4 flex items-center justify-between text-xs font-mono tracking-widest text-white/60">
        <span>ESTABLISHED 1954 · IIT KHARAGPUR</span>
        <span className="hidden sm:inline">DEPT. OF METALLURGICAL & MATERIALS ENGINEERING</span>
      </div>
    </section>
  );
}

