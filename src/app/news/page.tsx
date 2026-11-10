"use client";

import React, { useState } from "react";
import Link from "next/link";
import { NEWS_DATA } from "@/content/news";
import { Calendar, User, MapPin, ArrowRight } from "lucide-react";

export default function NewsPage() {
  const [filter, setFilter] = useState<"ALL" | "NEWS" | "EVENT" | "ACHIEVEMENT">("ALL");

  const filteredNews = NEWS_DATA.filter((item) => {
    if (filter === "ALL") return true;
    return item.type === filter;
  });

  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "bg-[var(--color-brand-copper)] text-white";
      case "EVENT":
        return "bg-[#15212A] text-white";
      case "ACHIEVEMENT":
        return "bg-[var(--color-brand-amber)] text-[#0B141B]";
      default:
        return "bg-surface-sunken text-token-primary";
    }
  };

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          ANNOUNCEMENTS & BULLETINS
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          Department Announcements & Seminars.
        </h1>
        <p className="font-sans text-lg sm:text-xl text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          Stay informed about research breakthroughs, visiting global scholars, technical symposia, and accolades earned by our students and faculty.
        </p>

        {/* Filter Buttons */}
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

      {/* Bulletins List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {filteredNews.map((item) => (
          <Link
            key={item.id}
            href={`/news/${item.slug}`}
            className="block p-6 sm:p-8 bg-surface-elevated border border-token-subtle shadow-sm space-y-4 hover:border-token-accent transition-all group focus-ring"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span
                className={`font-sans text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 ${getBadgeClass(
                  item.type
                )}`}
              >
                {item.type}
              </span>
              <div className="flex items-center gap-2 text-xs font-mono text-token-muted">
                <Calendar className="w-3.5 h-3.5 text-token-accent" />
                <span>{item.date}</span>
              </div>
            </div>

            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-token-primary group-hover:text-token-accent transition-colors">
                {item.title}
              </h2>
              {item.speakerOrAuthor && (
                <p className="font-sans text-xs sm:text-sm text-token-accent font-medium mt-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  {item.speakerOrAuthor}
                </p>
              )}
              {item.location && (
                <p className="font-sans text-xs text-token-muted mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {item.location}
                </p>
              )}
            </div>

            <p className="font-sans text-sm sm:text-base text-token-secondary leading-relaxed">
              {item.summary}
            </p>

            <div className="pt-2 flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-token-accent group-hover:translate-x-1 transition-transform">
              <span>Read Full Bulletin</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
