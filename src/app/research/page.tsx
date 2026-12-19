import React from "react";
import {
  getNotablePublications,
  getResearchAreas,
  getSponsoredProjects,
} from "@/lib/cms";
import { ResearchTabbedContent } from "@/components/research/ResearchTabbedContent";

export const revalidate = 60;

export const metadata = {
  title: "Research Pillars, Projects & Publications | MME IIT Kharagpur",
  description:
    "Explore cutting-edge research in physical metallurgy, energy storage materials, additive manufacturing, and sponsored industrial projects at IIT Kharagpur.",
};

export default async function ResearchPage() {
  const [researchPillars, sponsoredProjects, notablePublications] =
    await Promise.all([
      getResearchAreas(),
      getSponsoredProjects(),
      getNotablePublications(),
    ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            RESEARCH THRUSTS
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
            Pioneering the Science of Advanced Materials.
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-4 max-w-3xl font-light leading-relaxed">
            From atomic-level defect physics to large-scale metallurgical manufacturing, our laboratories address critical challenges in aerospace, clean energy, defense, and sustainability.
          </p>
        </div>
      </section>

      <ResearchTabbedContent
        pillars={researchPillars}
        projects={sponsoredProjects}
        publications={notablePublications}
      />
    </main>
  );
}
