"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight, Users } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { FacultyMember, PublicScholarItem } from "@/types";

const PEOPLE_PAGE_SIZE = 12;

interface PeopleSectionProps {
  isFullPage?: boolean;
  members?: FacultyMember[];
  scholars?: PublicScholarItem[];
}

interface UnifiedPersonCard {
  id: string;
  href: string;
  name: string;
  role: "faculty" | "scholar" | "staff";
  subtitle: string;
  topics: string[];
  image: string;
  supervisorId?: string;
  supervisorName?: string;
  scholarsCount?: number;
  searchBlob: string;
}

export function PeopleSection({
  isFullPage = false,
  members = [],
  scholars = [],
}: PeopleSectionProps) {
  const [activeTab, setActiveTab] = useState<
    "all" | "faculty" | "scholar" | "staff"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [advisorFilter, setAdvisorFilter] = useState("ALL");
  const [groupByAdvisor, setGroupByAdvisor] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const topRef = useRef<HTMLElement>(null);

  const facultyAdvisors = useMemo(
    () => members.filter((m) => m.role === "faculty"),
    [members]
  );

  const unifiedCards = useMemo<UnifiedPersonCard[]>(() => {
    const scholarEmails = new Set(scholars.map((s) => s.email.toLowerCase()));

    const fromMembers: UnifiedPersonCard[] = members
      // Avoid duplicates if a legacy FacultyMember(role=scholar) was also migrated into Student
      .filter(
        (m) => !(m.role === "scholar" && scholarEmails.has(m.email.toLowerCase()))
      )
      .map((m) => ({
        id: m.id,
        href: `/people/${m.slug}`,
        name: m.name,
        role: m.role,
        subtitle: m.designation,
        topics: m.researchInterests,
        image: m.image,
        scholarsCount: m.scholarsCount,
        searchBlob: [
          m.name,
          m.designation,
          m.email,
          ...m.researchInterests,
          ...m.areasOfSpecialization,
        ]
          .join(" ")
          .toLowerCase(),
      }));

    const fromScholars: UnifiedPersonCard[] = scholars.map((s) => ({
      id: `scholar-${s.id}`,
      href: `/people/scholars/${s.id}`,
      name: s.name,
      role: "scholar",
      subtitle: `Ph.D. Research Scholar · Batch ${s.batchYear}`,
      topics: [
        ...(s.researchTopic ? [s.researchTopic] : []),
        ...s.skillsOrInterests,
      ],
      image: s.image,
      supervisorId: s.supervisorId,
      supervisorName: s.supervisorName,
      searchBlob: [
        s.name,
        s.rollNumber,
        s.batchYear,
        s.researchTopic ?? "",
        s.thesisTitle ?? "",
        s.supervisorName ?? "",
        ...s.skillsOrInterests,
      ]
        .join(" ")
        .toLowerCase(),
    }));

    return [...fromMembers, ...fromScholars];
  }, [members, scholars]);

  const filteredCards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return unifiedCards.filter((card) => {
      const matchesTab = activeTab === "all" || card.role === activeTab;
      const matchesSearch = !q || card.searchBlob.includes(q);
      const matchesAdvisor =
        advisorFilter === "ALL" ||
        card.role !== "scholar" ||
        card.supervisorId === advisorFilter;
      return matchesTab && matchesSearch && matchesAdvisor;
    });
  }, [unifiedCards, activeTab, searchTerm, advisorFilter]);

  const roleCounts = useMemo(
    () => ({
      all: unifiedCards.length,
      faculty: unifiedCards.filter((c) => c.role === "faculty").length,
      scholar: unifiedCards.filter((c) => c.role === "scholar").length,
      staff: unifiedCards.filter((c) => c.role === "staff").length,
    }),
    [unifiedCards]
  );

  const displayedCards = useMemo(() => {
    if (!isFullPage) return filteredCards.slice(0, 8);
    if (activeTab === "scholar" && groupByAdvisor) return filteredCards;
    const start = (currentPage - 1) * PEOPLE_PAGE_SIZE;
    return filteredCards.slice(start, start + PEOPLE_PAGE_SIZE);
  }, [isFullPage, activeTab, groupByAdvisor, filteredCards, currentPage]);

  const scholarGroups = useMemo(() => {
    if (activeTab !== "scholar") return [];
    const map = new Map<
      string,
      {
        key: string;
        advisorName: string;
        advisorSlug?: string;
        advisorDesignation?: string;
        scholars: UnifiedPersonCard[];
      }
    >();
    const facultyById = new Map(members.map((m) => [m.id, m]));
    for (const card of filteredCards) {
      const key = card.supervisorId || "__unassigned__";
      const fac = card.supervisorId ? facultyById.get(card.supervisorId) : undefined;
      const existing = map.get(key) ?? {
        key,
        advisorName: card.supervisorName || "Department Research Scholars",
        advisorSlug: fac?.slug,
        advisorDesignation: fac?.designation,
        scholars: [],
      };
      existing.scholars.push(card);
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.key === "__unassigned__"
        ? 1
        : b.key === "__unassigned__"
          ? -1
          : a.advisorName.localeCompare(b.advisorName)
    );
  }, [activeTab, filteredCards, members]);

  return (
    <section
      ref={topRef}
      className={`theme-light text-token-primary ${
        isFullPage
          ? "bg-surface-sunken border-t border-token-subtle py-12 sm:py-16 min-h-[600px]"
          : "bg-surface-sunken py-20 sm:py-28 border-b border-token-subtle"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!isFullPage && (
          <Reveal className="mb-10 sm:mb-12">
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
              FACULTY & RESEARCHERS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary">
              Our People
            </h2>
            <p className="font-sans text-base text-token-muted mt-2 max-w-2xl leading-relaxed">
              The minds, mentors and doctoral researchers driving cutting-edge metallurgy and materials science.
            </p>
          </Reveal>
        )}

        {/* Symmetrical Toolbar Card: Search + Advisor Dropdown + Role Tabs */}
        <Reveal
          delay={0.05}
          className="bg-white border border-slate-300 p-4 shadow-xs space-y-3 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-3 items-stretch">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search faculty or scholars by name, advisor, or research area..."
                className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-500 text-sm focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
              />
            </div>

            {isFullPage &&
              (activeTab === "scholar" || activeTab === "all") &&
              scholars.length > 0 && (
                <select
                  value={advisorFilter}
                  onChange={(e) => {
                    setAdvisorFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter scholars by faculty advisor"
                  className="h-11 md:w-72 px-3 bg-slate-50 border border-slate-300 text-sm text-slate-800 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                >
                  <option value="ALL">All Advisors (Scholars)</option>
                  {facultyAdvisors.map((f) => (
                    <option key={f.id} value={f.id}>
                      Advisor: {f.name}
                    </option>
                  ))}
                </select>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200">
            {[
              { id: "all", label: "ALL PEOPLE", count: roleCounts.all },
              { id: "faculty", label: "FACULTY", count: roleCounts.faculty },
              {
                id: "scholar",
                label: "RESEARCH SCHOLARS",
                count: roleCounts.scholar,
              },
              { id: "staff", label: "STAFF", count: roleCounts.staff },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id as typeof activeTab);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center justify-center gap-2 h-9 px-4 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[var(--color-brand-copper)] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono leading-none ${
                    activeTab === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}

            {isFullPage && activeTab === "scholar" && (
              <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer px-2">
                <input
                  type="checkbox"
                  checked={groupByAdvisor}
                  onChange={(e) => setGroupByAdvisor(e.target.checked)}
                />
                Group under Professor
              </label>
            )}
          </div>
        </Reveal>

        {isFullPage && activeTab === "scholar" && groupByAdvisor ? (
          <div className="space-y-10">
            {scholarGroups.map((group) => (
              <div key={group.key} className="space-y-4">
                <div className="bg-white border border-slate-300 border-l-4 border-l-[var(--color-brand-copper)] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-token-accent block">
                      FACULTY SUPERVISOR · {group.scholars.length}{" "}
                      {group.scholars.length === 1 ? "SCHOLAR" : "SCHOLARS"}
                    </span>
                    <h3 className="font-serif text-xl text-slate-900">
                      {group.advisorName}
                    </h3>
                    {group.advisorDesignation && (
                      <p className="text-xs text-slate-500">
                        {group.advisorDesignation}
                      </p>
                    )}
                  </div>
                  {group.advisorSlug && (
                    <Link
                      href={`/people/${group.advisorSlug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-token-accent hover:underline shrink-0"
                    >
                      View Professor Profile <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {group.scholars.map((card, idx) => (
                    <Reveal key={card.id} index={idx} className="h-full">
                      <Link
                        href={card.href}
                        className="group flex flex-col h-full bg-white border border-slate-300 overflow-hidden shadow-sm hover:shadow-xl hover:border-token-accent transition-all duration-300 focus-ring"
                      >
                        <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden">
                          <Image
                            src={card.image}
                            alt={card.name}
                            fill
                            className="object-cover object-top portrait-filter"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                          <div className="absolute top-2 right-2 bg-[#0F1B24]/85 text-amber-300 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                            Ph.D. Scholar
                          </div>
                        </div>
                        <div className="p-5 flex flex-col justify-between flex-1 border-t border-slate-200 bg-white">
                          <div>
                            <h4 className="font-sans text-sm sm:text-base font-bold text-slate-900 group-hover:text-token-accent transition-colors">
                              {card.name}
                            </h4>
                            <p className="font-sans text-xs text-slate-500 mt-1 line-clamp-1">
                              {card.subtitle}
                            </p>
                            <p className="font-sans text-xs text-slate-600 mt-2 line-clamp-2">
                              {card.topics.slice(0, 2).join(", ")}
                            </p>
                          </div>
                          <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-token-accent">
                            <span>Scholar Profile</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedCards.map((card, idx) => (
            <Reveal key={card.id} index={idx} className="h-full">
              <Link
                href={card.href}
                className="group flex flex-col h-full bg-white border border-token-subtle overflow-hidden shadow-sm hover:shadow-xl hover:border-token-accent transition-all duration-300 focus-ring"
              >
                <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden">
                  <Image
                    src={card.image}
                    alt={card.name}
                    fill
                    className="object-cover object-top portrait-filter"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute top-2 right-2 bg-surface-sunken/90 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-token-muted border border-token-subtle">
                    {card.role}
                  </div>
                  {card.role === "faculty" &&
                    typeof card.scholarsCount === "number" &&
                    card.scholarsCount > 0 && (
                      <div className="absolute bottom-2 left-2 bg-slate-900/85 text-white px-2 py-0.5 text-[10px] font-mono inline-flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {card.scholarsCount}{" "}
                        {card.scholarsCount === 1 ? "Scholar" : "Scholars"}
                      </div>
                    )}
                </div>

                <div className="p-5 flex flex-col justify-between flex-1 border-t border-token-subtle bg-white">
                  <div>
                    <h3 className="font-sans text-sm sm:text-base font-bold text-token-primary group-hover:text-token-accent transition-colors">
                      {card.name}
                    </h3>
                    <p className="font-sans text-xs text-token-muted mt-1 line-clamp-1">
                      {card.subtitle}
                    </p>
                    {card.supervisorName && (
                      <p className="font-sans text-[11px] font-medium text-token-accent mt-1 line-clamp-1">
                        Advisor: {card.supervisorName}
                      </p>
                    )}
                    <p className="font-sans text-xs text-token-secondary mt-2 line-clamp-2">
                      {card.topics.slice(0, 2).join(", ")}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-token-subtle flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-token-accent group-hover:translate-x-1 transition-transform">
                    <span>Profile & Research</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        )}

        {isFullPage && !(activeTab === "scholar" && groupByAdvisor) && (
          <PaginationControls
            currentPage={currentPage}
            totalItems={filteredCards.length}
            pageSize={PEOPLE_PAGE_SIZE}
            itemLabel="people"
            className="mt-8"
            onPageChange={(p) => {
              setCurrentPage(p);
              topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        )}

        {!isFullPage && (
          <div className="mt-12 text-center">
            <Link
              href="/people"
              className="inline-flex items-center gap-2 px-6 py-3 border border-token-subtle bg-white text-token-primary hover:border-token-accent hover:text-token-accent text-xs font-bold uppercase tracking-widest transition-colors focus-ring shadow-sm"
            >
              Explore Complete Department Directory →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
