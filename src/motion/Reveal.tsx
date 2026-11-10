"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE, MOTION } from "@/motion/tokens";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  index?: number;
  className?: string;
  y?: number;
  duration?: number;
}

export function Reveal({
  children,
  delay = 0,
  index = 0,
  className = "",
  y = MOTION.reveal.y,
  duration = MOTION.reveal.duration,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const calculatedDelay = delay + index * MOTION.reveal.stagger;

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: MOTION.reveal.viewport.once,
        amount: MOTION.reveal.viewport.amount,
      }}
      transition={{
        duration,
        delay: calculatedDelay,
        ease: EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

