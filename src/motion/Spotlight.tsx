"use client";

import React, { useState, useEffect } from "react";
import { motion, useSpring, useMotionValue, useReducedMotion } from "motion/react";
import { MOTION } from "@/motion/tokens";

interface SpotlightProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export function Spotlight({
  children,
  className = "",
  intensity = 0.15,
}: SpotlightProps) {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = {
    stiffness: MOTION.spotlight.stiffness,
    damping: MOTION.spotlight.damping,
    mass: MOTION.spotlight.mass,
  };

  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Only enable on devices that actually support fine hover pointers
    const match = window.matchMedia("(hover: hover) and (pointer: fine)");
    setIsFinePointer(match.matches);

    const handler = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    match.addEventListener("change", handler);
    return () => match.removeEventListener("change", handler);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  if (!isFinePointer || shouldReduceMotion) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
    >
      {children}
      {isHovered && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-inherit transition-opacity duration-300"
          style={{
            background: `radial-gradient(450px circle at ${smoothX.get()}px ${smoothY.get()}px, rgba(199, 91, 43, ${intensity}), transparent 80%)`,
          }}
          animate={{ opacity: isHovered ? 1 : 0 }}
        />
      )}
    </div>
  );
}

