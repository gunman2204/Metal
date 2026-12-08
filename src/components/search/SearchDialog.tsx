"use client";

import React, { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Search, X, ArrowUpRight, Command, FileText } from "lucide-react";
import { searchStaticIndex, SearchResultItem } from "@/lib/search/search-index";
import { EASE, MOTION } from "@/motion/tokens";

function filterLiveItems(items: SearchResultItem[], query: string): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.tags && item.tags.some((t) => t.toLowerCase().includes(q)))
    )
    .slice(0, 12);
}

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchDialog({ isOpen, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [liveItems, setLiveItems] = useState<SearchResultItem[] | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  // Focus input and refresh live search index on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setQuery("");
      setResults([]);
      setSelectedIndex(0);

      fetch("/api/search")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { ok?: boolean; items?: SearchResultItem[] } | null) => {
          if (data?.ok && Array.isArray(data.items)) {
            setLiveItems(data.items);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Handle keyboard shortcuts (Escape, Arrows, Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        const selected = results[selectedIndex];
        onClose();
        router.push(selected.url);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose, router]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    startTransition(() => {
      const hits = liveItems
        ? filterLiveItems(liveItems, val)
        : searchStaticIndex(val);
      setResults(hits);
      setSelectedIndex(0);
    });
  };

  // Group results by category
  const groupedResults = results.reduce<Record<string, SearchResultItem[]>>(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {}
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 md:p-20 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Global Search"
          onClick={onClose}
        >
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: MOTION.dropdown.y, scale: 0.99 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: MOTION.dropdown.y, scale: 0.99 }
            }
            transition={{
              duration: MOTION.dropdown.duration,
              ease: EASE,
            }}
            className="w-full max-w-2xl overflow-hidden rounded-none bg-surface-elevated border border-token-subtle border-t-2 border-t-[var(--color-brand-copper)] shadow-2xl transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Bar */}
            <div className="flex items-center px-4 py-3 border-b border-token-subtle bg-surface-elevated">
              <Search className="w-5 h-5 text-token-accent shrink-0 mr-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleSearch}
                placeholder="Search faculty, research, courses, labs, news..."
                className="w-full bg-transparent text-token-primary placeholder:text-token-muted text-base sm:text-lg focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                  }}
                  className="p-1 text-token-muted hover:text-token-primary rounded-none"
                  aria-label="Clear query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <div className="hidden sm:flex items-center ml-2 text-xs text-token-muted border border-token-subtle px-1.5 py-0.5 rounded-none font-mono">
                <span>ESC</span>
              </div>
            </div>

            {/* Results Body */}
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
              {query.trim().length === 0 ? (
                <div className="py-8 text-center text-token-muted">
                  <Command className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">Type to search the department website</p>
                  <p className="text-xs mt-1 text-token-muted">
                    Try searching for &quot;Physical Metallurgy&quot;, &quot;indrani&quot;, &quot;Gleeble&quot;, or &quot;B.Tech&quot;
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="py-8 text-center text-token-muted">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">No results found for &quot;{query}&quot;</p>
                  <p className="text-xs mt-1">Check spelling or explore via the navigation menu.</p>
                </div>
              ) : (
                Object.entries(groupedResults).map(([category, items]) => (
                  <div key={category} className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-token-accent px-2">
                      {category}
                    </span>
                    <div className="space-y-1 mt-1">
                      {items.map((item) => {
                        const isSelected =
                          results.indexOf(item) === selectedIndex;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              onClose();
                              router.push(item.url);
                            }}
                            onMouseEnter={() =>
                              setSelectedIndex(results.indexOf(item))
                            }
                            className={`w-full text-left px-3 py-2.5 rounded-none flex items-start justify-between transition-colors border-l-2 ${
                              isSelected
                                ? "bg-surface-sunken border-l-[var(--color-brand-copper)] border-y border-r border-token-subtle"
                                : "border-l-transparent hover:bg-surface-sunken"
                            }`}
                          >
                            <div className="pr-4">
                              <p className="text-sm font-semibold text-token-primary">
                                {item.title}
                              </p>
                              <p className="text-xs text-token-muted line-clamp-1 mt-0.5">
                                {item.description}
                              </p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-token-accent shrink-0 mt-0.5 opacity-70" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer info */}
            <div className="px-4 py-2 bg-surface-sunken border-t border-token-subtle flex items-center justify-between text-xs text-token-muted font-mono">
              <span>{results.length} total indexed matches</span>
              <span className="hidden sm:inline">Use ↑ ↓ to navigate, Enter to select</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
