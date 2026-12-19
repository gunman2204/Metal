import React from "react";
import { ExternalLink, Globe, BookOpen, GraduationCap, Code2 } from "lucide-react";
import type { SocialLinks } from "@/types";

interface SocialLinksBarProps {
  socialLinks?: SocialLinks;
  compact?: boolean;
  darkSurface?: boolean;
}

export function SocialLinksBar({
  socialLinks,
  compact = false,
  darkSurface = false,
}: SocialLinksBarProps) {
  if (!socialLinks) return null;

  const allEntries: Array<{
    key: keyof SocialLinks;
    label: string;
    href?: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "linkedin",
      label: "LinkedIn",
      href: socialLinks.linkedin,
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      key: "googleScholar",
      label: "Google Scholar",
      href: socialLinks.googleScholar,
      icon: <GraduationCap className="w-3.5 h-3.5" />,
    },
    {
      key: "orcid",
      label: "ORCID",
      href: socialLinks.orcid,
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      key: "researchGate",
      label: "ResearchGate",
      href: socialLinks.researchGate,
      icon: <ExternalLink className="w-3.5 h-3.5" />,
    },
    {
      key: "github",
      label: "GitHub",
      href: socialLinks.github,
      icon: <Code2 className="w-3.5 h-3.5" />,
    },
    {
      key: "twitter",
      label: "X / Twitter",
      href: socialLinks.twitter,
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      key: "website",
      label: "Website",
      href: socialLinks.website,
      icon: <Globe className="w-3.5 h-3.5" />,
    },
  ];
  const entries = allEntries.filter((item) => Boolean(item.href));

  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {entries.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          title={item.label}
          className={`inline-flex items-center gap-1.5 border transition-colors ${
            compact ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs font-medium"
          } ${
            darkSurface
              ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
              : "border-token-subtle bg-surface-base text-token-primary hover:border-token-accent hover:text-token-accent"
          }`}
        >
          {item.icon}
          {!compact && <span>{item.label}</span>}
        </a>
      ))}
    </div>
  );
}
