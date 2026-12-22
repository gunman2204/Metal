"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { FOOTER_GROUPS } from "@/config/footer";
import { SITE_CONFIG } from "@/config/site";
import type { SiteConfigData } from "@/types";

interface FooterProps {
  siteConfig?: SiteConfigData;
}

function XBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function YoutubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Footer({ siteConfig }: FooterProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socialItems = [
    {
      label: "X (Twitter)",
      href: SITE_CONFIG.social.x,
      icon: XBrandIcon,
    },
    {
      label: "YouTube",
      href: SITE_CONFIG.social.youtube,
      icon: YoutubeIcon,
    },
    {
      label: "Facebook",
      href: SITE_CONFIG.social.facebook,
      icon: FacebookIcon,
    },
    {
      label: "LinkedIn",
      href: SITE_CONFIG.social.linkedin,
      icon: LinkedinIcon,
    },
    {
      label: "Instagram",
      href: SITE_CONFIG.social.instagram,
      icon: InstagramIcon,
    },
  ];

  return (
    <footer className="theme-dark bg-[#0B141B] text-white border-t border-white/10 pt-14 pb-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Minimal Grid: Identity + 2 Link Columns + Social Links */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Identity: MME Department Logo + IIT KGP Crest */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2.5 bg-white/95 border border-white/25 px-2.5 py-2 shrink-0 shadow-sm">
                <Image
                  src="/logo.png"
                  alt="MME Department Logo"
                  width={44}
                  height={44}
                  className="w-10 h-10 sm:w-11 sm:h-11 object-contain"
                />
                <span className="h-9 w-px bg-slate-300 shrink-0" aria-hidden="true" />
                <Image
                  src="/media/iitkgp-logo.svg"
                  alt="IIT Kharagpur Official Crest"
                  width={38}
                  height={38}
                  className="w-9 h-9 sm:w-10 sm:h-10 object-contain"
                />
              </div>
              <div>
                <span className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-brand-amber)] block">
                  IIT KHARAGPUR · EST. 1954
                </span>
                <p className="font-serif text-xl text-white leading-snug mt-0.5">
                  {siteConfig?.name ?? SITE_CONFIG.name}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--color-brand-amber)] shrink-0" />
                {SITE_CONFIG.address.institute}, {SITE_CONFIG.address.city},{" "}
                {SITE_CONFIG.address.state} {SITE_CONFIG.address.postalCode}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[var(--color-brand-amber)] shrink-0" />
                  {siteConfig?.phone ?? SITE_CONFIG.contact.phone}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--color-brand-amber)] shrink-0" />
                  {siteConfig?.email ?? SITE_CONFIG.contact.email}
                </span>
              </div>
            </div>
          </div>

          {/* 2 Minimal Link Columns */}
          {FOOTER_GROUPS.map((group) => (
            <div key={group.heading} className="md:col-span-2 space-y-3.5">
              <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-brand-amber)]">
                {group.heading}
              </h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.title}>
                    {link.isExternal ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-xs sm:text-sm text-slate-300 hover:text-white hover:underline transition-colors"
                      >
                        {link.title}
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="font-sans text-xs sm:text-sm text-slate-300 hover:text-white hover:underline transition-colors block"
                      >
                        {link.title}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Social Media Channels + Back to Top */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-brand-amber)]">
              Follow IIT Kharagpur
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="w-9 h-9 border border-white/15 bg-white/5 text-slate-300 hover:text-white hover:border-[var(--color-brand-copper)] hover:bg-[var(--color-brand-copper)] flex items-center justify-center transition-colors focus-ring"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 bg-white/5 text-white hover:border-[var(--color-brand-amber)] hover:text-[var(--color-brand-amber)] text-[11px] font-bold uppercase tracking-widest transition-colors focus-ring cursor-pointer"
              aria-label="Scroll back to top of the page"
            >
              Back to Top <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Department of Metallurgical & Materials Engineering, IIT Kharagpur
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            योगः कर्मसु कौशलम् · Est. 1954
          </p>
        </div>
      </div>
    </footer>
  );
}
