"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { MOTION } from "@/motion/tokens";

interface ParallaxMediaProps {
  children: React.ReactNode;
  className?: string;
  from?: string;
  to?: string;
}

export function ParallaxMedia({
  children,
  className = "",
  from = MOTION.parallax.from,
  to = MOTION.parallax.to,
}: ParallaxMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [from, to]);

  if (shouldReduceMotion) {
    return (
      <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        style={{ y }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

