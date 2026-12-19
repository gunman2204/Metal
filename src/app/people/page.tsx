import React from "react";
import { PeopleSection } from "@/components/sections/PeopleSection";
import { getFacultyMembers, getPublicScholars } from "@/lib/cms";

export const revalidate = 60;

export const metadata = {
  title: "People Directory | Faculty, Research Scholars & Staff",
  description:
    "Directory of faculty, doctoral researchers, and technical staff in the Department of Metallurgical & Materials Engineering at IIT Kharagpur.",
};

export default async function PeoplePage() {
  const [members, scholars] = await Promise.all([
    getFacultyMembers(),
    getPublicScholars(),
  ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen">
      {/* -----------------------------------------------------------------
          PAGE HEADER (Shade 1: Pure White Base)
          ----------------------------------------------------------------- */}
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-2">
            DEPARTMENT DIRECTORY
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-white leading-tight">
            Our Faculty & Researchers
          </h1>
          <p className="font-sans text-sm sm:text-base text-slate-300 mt-2.5 max-w-2xl font-light leading-relaxed">
            The distinguished educators, principal investigators, doctoral scholars, and laboratory engineers shaping the frontiers of metallurgical and materials engineering.
          </p>
        </div>
      </section>

      {/* -----------------------------------------------------------------
          DIRECTORY CONTROLS & GRID (Shade 2: Contrasting Slate Band)
          ----------------------------------------------------------------- */}
      <PeopleSection isFullPage={true} members={members} scholars={scholars} />
    </main>
  );
}
