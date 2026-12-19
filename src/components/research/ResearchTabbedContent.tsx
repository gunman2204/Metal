"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type {
  NotablePublicationItem,
  ResearchArea,
  SponsoredProjectItem,
} from "@/types";

type ResearchTab = "pillars" | "projects" | "publications";

const PILLARS_PAGE_SIZE = 3;
const PROJECTS_PAGE_SIZE = 6;
const PUBS_PAGE_SIZE = 8;

const HASH_TO_TAB: Record<string, ResearchTab> = {
  "#pillars": "pillars",
  "#projects": "projects",
  "#publications": "publications",
};

interface ResearchTabbedContentProps {
  pillars: ResearchArea[];
  projects: SponsoredProjectItem[];
  publications: NotablePublicationItem[];
}

export function ResearchTabbedContent({
  pillars,
  projects,
  publications,
}: ResearchTabbedContentProps) {
  const [activeTab, setActiveTab] = useState<ResearchTab>("pillars");
  const [pillarPage, setPillarPage] = useState(1);

  const [projectSearch, setProjectSearch] = useState("");
  const [agencyFilter, setAgencyFilter] = useState("ALL");
  const [projectPage, setProjectPage] = useState(1);

  const [pubSearch, setPubSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [pubPage, setPubPage] = useState(1);

  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get("tab") as ResearchTab | null;
      if (qTab && ["pillars", "projects", "publications"].includes(qTab)) {
        setActiveTab(qTab);
        return;
      }
      const mapped = HASH_TO_TAB[window.location.hash.toLowerCase()];
      if (mapped) {
        setActiveTab(mapped);
      } else if (
        window.location.hash &&
        pillars.some((p) => `#${p.slug}` === window.location.hash)
      ) {
        setActiveTab("pillars");
        const idx = pillars.findIndex((p) => `#${p.slug}` === window.location.hash);
        if (idx >= 0) setPillarPage(Math.floor(idx / PILLARS_PAGE_SIZE) + 1);
      }
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, [pillars]);

  function switchTab(next: ResearchTab) {
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    url.hash = "";
    window.history.replaceState(null, "", url.toString());
  }

  function scrollTop() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const pagedPillars = useMemo(() => {
    const start = (pillarPage - 1) * PILLARS_PAGE_SIZE;
    return pillars.slice(start, start + PILLARS_PAGE_SIZE);
  }, [pillars, pillarPage]);

  const agencies = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) if (p.agency) set.add(p.agency);
    return ["ALL", ...Array.from(set).sort()];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return projects.filter((p) => {
      if (agencyFilter !== "ALL" && p.agency !== agencyFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.investigator.toLowerCase().includes(q) ||
        p.agency.toLowerCase().includes(q)
      );
    });
  }, [projects, projectSearch, agencyFilter]);

  const pagedProjects = useMemo(() => {
    const start = (projectPage - 1) * PROJECTS_PAGE_SIZE;
    return filteredProjects.slice(start, start + PROJECTS_PAGE_SIZE);
  }, [filteredProjects, projectPage]);

  const pubYears = useMemo(() => {
    const set = new Set<string>();
    for (const pub of publications) if (pub.year) set.add(String(pub.year));
    return ["ALL", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [publications]);

  const filteredPublications = useMemo(() => {
    const q = pubSearch.trim().toLowerCase();
    return publications.filter((pub) => {
      if (yearFilter !== "ALL" && String(pub.year) !== yearFilter) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        pub.authors.toLowerCase().includes(q) ||
        pub.journal.toLowerCase().includes(q)
      );
    });
  }, [publications, pubSearch, yearFilter]);

  const pagedPublications = useMemo(() => {
    const start = (pubPage - 1) * PUBS_PAGE_SIZE;
    return filteredPublications.slice(start, start + PUBS_PAGE_SIZE);
  }, [filteredPublications, pubPage]);

  return (
    <div
      ref={topRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8"
    >
      <SectionTabs<ResearchTab>
        tabs={[
          { id: "pillars", label: "Research Pillars", count: pillars.length },
          {
            id: "projects",
            label: "Sponsored Projects",
            count: projects.length,
          },
          {
            id: "publications",
            label: "Publications",
            count: publications.length,
          },
        ]}
        activeTab={activeTab}
        onChange={switchTab}
      />

      {activeTab === "pillars" && (
        <section id="pillars" className="space-y-8">
          <div className="space-y-8">
            {pagedPillars.map((pillar) => (
              <div
                key={pillar.id}
                id={pillar.slug}
                className="bg-white border border-slate-300 overflow-hidden shadow-sm"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                  <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] w-full bg-slate-900">
                    <Image
                      src={pillar.image}
                      alt={pillar.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                    <div className="absolute top-4 left-4 bg-[#0F1B24]/90 px-3 py-1 font-mono text-xs font-bold text-[var(--color-brand-amber)] border border-white/15">
                      PILLAR {pillar.number}
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
                    <div>
                      <span className="font-mono text-xs font-bold uppercase tracking-widest text-token-accent block mb-1">
                        {pillar.tagline}
                      </span>
                      <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
                        {pillar.title}
                      </h2>
                    </div>

                    <p className="font-sans text-sm sm:text-base text-token-secondary leading-relaxed">
                      {pillar.description}
                    </p>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-token-secondary pt-1">
                      {pillar.topics.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>

                    {pillar.leadFaculty.length > 0 && (
                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs text-token-muted">
                        <span className="font-bold uppercase tracking-wider">
                          Faculty:
                        </span>
                        {pillar.leadFaculty.map((f, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-slate-100 border border-slate-200 font-medium text-slate-900"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <PaginationControls
            currentPage={pillarPage}
            totalItems={pillars.length}
            pageSize={PILLARS_PAGE_SIZE}
            itemLabel="research pillars"
            onPageChange={(p) => {
              setPillarPage(p);
              scrollTop();
            }}
          />
        </section>
      )}

      {activeTab === "projects" && (
        <section id="projects" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={projectSearch}
                onChange={(e) => {
                  setProjectSearch(e.target.value);
                  setProjectPage(1);
                }}
                placeholder="Search project title, PI, or agency..."
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <select
              value={agencyFilter}
              onChange={(e) => {
                setAgencyFilter(e.target.value);
                setProjectPage(1);
              }}
              aria-label="Filter projects by funding agency"
              className="px-3 py-2.5 bg-white border border-slate-300 text-xs sm:text-sm font-medium text-slate-800"
            >
              {agencies.map((ag) => (
                <option key={ag} value={ag}>
                  {ag === "ALL" ? "All Funding Agencies" : ag}
                </option>
              ))}
            </select>
          </div>

          {pagedProjects.length === 0 ? (
            <div className="bg-white border border-slate-300 p-10 text-center text-sm text-slate-500">
              No matching sponsored projects found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pagedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-6 bg-white border border-slate-300 border-l-4 border-l-[var(--color-brand-copper)] space-y-4 shadow-sm hover:border-token-accent transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-token-accent">
                      {proj.agency}
                    </span>
                    <span className="font-mono text-xs text-token-muted">
                      {proj.duration}
                    </span>
                  </div>

                  <h3 className="font-sans text-base sm:text-lg font-bold text-token-primary leading-snug">
                    {proj.title}
                  </h3>

                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-token-secondary">
                    <span>
                      Grant:{" "}
                      <strong className="text-token-primary">
                        {proj.amount}
                      </strong>
                    </span>
                    <span>
                      PI:{" "}
                      <strong className="text-token-primary">
                        {proj.investigator}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <PaginationControls
            currentPage={projectPage}
            totalItems={filteredProjects.length}
            pageSize={PROJECTS_PAGE_SIZE}
            itemLabel="projects"
            onPageChange={(p) => {
              setProjectPage(p);
              scrollTop();
            }}
          />
        </section>
      )}

      {activeTab === "publications" && (
        <section id="publications" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={pubSearch}
                onChange={(e) => {
                  setPubSearch(e.target.value);
                  setPubPage(1);
                }}
                placeholder="Search title, authors, or journal..."
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <select
              value={yearFilter}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setPubPage(1);
              }}
              aria-label="Filter publications by year"
              className="px-3 py-2.5 bg-white border border-slate-300 text-xs sm:text-sm font-medium text-slate-800"
            >
              {pubYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === "ALL" ? "All Years" : `Year ${yr}`}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-slate-300 divide-y divide-slate-200 shadow-sm">
            {pagedPublications.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No publications match your search.
              </p>
            ) : (
              pagedPublications.map((pub) => (
                <div
                  key={pub.id}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <h3 className="font-sans text-sm sm:text-base font-bold text-token-primary leading-snug">
                      {pub.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-muted">
                      Authors: {pub.authors} ·{" "}
                      <span className="italic">{pub.journal}</span> ({pub.year})
                    </p>
                  </div>
                  {pub.citations && (
                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 font-mono text-xs text-token-accent shrink-0 w-fit">
                      {pub.citations} Citations
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          <PaginationControls
            currentPage={pubPage}
            totalItems={filteredPublications.length}
            pageSize={PUBS_PAGE_SIZE}
            itemLabel="publications"
            onPageChange={(p) => {
              setPubPage(p);
              scrollTop();
            }}
          />
        </section>
      )}

      {/* Compact Collaborations Strip */}
      <div className="theme-dark bg-[#0F1B24] text-white p-7 sm:p-10 border border-white/10 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-brand-amber)] block mb-1">
            PARTNERSHIPS
          </span>
          <h3 className="font-serif text-2xl text-white">
            Industry & Institutional Collaborations
          </h3>
          <p className="font-sans text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
            Partnering with Tata Steel, SAIL, DRDO, ISRO, and global universities on applied materials engineering and joint fellowships.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button href="/contact" variant="primary" withArrow size="sm">
            Collaborate With Us
          </Button>
          <Button
            href="/facilities"
            variant="outline"
            size="sm"
            className="border-white/30 text-white hover:bg-white/10"
          >
            Explore Facilities
          </Button>
        </div>
      </div>
    </div>
  );
}
