"use client";

import React, { useState, useEffect } from "react";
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

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparent
            ? "bg-gradient-to-b from-black/85 via-black/45 to-transparent border-b border-white/15 py-4 text-white"
            : "header-glass py-3.5 text-token-primary border-t-2 border-t-[var(--color-brand-copper)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Department Identity Logo with Dedicated Emblem Area */}
            <Link
              href="/"
              className="group flex items-center gap-3.5 focus-ring rounded-none pr-4"
              aria-label="Department of Metallurgical and Materials Engineering, IIT Kharagpur Homepage"
            >
              {/* Emblem / Logo Mark Slot */}
              <div className={`w-9 h-9 sm:w-10 sm:h-10 relative flex items-center justify-center border transition-colors shrink-0 ${
                isTransparent
                  ? "border-white/30 bg-white/10 group-hover:border-white"
                  : "border-token-accent/40 bg-token-accent/10 group-hover:border-token-accent group-hover:bg-token-accent/15"
              }`}>
                <svg
                  viewBox="0 0 36 36"
                  className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${
                    isTransparent ? "text-white" : "text-token-accent"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  {/* Stylized metallurgical crystal lattice & torch emblem */}
                  <polygon points="18,3 32,11 32,25 18,33 4,25 4,11" stroke="currentColor" fill="none" opacity="0.9" />
                  <line x1="18" y1="3" x2="18" y2="33" stroke="currentColor" opacity="0.5" />
                  <line x1="4" y1="11" x2="32" y2="25" stroke="currentColor" opacity="0.5" />
                  <line x1="4" y1="25" x2="32" y2="11" stroke="currentColor" opacity="0.5" />
                  <circle cx="18" cy="18" r="3.5" fill="currentColor" opacity="0.9" />
                </svg>
              </div>

              <div className="flex flex-col">
                <span className="font-sans text-[11px] sm:text-xs font-bold tracking-[0.24em] uppercase text-token-accent transition-colors">
                  IIT KHARAGPUR
                </span>
                <span
                  className={`font-sans text-xs sm:text-sm font-semibold tracking-[0.06em] uppercase transition-colors ${
                    isTransparent ? "text-white" : "text-token-primary"
                  }`}
                >
                  Metallurgical & Materials Engineering
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center space-x-8"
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
            <div className="flex items-center space-x-3">
              {/* Architectural Hairline Divider */}
              <div
                className={`hidden lg:block h-4 w-px transition-colors ${
                  isTransparent ? "bg-white/20" : "bg-token-subtle"
                }`}
                aria-hidden="true"
              />

              {/* Shorter, prominent search button with visual clarity */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-none border text-xs font-mono transition-all duration-200 focus-ring group ${
                  isTransparent
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
                    : "border-token-subtle bg-surface-elevated text-token-primary hover:border-token-accent hover:bg-surface-sunken"
                }`}
                aria-label="Search department website (Press Ctrl+K)"
                title="Search website (⌘K)"
              >
                <Search className="w-3.5 h-3.5 text-token-accent group-hover:scale-110 transition-transform" />
                <span className={`text-[11px] font-mono uppercase tracking-wider font-medium transition-colors ${
                  isTransparent ? "text-white/80 group-hover:text-white" : "text-token-muted group-hover:text-token-primary"
                }`}>
                  ⌘K
                </span>
              </button>

              {/* Mobile menu trigger (Rectilinear) */}
              <button
                onClick={() => setIsMobileNavOpen(true)}
                className={`lg:hidden p-2 rounded-none focus-ring transition-colors ${
                  isTransparent
                    ? "text-white hover:bg-white/10"
                    : "text-token-primary hover:bg-surface-sunken"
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
