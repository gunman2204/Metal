"use client";

import React from "react";
import { MOTION } from "@/motion/tokens";

interface MarqueeProps {
  items: string[];
  separator?: string;
  className?: string;
  seconds?: number;
}

export function Marquee({
  items,
  separator = "•",
  className = "",
  seconds = MOTION.marquee.seconds,
}: MarqueeProps) {
  return (
    <div
      className={`relative w-full overflow-hidden whitespace-nowrap border-y border-token-subtle bg-surface-elevated py-4 group ${className}`}
      role="region"
      aria-label="Department Research Themes"
    >
      <div
        className="flex w-fit marquee-track group-hover:[animation-play-state:paused]"
        style={{
          animationDuration: `${seconds}s`,
        }}
      >
        {/* Sequence 1 */}
        <div className="flex items-center space-x-6 px-3">
          {items.map((item, idx) => (
            <React.Fragment key={`seq1-${idx}`}>
              <span className="font-sans text-xs md:text-sm font-semibold tracking-[0.18em] uppercase text-token-primary">
                {item}
              </span>
              <span
                className="text-token-accent text-xs"
                aria-hidden="true"
              >
                {separator}
              </span>
            </React.Fragment>
          ))}
        </div>

        {/* Sequence 2 - exact duplicate marked aria-hidden */}
        <div
          className="flex items-center space-x-6 px-3"
          aria-hidden="true"
        >
          {items.map((item, idx) => (
            <React.Fragment key={`seq2-${idx}`}>
              <span className="font-sans text-xs md:text-sm font-semibold tracking-[0.18em] uppercase text-token-primary">
                {item}
              </span>
              <span
                className="text-token-accent text-xs"
                aria-hidden="true"
              >
                {separator}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

