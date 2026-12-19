"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight, Users } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import type { FacultyMember, PublicScholarItem } from "@/types";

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

  const displayedCards = isFullPage ? filteredCards : filteredCards.slice(0, 8);

  return (
    <section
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

        <Reveal delay={0.05} className="space-y-4 mb-8 sm:mb-10">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1 max-w-2xl">
              <Search className="w-5 h-5 text-token-accent absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search faculty or scholars by name, advisor, or research area..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-token-subtle text-token-primary placeholder:text-token-muted text-sm sm:text-base focus-ring transition-colors shadow-sm"
              />
            </div>

            {isFullPage &&
              (activeTab === "scholar" || activeTab === "all") &&
              scholars.length > 0 && (
                <select
                  value={advisorFilter}
                  onChange={(e) => setAdvisorFilter(e.target.value)}
                  aria-label="Filter scholars by faculty advisor"
                  className="px-3 py-3 bg-white border border-token-subtle text-xs sm:text-sm text-token-primary shadow-sm"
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

          <div className="flex flex-wrap items-center gap-2 pt-2 border-b border-token-subtle pb-3">
            {[
              { id: "all", label: "ALL PEOPLE" },
              { id: "faculty", label: "FACULTY" },
              { id: "scholar", label: "RESEARCH SCHOLARS" },
              { id: "staff", label: "STAFF" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all focus-ring cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[var(--color-brand-copper)] text-white shadow-sm"
                    : "bg-white text-token-muted hover:text-token-primary border border-token-subtle shadow-xs"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Reveal>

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
