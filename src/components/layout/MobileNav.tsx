"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { X, ChevronDown, Search, ExternalLink } from "lucide-react";
import { MAIN_NAVIGATION } from "@/config/navigation";
import { SITE_CONFIG } from "@/config/site";
import { EASE, MOTION } from "@/motion/tokens";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

export function MobileNav({ isOpen, onClose, onOpenSearch }: MobileNavProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const toggleGroup = (title: string) => {
    setExpandedSection((prev) => (prev === title ? null : title));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          onClick={onClose}
        >
          <motion.div
            initial={shouldReduceMotion ? { x: 0 } : { x: "100%" }}
            animate={{ x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.35, ease: EASE }}
            className="w-full max-w-md h-full flex flex-col bg-surface-base border-l border-token-subtle border-l-2 border-l-[var(--color-brand-copper)] shadow-2xl overflow-y-auto rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header bar inside mobile nav */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 px-1.5 py-1 shrink-0">
                  <Image
                    src="/logo.png"
                    alt="MME Department Logo"
                    width={28}
                    height={28}
                    className="w-7 h-7 object-contain"
                  />
                  <span className="h-5 w-px bg-slate-300" aria-hidden="true" />
                  <Image
                    src="/media/iitkgp-logo.svg"
                    alt="IIT Kharagpur Crest"
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain"
                  />
                </div>
                <div>
                  <span className="block font-sans text-[11px] font-bold tracking-[0.14em] text-[#B84315] uppercase">
                    IIT KHARAGPUR
                  </span>
                  <span className="block font-sans text-xs font-semibold tracking-[0.06em] text-slate-900 uppercase mt-0.5">
                    Metallurgical & Materials Engg
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 rounded-none text-token-primary hover:bg-surface-sunken focus-ring"
                aria-label="Close navigation"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Search trigger button in mobile drawer */}
            <div className="px-5 py-3 border-b border-token-subtle bg-surface-base">
              <button
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-none bg-surface-elevated border border-token-subtle text-token-muted text-sm hover:border-token-accent transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-token-accent" />
                  Search directory, research, courses...
                </span>
                <span className="text-xs bg-surface-sunken px-2 py-0.5 rounded-none border border-token-subtle font-mono">
                  ⌘K
                </span>
              </button>
            </div>

            {/* Navigation Links Accordion */}
            <nav className="flex-1 px-5 py-4 space-y-2">
              {MAIN_NAVIGATION.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const isExpanded = expandedSection === item.title;

                return (
                  <div key={item.title} className="border-b border-token-subtle pb-2">
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className="font-sans text-base font-semibold tracking-wider text-token-primary hover:text-token-accent py-2"
                      >
                        {item.title}
                      </Link>
                      {hasChildren && (
                        <button
                          onClick={() => toggleGroup(item.title)}
                          className="p-2 text-token-muted hover:text-token-primary"
                          aria-expanded={isExpanded}
                          aria-label={`Toggle ${item.title} submenu`}
                        >
                          <ChevronDown
                            className={`w-5 h-5 transition-transform duration-250 ${
                              isExpanded ? "rotate-180 text-token-accent" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {hasChildren && isExpanded && (
                        <motion.div
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: MOTION.accordion.duration, ease: EASE }}
                          className="pl-4 pr-2 py-2 space-y-2 bg-surface-sunken rounded-none border-l-2 border-l-[var(--color-brand-copper)] mt-1 overflow-hidden"
                        >
                          {item.children?.map((sub) => (
                            <Link
                              key={sub.title}
                              href={sub.href}
                              onClick={onClose}
                              className="block py-1.5 text-sm font-medium text-token-secondary hover:text-token-primary"
                            >
                              <span>{sub.title}</span>
                              <p className="text-xs text-token-muted mt-0.5 line-clamp-1">
                                {sub.description}
                              </p>
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* Quick Institutional Links & Contacts in mobile footer */}
            <div className="p-5 bg-surface-sunken border-t border-token-subtle space-y-3 text-xs text-token-muted">
              <div className="flex items-center justify-between">
                <span>Official Institute Site</span>
                <a
                  href={SITE_CONFIG.links.iitkgp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-token-accent hover:underline"
                >
                  iitkgp.ac.in <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span>ERP Portal</span>
                <a
                  href={SITE_CONFIG.links.erp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-token-accent hover:underline"
                >
                  erp.iitkgp.ac.in <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="pt-2 text-token-muted">
                <p>{SITE_CONFIG.address.department}</p>
                <p>{SITE_CONFIG.address.institute}</p>
                <p>Phone: {SITE_CONFIG.contact.phone}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
