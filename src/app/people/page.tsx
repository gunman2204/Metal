import React from "react";
import { PeopleSection } from "@/components/sections/PeopleSection";

export const metadata = {
  title: "People Directory | Faculty, Research Scholars & Staff",
  description:
    "Directory of faculty, doctoral researchers, and technical staff in the Department of Metallurgical & Materials Engineering at IIT Kharagpur.",
};

export default function PeoplePage() {
  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
        <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
          DEPARTMENT DIRECTORY
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary leading-tight">
          Our Faculty & Researchers
        </h1>
        <p className="font-sans text-sm sm:text-base text-token-muted mt-2 max-w-2xl font-normal leading-relaxed">
          The distinguished educators, principal investigators, doctoral scholars, and laboratory engineers shaping the frontiers of metallurgical and materials engineering.
        </p>
      </div>

      {/* Directory Component with Filter Tabs and Search */}
      <PeopleSection isFullPage={true} />
    </main>
  );
}
