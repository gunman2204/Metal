"use client";

import React, { useState } from "react";
import Link from "next/link";
import { NEWS_DATA } from "@/content/news";
import { ArrowUpRight, User, MapPin } from "lucide-react";

export default function NewsPage() {
  const [filter, setFilter] = useState<"ALL" | "NEWS" | "EVENT" | "ACHIEVEMENT">("ALL");

  const filteredNews = NEWS_DATA.filter((item) => {
    if (filter === "ALL") return true;
    return item.type === filter;
  });

  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "border-[var(--color-brand-copper)]/50 text-[var(--color-brand-copper)] bg-[var(--color-brand-copper)]/8";
      case "EVENT":
        return "border-slate-600/40 text-slate-800 bg-slate-100";
      case "ACHIEVEMENT":
        return "border-amber-600/50 text-amber-700 bg-amber-50";
      default:
        return "border-token-subtle text-token-primary bg-surface-sunken";
    }
  };

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-14">
        <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
          ANNOUNCEMENTS & BULLETINS
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary max-w-4xl leading-tight">
          Department Announcements & Seminars
        </h1>
        <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-3xl font-light leading-relaxed">
          Stay informed about research breakthroughs, visiting global scholars, technical symposia, and accolades earned by our students and faculty.
        </p>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-8 border-b border-token-subtle pb-4">
          {[
            { id: "ALL", label: "ALL BULLETINS" },
            { id: "NEWS", label: "RESEARCH NEWS" },
            { id: "EVENT", label: "SEMINARS & WORKSHOPS" },
            { id: "ACHIEVEMENT", label: "HONORS & AWARDS" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all focus-ring ${
                filter === tab.id
                  ? "bg-[var(--color-brand-copper)] text-white"
                  : "bg-surface-elevated text-token-muted hover:text-token-primary border border-token-subtle"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bulletins List: Perfectly Aligned Content with Eyebrow Metadata */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-token-subtle divide-y divide-token-subtle">
          {filteredNews.map((item) => (
            <Link
              key={item.id}
              href={`/news/${item.slug}`}
              className="group block py-7 sm:py-8 px-4 -mx-4 hover:bg-surface-elevated/80 transition-all duration-200 focus-ring"
            >
              {/* Eyebrow Meta Line */}
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getBadgeClass(
                      item.type
                    )}`}
                  >
                    {item.type}
                  </span>
                  <span className="text-token-muted/40 font-mono text-xs">/</span>
                  <span className="font-mono text-xs text-token-muted uppercase tracking-wider">
                    {item.date}
                  </span>
                  {item.speakerOrAuthor && (
                    <>
                      <span className="hidden sm:inline text-token-muted/40 font-mono text-xs">/</span>
                      <span className="hidden sm:inline-flex items-center gap-1 font-sans text-xs text-token-secondary font-medium">
                        <User className="w-3 h-3 text-token-accent" />
                        {item.speakerOrAuthor}
                      </span>
                    </>
                  )}
                  {item.location && (
                    <>
                      <span className="hidden md:inline text-token-muted/40 font-mono text-xs">/</span>
                      <span className="hidden md:inline-flex items-center gap-1 font-sans text-xs text-token-muted font-normal">
                        <MapPin className="w-3 h-3 text-token-accent" />
                        {item.location}
                      </span>
                    </>
                  )}
                </div>

                {/* Right: Sleek Diagonal Arrow with Label on Hover */}
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-token-muted group-hover:text-token-accent transition-colors shrink-0">
                  <span className="hidden sm:inline opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                    Read Bulletin
                  </span>
                  <div className="w-7 h-7 rounded-none border border-token-subtle group-hover:border-token-accent group-hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-all duration-200">
                    <ArrowUpRight className="w-3.5 h-3.5 text-token-primary group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>

              {/* Title: 100% Left-Aligned */}
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-token-primary group-hover:text-token-accent transition-colors leading-snug">
                {item.title}
              </h2>

              {/* Summary Description */}
              <p className="font-sans text-sm sm:text-base text-token-secondary mt-2.5 font-normal leading-relaxed line-clamp-2 max-w-4xl">
                {item.summary}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
