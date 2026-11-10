"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE, MOTION } from "@/motion/tokens";

interface MaskedHeadlineProps {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  lineClassName?: string;
  accentIndices?: number[];
  accentWords?: string[];
}

export function MaskedHeadline({
  lines,
  as: Tag = "h1",
  className = "",
  lineClassName = "",
  accentIndices = [],
  accentWords = [],
}: MaskedHeadlineProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Tag className={className}>
      {lines.map((line, idx) => {
        const isAccentLine = accentIndices.includes(idx);
        
        // Helper to highlight specific words within a line
        const renderWords = (text: string) => {
          if (!accentWords.length) return text;
          const words = text.split(" ");
          return words.map((word, wIdx) => {
            const cleanWord = word.replace(/[^a-zA-Z0-9]/g, "");
            const isAccent = accentWords.includes(cleanWord);
            return (
              <span
                key={wIdx}
                className={isAccent ? "text-token-accent italic" : ""}
              >
                {word}
                {wIdx < words.length - 1 ? " " : ""}
              </span>
            );
          });
        };

        if (shouldReduceMotion) {
          return (
            <span
              key={idx}
              className={`block ${lineClassName} ${
                isAccentLine ? "text-token-accent italic" : ""
              }`}
            >
              {renderWords(line)}
            </span>
          );
        }

        return (
          <span
            key={idx}
            className="block overflow-hidden pb-1"
          >
            <motion.span
              className={`block ${lineClassName} ${
                isAccentLine ? "text-token-accent italic" : ""
              }`}
              initial={{ y: MOTION.heroMask.offsetY }}
              animate={{ y: "0%" }}
              transition={{
                duration: MOTION.heroMask.duration,
                delay:
                  MOTION.heroMask.lineDelay + idx * MOTION.heroMask.lineStagger,
                ease: EASE,
              }}
            >
              {renderWords(line)}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

