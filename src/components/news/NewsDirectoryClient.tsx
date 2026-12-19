"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, User, MapPin, Search } from "lucide-react";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { NewsItem } from "@/types";

interface NewsDirectoryClientProps {
  items: NewsItem[];
}

const NEWS_PAGE_SIZE = 6;

export function NewsDirectoryClient({ items }: NewsDirectoryClientProps) {
  const [filter, setFilter] = useState<
    "ALL" | "NEWS" | "EVENT" | "ACHIEVEMENT"
  >("ALL");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  const counts = useMemo(
    () => ({
      ALL: items.length,
      NEWS: items.filter((i) => i.type === "NEWS").length,
      EVENT: items.filter((i) => i.type === "EVENT").length,
      ACHIEVEMENT: items.filter((i) => i.type === "ACHIEVEMENT").length,
    }),
    [items]
  );

  const filteredNews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "ALL" && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.speakerOrAuthor ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, filter, search]);

  const pagedNews = useMemo(() => {
    const start = (currentPage - 1) * NEWS_PAGE_SIZE;
    return filteredNews.slice(start, start + NEWS_PAGE_SIZE);
  }, [filteredNews, currentPage]);

  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "border-[var(--color-brand-copper)]/50 text-[var(--color-brand-copper)] bg-[var(--color-brand-copper)]/10";
      case "EVENT":
        return "border-slate-500/40 text-slate-800 bg-slate-100";
      case "ACHIEVEMENT":
        return "border-amber-600/50 text-amber-800 bg-amber-50";
      default:
        return "border-token-subtle text-token-primary bg-surface-sunken";
    }
  };

  return (
    <>
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-10 border-b border-white/10 mb-10 sm:mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-2">
            ANNOUNCEMENTS & BULLETINS
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-white max-w-4xl leading-tight">
            Department Announcements & Seminars
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-3 max-w-3xl font-light leading-relaxed">
            Stay informed about research breakthroughs, visiting global scholars, technical symposia, and accolades earned by our students and faculty.
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-8">
            {(
              [
                { id: "ALL", label: "ALL BULLETINS" },
                { id: "NEWS", label: "RESEARCH NEWS" },
                { id: "EVENT", label: "SEMINARS & WORKSHOPS" },
                { id: "ACHIEVEMENT", label: "HONORS & AWARDS" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all focus-ring cursor-pointer ${
                  filter === tab.id
                    ? "bg-[var(--color-brand-copper)] text-white"
                    : "bg-white/10 text-slate-200 hover:bg-white/20 border border-white/15"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono leading-none ${
                    filter === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div
        ref={topRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search news, seminars, speakers..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
          />
        </div>

        <div className="bg-white border border-slate-300 shadow-xs px-4 sm:px-6 divide-y divide-slate-200">
          {pagedNews.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No bulletins match your search or category filter.
            </p>
          ) : (
            pagedNews.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group block py-6 sm:py-7 px-2 -mx-2 hover:bg-slate-50 transition-all duration-200 focus-ring"
              >
                <div className="flex items-center justify-between gap-4 mb-2.5">
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getBadgeClass(
                        item.type
                      )}`}
                    >
                      {item.type}
                    </span>
                    <span className="text-slate-300 font-mono text-xs">/</span>
                    <span className="font-mono text-xs text-slate-500 uppercase tracking-wider">
                      {item.date}
                    </span>
                    {item.speakerOrAuthor && (
                      <>
                        <span className="hidden sm:inline text-slate-300 font-mono text-xs">
                          /
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 font-sans text-xs text-slate-700 font-medium">
                          <User className="w-3 h-3 text-token-accent" />
                          {item.speakerOrAuthor}
                        </span>
                      </>
                    )}
                    {item.location && (
                      <>
                        <span className="hidden md:inline text-slate-300 font-mono text-xs">
                          /
                        </span>
                        <span className="hidden md:inline-flex items-center gap-1 font-sans text-xs text-slate-500">
                          <MapPin className="w-3 h-3 text-token-accent" />
                          {item.location}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-500 group-hover:text-token-accent transition-colors shrink-0">
                    <span className="hidden sm:inline opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                      Read Bulletin
                    </span>
                    <div className="w-7 h-7 border border-slate-300 group-hover:border-token-accent group-hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-all duration-200">
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-800 group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>

                <h2 className="font-serif text-xl sm:text-2xl font-normal text-token-primary group-hover:text-token-accent transition-colors leading-snug">
                  {item.title}
                </h2>

                <p className="font-sans text-sm sm:text-base text-slate-600 mt-2 leading-relaxed line-clamp-2 max-w-4xl">
                  {item.summary}
                </p>
              </Link>
            ))
          )}
        </div>

        <PaginationControls
          currentPage={currentPage}
          totalItems={filteredNews.length}
          pageSize={NEWS_PAGE_SIZE}
          itemLabel="bulletins"
          onPageChange={(p) => {
            setCurrentPage(p);
            topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </div>
    </>
  );
}
