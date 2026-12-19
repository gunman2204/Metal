"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Bell, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { SiteAnnouncement } from "@/types";

interface AnnouncementRibbonProps {
  announcements?: SiteAnnouncement[];
}

export function AnnouncementRibbon({
  announcements = [],
}: AnnouncementRibbonProps) {
  const activeItems = announcements.filter((a) => a.enabled && a.title.trim());
  const [index, setIndex] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (activeItems.length <= 1 || collapsed) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeItems.length, collapsed]);

  if (activeItems.length === 0) return null;

  const current = activeItems[index % activeItems.length];
  const isExternal = /^https?:\/\//i.test(current.href);

  const accentBorder =
    current.accent === "emerald"
      ? "border-l-emerald-400"
      : current.accent === "navy"
        ? "border-l-sky-400"
        : "border-l-[var(--color-brand-amber)]";

  if (collapsed) {
    return (
      <div className="relative px-4 sm:px-6 lg:px-0 mb-4 lg:mb-0 lg:absolute lg:right-0 lg:top-24 sm:lg:top-28 z-30 flex justify-end">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-2 bg-[#101C26]/90 hover:bg-[#162735] text-white border border-white/20 lg:border-r-0 border-l-4 border-l-[var(--color-brand-amber)] px-3.5 py-2 shadow-xl backdrop-blur-md cursor-pointer transition-colors"
          aria-label="Show notice"
        >
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <Bell className="w-3.5 h-3.5 text-amber-300" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            Notice
          </span>
        </button>
      </div>
    );
  }

  const titleNode = (
    <span className="flex items-start justify-between gap-2.5 group">
      <span className="font-serif text-sm leading-snug text-white group-hover:text-amber-300 transition-colors line-clamp-2">
        {current.title}
      </span>
      <ArrowUpRight className="w-4 h-4 text-amber-300 shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
    </span>
  );

  return (
    <motion.aside
      initial={{ x: 64, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Latest notice"
      className="relative px-4 sm:px-6 lg:px-0 mb-4 lg:mb-0 lg:absolute lg:right-0 lg:top-24 sm:lg:top-28 z-30 w-full max-w-[300px] ml-auto"
    >
      <div
        className={`bg-[#0E1922]/92 backdrop-blur-md border border-white/20 lg:border-r-0 border-l-4 ${accentBorder} shadow-2xl text-white`}
      >
        {/* Ultra-minimal controls row */}
        <div className="flex items-center justify-between px-3 py-1 border-b border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <div className="flex items-center gap-0.5">
            {activeItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setIndex(
                      (prev) =>
                        (prev - 1 + activeItems.length) % activeItems.length
                    )
                  }
                  aria-label="Previous notice"
                  className="p-0.5 text-white/60 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setIndex((prev) => (prev + 1) % activeItems.length)
                  }
                  aria-label="Next notice"
                  className="p-0.5 text-white/60 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Hide notice"
              className="p-0.5 text-white/50 hover:text-white ml-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title-only clickable notice */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.2 }}
            className="px-3.5 py-2.5"
          >
            {current.href ? (
              isExternal ? (
                <a
                  href={current.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {titleNode}
                </a>
              ) : (
                <Link href={current.href}>{titleNode}</Link>
              )
            ) : (
              <p className="font-serif text-sm leading-snug text-white line-clamp-2">
                {current.title}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
