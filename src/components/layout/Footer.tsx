"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ExternalLink, Mail, Phone, MapPin } from "lucide-react";
import { FOOTER_GROUPS } from "@/config/footer";
import { SITE_CONFIG } from "@/config/site";
import type { SiteConfigData } from "@/types";

interface FooterProps {
  siteConfig?: SiteConfigData;
}

export function Footer({ siteConfig }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="theme-dark bg-surface-base text-token-primary border-t border-token-subtle pt-16 sm:pt-20 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Callout: Ideas. Materials. Impact. (Slide 12) */}
        <div className="border-b border-token-subtle pb-12 sm:pb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <span className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-token-accent block mb-3">
              CONNECT
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary">
              Ideas. Materials. Impact.
            </h2>
            <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-xl">
              Build collaborations, find faculty, explore academic programs and discover groundbreaking metallurgical research.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-none bg-[var(--color-brand-copper)] text-white hover:bg-[var(--color-brand-copper)]/90 text-xs font-bold uppercase tracking-widest transition-all duration-200 focus-ring shadow-sm"
            >
              Contact Department <Mail className="w-4 h-4" />
            </Link>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-2 px-6 py-3 rounded-none border border-token-subtle bg-surface-elevated text-token-primary hover:border-token-accent hover:text-token-accent hover:bg-surface-sunken text-xs font-bold uppercase tracking-widest transition-all duration-300 w-fit focus-ring"
              aria-label="Scroll back to top of the page"
            >
              Back to Top <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Secondary Sitemap Column Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 py-12 sm:py-16 border-b border-token-subtle">
          {FOOTER_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-4">
              <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-token-accent">
                {group.heading}
              </h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.title}>
                    {link.isExternal ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-xs sm:text-sm text-token-muted hover:text-token-primary transition-colors duration-200"
                      >
                        {link.title}
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="font-sans text-xs sm:text-sm text-token-muted hover:text-token-primary transition-colors duration-200 block"
                      >
                        {link.title}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Official Department Identity & Contact Bar */}
        <div className="pt-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 text-xs text-token-muted">
          <div className="space-y-2">
            <p className="font-bold text-token-primary text-sm uppercase tracking-wider">
              {siteConfig?.name ?? SITE_CONFIG.name}
            </p>
            <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-token-muted">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-token-accent shrink-0" />
                {SITE_CONFIG.address.institute}, {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state} {SITE_CONFIG.address.postalCode}, {SITE_CONFIG.address.country}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-token-accent shrink-0" />
                {siteConfig?.phone ?? SITE_CONFIG.contact.phone}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-token-accent shrink-0" />
                {siteConfig?.email ?? SITE_CONFIG.contact.email}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-token-muted text-xs">
            <p>© {new Date().getFullYear()} IIT Kharagpur · Established 1954</p>
            <span className="hidden sm:inline">•</span>
            <Link href="/about" className="hover:text-token-primary transition-colors">
              About IIT KGP MME
            </Link>
            <span className="hidden sm:inline">•</span>
            <Link href="/contact" className="hover:text-token-primary transition-colors">
              Reach Us
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

