"use client";

import React from "react";
import { Marquee } from "@/motion/Marquee";

export function MarqueeSection() {
  const domains = [
    "ADVANCED ALLOY DESIGN",
    "HIGH-ENTROPY MATERIALS",
    "ATOMIC-SCALE TRANSMISSION ELECTRON MICROSCOPY",
    "DECARBONIZED HYDROGEN METALLURGY",
    "SOLID-STATE BATTERY ELECTROLYTES",
    "LASER ADDITIVE MANUFACTURING",
    "THERMO-MECHANICAL GLEEBLE SIMULATION",
    "COMPUTATIONAL MATERIALS SCIENCE & DFT",
  ];

  return (
    <section className="bg-surface-elevated py-6 border-b border-token-subtle overflow-hidden">
      <Marquee items={domains} />
    </section>
  );
}

