"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Search, Menu, ChevronDown } from "lucide-react";
import { MAIN_NAVIGATION } from "@/config/navigation";
import { SearchDialog } from "@/components/search/SearchDialog";
import { MobileNav } from "@/components/layout/MobileNav";
import { EASE, MOTION } from "@/motion/tokens";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  // Detect scroll for backdrop blur and shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keyboard shortcut Ctrl/Cmd + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isHome = pathname === "/";
  // Transparent only when on the homepage hero and not scrolled
  const isTransparent = isHome && !isScrolled;

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparent
            ? "bg-gradient-to-b from-black/85 via-black/45 to-transparent border-b border-white/15 py-4 text-white"
            : "header-glass py-3.5 text-token-primary border-t-2 border-t-[var(--color-brand-copper)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 min-w-0">
            {/* Department Identity Logo: MME Logo + IIT Kharagpur Crest */}
            <Link
              href="/"
              className="group flex items-center gap-2 sm:gap-3 focus-ring rounded-none min-w-0 flex-1 lg:flex-initial pr-1 sm:pr-3"
              aria-label="Department of Metallurgical and Materials Engineering, IIT Kharagpur Homepage"
            >
              <div
                className={`flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2 py-1 border transition-all shrink-0 ${
                  isTransparent
                    ? "border-white/30 bg-white/95 group-hover:border-white shadow-sm"
                    : "border-slate-300 bg-white group-hover:border-slate-400 shadow-xs"
                }`}
              >
                <Image
                  src="/logo.png"
                  alt="MME Department Logo"
                  width={36}
                  height={36}
                  className="w-6 h-6 sm:w-8 sm:h-8 object-contain shrink-0"
                  priority
                />
                <span className="h-5 sm:h-6 w-px bg-slate-300 shrink-0" aria-hidden="true" />
                <Image
                  src="/media/iitkgp-logo.svg"
                  alt="IIT Kharagpur Official Crest"
                  width={32}
                  height={32}
                  className="w-6 h-6 sm:w-8 sm:h-8 object-contain shrink-0"
                  priority
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span
                  className={`font-sans text-[10px] sm:text-[11px] font-bold tracking-[0.16em] sm:tracking-[0.22em] uppercase truncate transition-colors ${
                    isTransparent ? "text-[var(--color-brand-amber)]" : "text-[#B84315]"
                  }`}
                >
                  IIT KHARAGPUR
                </span>
                <span
                  className={`font-sans text-[11px] sm:text-[13px] font-semibold tracking-[0.03em] sm:tracking-[0.05em] uppercase leading-tight truncate transition-colors ${
                    isTransparent ? "text-white" : "text-slate-900"
                  }`}
                >
                  <span className="sm:hidden">MME Department</span>
                  <span className="hidden sm:inline">Metallurgical & Materials Engineering</span>
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center space-x-6 xl:space-x-7"
              aria-label="Main Navigation"
            >
              {MAIN_NAVIGATION.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                const hasChildren = item.children && item.children.length > 0;
                const isHovered = hoveredNav === item.title;

                return (
                  <div
                    key={item.title}
                    className="relative"
                    onMouseEnter={() => setHoveredNav(item.title)}
                    onMouseLeave={() => setHoveredNav(null)}
                  >
                    <Link
                      href={item.href}
                      className={`font-sans text-xs font-semibold tracking-[0.14em] uppercase py-2 flex items-center gap-1 transition-colors ${
                        isActive
                          ? "text-token-accent font-bold"
                          : isTransparent
                          ? "text-white/85 hover:text-white"
                          : "text-token-primary hover:text-token-accent"
                      }`}
                    >
                      {item.title}
                      {hasChildren && (
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-250 ease-out ${
                            isHovered
                              ? "rotate-180 text-token-accent opacity-100"
                              : "opacity-60"
                          }`}
                        />
                      )}
                    </Link>

                    {/* Animated Rectilinear Editorial Dropdown Menu */}
                    <AnimatePresence>
                      {hasChildren && isHovered && (
                        <motion.div
                          key={`dropdown-${item.title}`}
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
                          className="absolute top-full left-0 w-80 rounded-none bg-surface-elevated border border-token-subtle border-t-2 border-t-[var(--color-brand-copper)] shadow-2xl p-2 z-50 overflow-hidden"
                          role="menu"
                        >
                          {/* Mini Category Header */}
                          <div className="px-3 pt-2 pb-1.5 border-b border-token-subtle/70 mb-1 flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-token-accent">
                              {item.title} DIRECTORY
                            </span>
                            <span className="font-mono text-[9px] text-token-muted uppercase">
                              IIT KGP · MME
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            {item.children?.map((sub, idx) => (
                              <motion.div
                                key={sub.title}
                                initial={
                                  shouldReduceMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, x: -4 }
                                }
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.2,
                                  delay: idx * MOTION.dropdown.stagger,
                                  ease: EASE,
                                }}
                              >
                                <Link
                                  href={sub.href}
                                  role="menuitem"
                                  className="group/item block px-3 py-2.5 rounded-none border-l-2 border-transparent hover:border-l-[var(--color-brand-copper)] hover:bg-surface-sunken transition-all duration-200"
                                >
                                  <p className="font-sans text-xs font-bold uppercase tracking-wider text-token-primary group-hover/item:text-token-accent transition-colors">
                                    {sub.title}
                                  </p>
                                  <p className="font-sans text-[11px] text-token-muted mt-0.5 line-clamp-1 group-hover/item:text-token-secondary transition-colors">
                                    {sub.description}
                                  </p>
                                </Link>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* Header Right Actions: Search + Mobile Menu */}
            <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
              {/* Architectural Hairline Divider */}
              <div
                className={`hidden lg:block h-5 w-px transition-colors ${
                  isTransparent ? "bg-white/25" : "bg-slate-300"
                }`}
                aria-hidden="true"
              />

              {/* Clean, symmetrical search trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className={`inline-flex items-center justify-center gap-2 h-9 px-2.5 sm:px-3 border text-xs font-mono transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-copper)] cursor-pointer shrink-0 ${
                  isTransparent
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
                    : "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:border-slate-400"
                }`}
                aria-label="Search department website (Press Ctrl+K)"
                title="Search website (⌘K)"
              >
                <Search className="w-3.5 h-3.5 text-token-accent shrink-0" />
                <span
                  className={`hidden sm:inline text-[11px] font-mono font-medium leading-none ${
                    isTransparent ? "text-white/85" : "text-slate-600"
                  }`}
                >
                  ⌘K
                </span>
              </button>

              {/* Mobile menu trigger (Rectilinear) */}
              <button
                onClick={() => setIsMobileNavOpen(true)}
                className={`lg:hidden p-1.5 sm:p-2 rounded-none focus-ring transition-colors shrink-0 ${
                  isTransparent
                    ? "text-white hover:bg-white/10"
                    : "text-slate-900 hover:bg-slate-100"
                }`}
                aria-label="Open mobile navigation menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Global Search Dialog Modal */}
      <SearchDialog
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />
    </>
  );
}
