"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, CheckCircle2, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { AlumniStory } from "@/content/alumni";

type AboutTab = "legacy" | "vision" | "leadership" | "alumni";

const ALUMNI_PAGE_SIZE = 6;

const HASH_TO_TAB: Record<string, AboutTab> = {
  "#history": "legacy",
  "#legacy": "legacy",
  "#vision": "vision",
  "#administration": "leadership",
  "#leadership": "leadership",
  "#alumni": "alumni",
};

interface AboutTabbedContentProps {
  alumniStories: AlumniStory[];
}

export function AboutTabbedContent({ alumniStories }: AboutTabbedContentProps) {
  const [activeTab, setActiveTab] = useState<AboutTab>("legacy");
  const [impactFilter, setImpactFilter] = useState<string>("ALL");
  const [alumniPage, setAlumniPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get("tab") as AboutTab | null;
      if (qTab && ["legacy", "vision", "leadership", "alumni"].includes(qTab)) {
        setActiveTab(qTab);
        return;
      }
      const mapped = HASH_TO_TAB[window.location.hash.toLowerCase()];
      if (mapped) setActiveTab(mapped);
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, []);

  function switchTab(next: AboutTab) {
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    url.hash = "";
    window.history.replaceState(null, "", url.toString());
  }

  const impactAreas = useMemo(() => {
    const set = new Set<string>();
    for (const a of alumniStories) {
      if (a.impactArea) set.add(a.impactArea);
    }
    return ["ALL", ...Array.from(set)];
  }, [alumniStories]);

  const filteredAlumni = useMemo(() => {
    if (impactFilter === "ALL") return alumniStories;
    return alumniStories.filter((a) => a.impactArea === impactFilter);
  }, [alumniStories, impactFilter]);

  const pagedAlumni = useMemo(() => {
    const start = (alumniPage - 1) * ALUMNI_PAGE_SIZE;
    return filteredAlumni.slice(start, start + ALUMNI_PAGE_SIZE);
  }, [filteredAlumni, alumniPage]);

  return (
    <div
      ref={topRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8"
    >
      <SectionTabs<AboutTab>
        tabs={[
          { id: "legacy", label: "Legacy Since 1954" },
          { id: "vision", label: "Vision & Mission" },
          { id: "leadership", label: "Leadership" },
          { id: "alumni", label: "Notable Alumni", count: alumniStories.length },
        ]}
        activeTab={activeTab}
        onChange={switchTab}
      />

      {activeTab === "legacy" && (
        <section
          id="history"
          className="bg-white border border-slate-300 shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-4 space-y-2">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
              HERITAGE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary leading-tight">
              Our Legacy Since 1954
            </h2>
            <p className="font-mono text-xs text-token-muted uppercase tracking-wider pt-1">
              From Historic Hijli to National Frontiers
            </p>
          </div>

          <div className="lg:col-span-8 space-y-6 text-token-secondary font-sans text-base leading-relaxed">
            <p>
              In 1951, the Indian Institute of Technology Kharagpur was established at the historic site of the Hijli Detention Camp. Three years later, in 1954, the Department of Metallurgical Engineering was created to supply the nation with scientific leadership in steelmaking, mineral processing, and physical metallurgy.
            </p>
            <p>
              Over the subsequent decades, the department evolved to encompass advanced functional materials, nanomaterials, high-entropy alloys, and additive manufacturing. Today, our researchers lead national initiatives in aerospace alloys, defense armor, decarbonized ironmaking, and clean energy storage.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-5 bg-slate-50 border border-slate-200 border-l-4 border-l-[var(--color-brand-copper)]">
                <p className="font-serif text-3xl text-token-accent">1954</p>
                <p className="font-mono text-xs uppercase tracking-wider text-token-muted mt-1">
                  Established
                </p>
              </div>
              <div className="p-5 bg-slate-50 border border-slate-200 border-l-4 border-l-[var(--color-brand-copper)]">
                <p className="font-serif text-3xl text-token-accent">3,500+</p>
                <p className="font-mono text-xs uppercase tracking-wider text-token-muted mt-1">
                  Alumni Network
                </p>
              </div>
              <div className="p-5 bg-slate-50 border border-slate-200 border-l-4 border-l-[var(--color-brand-copper)]">
                <p className="font-serif text-3xl text-token-accent">₹ 40+ Cr</p>
                <p className="font-mono text-xs uppercase tracking-wider text-token-muted mt-1">
                  Active Grants
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "vision" && (
        <section id="vision" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 sm:p-10 border border-slate-300 bg-white space-y-4 shadow-sm border-t-4 border-t-[var(--color-brand-copper)]">
            <div className="w-10 h-10 border border-[var(--color-brand-copper)]/40 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
              VISION
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
              Pioneering Global Materials Leadership
            </h2>
            <p className="font-sans text-token-secondary leading-relaxed text-sm sm:text-base">
              To be a globally recognized center of excellence in metallurgical and materials engineering education, producing visionary leaders and breakthrough discoveries that power sustainable industrial growth and national security.
            </p>
          </div>

          <div className="p-8 sm:p-10 border border-slate-300 bg-white space-y-4 shadow-sm border-t-4 border-t-[#0F1B24]">
            <div className="w-10 h-10 border border-[var(--color-brand-copper)]/40 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
              MISSION
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
              Scientific Rigor & Societal Impact
            </h2>
            <ul className="space-y-3 font-sans text-token-secondary text-sm leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                <span>Deliver cutting-edge education spanning classical metallurgy, nanomaterials, and computational materials science.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                <span>Drive transformative sponsored research in green hydrogen ironmaking, advanced alloy design, and solid-state energy storage.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                <span>Strengthen deep research partnerships with premier metallurgical industries and strategic defense laboratories.</span>
              </li>
            </ul>
          </div>
        </section>
      )}

      {activeTab === "leadership" && (
        <section id="administration" className="space-y-6">
          <div>
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
              ADMINISTRATION
            </span>
            <h2 className="font-serif text-3xl font-normal text-token-primary">
              Department Leadership
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/people/shiv-brat-singh"
              className="p-6 bg-white border border-slate-300 border-t-4 border-t-[var(--color-brand-copper)] space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Head of Department
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Prof. Shiv Brat Singh
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., University of Cambridge · Professor & HOD
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                sbs22@metal.iitkgp.ac.in
              </p>
            </Link>

            <Link
              href="/people/indrani-sen"
              className="p-6 bg-white border border-slate-300 border-t-4 border-t-[#0F1B24] space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Professor · Smart & Aerospace Alloys
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Prof. Indrani Sen
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., IISc Bangalore · Professor
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                indrani.sen@metal.iitkgp.ac.in
              </p>
            </Link>

            <Link
              href="/people/sankha-mukherjee"
              className="p-6 bg-white border border-slate-300 border-t-4 border-t-[#0F1B24] space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Energy & Computational Materials
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Dr. Sankha Mukherjee
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., Purdue University · Assistant Professor Grade-I
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                sankha@metal.iitkgp.ac.in
              </p>
            </Link>
          </div>
        </section>
      )}

      {activeTab === "alumni" && (
        <section id="alumni" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
                GLOBAL ALUMNI
              </span>
              <h2 className="font-serif text-3xl font-normal text-token-primary">
                Distinguished Alumni Impact
              </h2>
            </div>

            {impactAreas.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {impactAreas.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setImpactFilter(area);
                      setAlumniPage(1);
                    }}
                    className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border cursor-pointer ${
                      impactFilter === area
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagedAlumni.map((alum) => (
              <div
                key={alum.id}
                className="bg-white border border-slate-300 p-6 space-y-4 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                      <Image
                        src={alum.image}
                        alt={alum.name}
                        fill
                        className="object-cover object-top"
                        sizes="48px"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-token-accent block">
                        {alum.batch} · {alum.impactArea}
                      </span>
                      <h3 className="font-serif text-lg text-token-primary">
                        {alum.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-token-secondary">
                    {alum.currentRole}, {alum.organization}
                  </p>
                  <blockquote className="text-xs sm:text-sm italic text-token-muted border-l-2 border-[var(--color-brand-copper)] pl-3 leading-relaxed">
                    &ldquo;{alum.quote}&rdquo;
                  </blockquote>
                </div>
                <p className="text-xs text-token-secondary leading-relaxed pt-2 border-t border-slate-200 line-clamp-4">
                  {alum.story}
                </p>
              </div>
            ))}
          </div>

          <PaginationControls
            currentPage={alumniPage}
            totalItems={filteredAlumni.length}
            pageSize={ALUMNI_PAGE_SIZE}
            itemLabel="alumni stories"
            onPageChange={(p) => {
              setAlumniPage(p);
              topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </section>
      )}

      {/* Compact Dark CTA Anchor */}
      <div className="theme-dark bg-[#0F1B24] text-white p-7 sm:p-10 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
        <div>
          <h3 className="font-serif text-2xl text-white">
            Explore Our Faculty & Academic Programs
          </h3>
          <p className="font-sans text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
            Meet principal investigators, doctoral scholars, and explore B.Tech, M.Tech, and Ph.D. pathways.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button href="/people" variant="primary" withArrow size="sm">
            Our Faculty
          </Button>
          <Button
            href="/academics"
            variant="outline"
            size="sm"
            className="border-white/30 text-white hover:bg-white/10"
          >
            Academic Degrees
          </Button>
        </div>
      </div>
    </div>
  );
}
