import React from "react";
import Image from "next/image";
import {
  getNotablePublications,
  getResearchAreas,
  getSponsoredProjects,
} from "@/lib/cms";
import { CheckCircle2 } from "lucide-react";

export const revalidate = 60;
import { Button } from "@/components/ui/Button";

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
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          RESEARCH THRUSTS
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          Pioneering the Science of Advanced Materials.
        </h1>
        <p className="font-sans text-lg sm:text-xl text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          From atomic-level defect physics to large-scale metallurgical manufacturing, our laboratories address critical national challenges in aerospace, clean energy transition, defense armor, and sustainable recycling.
        </p>
      </div>

      {/* Research Pillars In Depth */}
      <section id="pillars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 sm:mb-28">
        <div className="space-y-16">
          {researchPillars.map((pillar) => (
            <div
              key={pillar.id}
              id={pillar.slug}
              className="bg-surface-elevated border border-token-subtle overflow-hidden shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                {/* Left/Top Image (5 cols) */}
                <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] w-full bg-black/10">
                  <Image
                    src={pillar.image}
                    alt={pillar.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                  <div className="absolute top-4 left-4 bg-surface-elevated/90 px-3 py-1 font-mono text-xs font-bold text-token-accent border border-token-subtle">
                    PILLAR {pillar.number}
                  </div>
                </div>

                {/* Right Details (7 cols) */}
                <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-token-accent block mb-1">
                      {pillar.tagline}
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal text-token-primary">
                      {pillar.title}
                    </h2>
                  </div>

                  <p className="font-sans text-sm sm:text-base text-token-secondary leading-relaxed">
                    {pillar.description}
                  </p>

                  {/* Key Topics */}
                  <div className="pt-2">
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-token-muted mb-2">
                      Key Research Thrusts:
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-token-secondary">
                      {pillar.topics.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Lead Faculty */}
                  <div className="pt-3 border-t border-token-subtle flex flex-wrap items-center gap-2 text-xs text-token-muted">
                    <span className="font-bold uppercase tracking-wider">Faculty:</span>
                    {pillar.leadFaculty.map((f, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-surface-sunken border border-token-subtle font-medium text-token-primary"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sponsored Research Projects */}
      <section id="projects" className="bg-surface-elevated py-20 border-y border-token-subtle mb-20 sm:mb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              EXTERNAL SPONSORSHIP & FUNDING
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Featured Sponsored Projects
            </h2>
            <p className="font-sans text-token-muted text-base mt-2">
              Transformative research funded by national scientific bodies, aerospace agencies, and core industries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {sponsoredProjects.map((proj) => (
              <div
                key={proj.id}
                className="p-6 sm:p-8 bg-surface-base border border-token-subtle space-y-4 shadow-sm hover:border-token-accent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-surface-elevated border border-token-subtle text-xs font-mono font-bold text-token-accent">
                    {proj.agency}
                  </span>
                  <span className="font-mono text-xs text-token-muted">
                    {proj.duration}
                  </span>
                </div>

                <h3 className="font-sans text-lg font-bold text-token-primary">
                  {proj.title}
                </h3>

                <div className="pt-2 border-t border-token-subtle flex items-center justify-between text-xs text-token-secondary">
                  <span>
                    Grant: <strong className="text-token-primary">{proj.amount}</strong>
                  </span>
                  <span>
                    PI: <strong className="text-token-primary">{proj.investigator}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Notable Publications */}
      <section id="publications" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 sm:mb-28">
        <div className="mb-12">
          <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
            ACADEMIC OUTPUT
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
            Recent High-Impact Publications
          </h2>
          <p className="font-sans text-token-muted text-base mt-2">
            Scholarly articles published in leading international metallurgical and materials science journals.
          </p>
        </div>

        <div className="bg-surface-elevated border border-token-subtle divide-y divide-token-subtle shadow-sm">
          {notablePublications.map((pub) => (
            <div key={pub.id} className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-sans text-base sm:text-lg font-bold text-token-primary">
                  {pub.title}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-token-muted">
                  Authors: {pub.authors} · Journal: <span className="italic">{pub.journal}</span> ({pub.year})
                </p>
              </div>
              {pub.citations && (
                <div className="shrink-0 flex items-center gap-3">
                  <span className="px-3 py-1 bg-surface-sunken border border-token-subtle font-mono text-xs text-token-accent">
                    {pub.citations} Citations
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Industrial Collaborations */}
      <section id="collaborations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="theme-dark bg-[#15212A] text-white p-8 sm:p-12 border border-white/10 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-brand-amber)] block mb-2">
                PARTNERSHIPS
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                Industry & Institutional Collaborations
              </h3>
              <p className="font-sans text-sm sm:text-base text-white/70 mt-3 leading-relaxed">
                We partner with Tata Steel, SAIL, DRDO Naval Labs, ISRO, and global universities on applied materials engineering, joint research, and sponsored student fellowships.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <Button href="/contact" variant="primary" withArrow>
                Collaborate With Us
              </Button>
              <Button href="/facilities" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                Explore Facilities
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
