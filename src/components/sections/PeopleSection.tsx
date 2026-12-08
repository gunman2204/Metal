"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import type { FacultyMember } from "@/types";

interface PeopleSectionProps {
  isFullPage?: boolean;
  members?: FacultyMember[];
}

export function PeopleSection({
  isFullPage = false,
  members = [],
}: PeopleSectionProps) {
  const [activeTab, setActiveTab] = useState<"all" | "faculty" | "scholar" | "staff">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMembers = members.filter((m) => {
    const matchesTab = activeTab === "all" || m.role === activeTab;
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.researchInterests.some((r) =>
        r.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return matchesTab && matchesSearch;
  });

  const displayedMembers = isFullPage
    ? filteredMembers
    : filteredMembers.slice(0, 8);

  return (
    <section
      className={`theme-light text-token-primary ${
        isFullPage
          ? "bg-surface-sunken border-t border-token-subtle py-12 sm:py-16 min-h-[600px]"
          : "bg-surface-sunken py-20 sm:py-28 border-b border-token-subtle"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header (rendered only on Homepage preview) */}
        {!isFullPage && (
          <Reveal className="mb-10 sm:mb-12">
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
              FACULTY & RESEARCHERS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary">
              Our People
            </h2>
            <p className="font-sans text-base text-token-muted mt-2 max-w-2xl leading-relaxed">
              The minds, mentors and researchers driving cutting-edge metallurgy and materials science.
            </p>
          </Reveal>
        )}

        {/* Search Bar + Category Tabs (Pure White Controls on Slate Background) */}
        <Reveal delay={0.05} className="space-y-4 mb-8 sm:mb-10">
          {/* Search Input */}
          <div className="relative max-w-2xl">
            <Search className="w-5 h-5 text-token-accent absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search faculty by name, expertise or research area..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-token-subtle text-token-primary placeholder:text-token-muted text-sm sm:text-base focus-ring transition-colors shadow-sm"
            />
          </div>

          {/* Filter Tabs */}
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
                className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all focus-ring ${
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

        {/* Faculty Portrait Grid (Elevated Crisp White Cards on Slate-100 Band) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedMembers.map((member, idx) => (
            <Reveal key={member.id} index={idx} className="h-full">
              <Link
                href={`/people/${member.slug}`}
                className="group flex flex-col h-full bg-white border border-token-subtle overflow-hidden shadow-sm hover:shadow-xl hover:border-token-accent transition-all duration-300 focus-ring"
              >
                {/* Portrait Frame with Grayscale to Color Transition */}
                <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover portrait-filter"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute top-2 right-2 bg-surface-sunken/90 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-token-muted border border-token-subtle">
                    {member.role}
                  </div>
                </div>

                {/* Profile Details */}
                <div className="p-5 flex flex-col justify-between flex-1 border-t border-token-subtle bg-white">
                  <div>
                    <h3 className="font-sans text-sm sm:text-base font-bold text-token-primary group-hover:text-token-accent transition-colors">
                      {member.name}
                    </h3>
                    <p className="font-sans text-xs text-token-muted mt-1 line-clamp-1">
                      {member.designation}
                    </p>
                    <p className="font-sans text-xs text-token-secondary mt-2 line-clamp-2">
                      {member.researchInterests.slice(0, 2).join(", ")}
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

        {/* View All Directory CTA (Rendered only on Homepage preview) */}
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
