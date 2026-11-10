/**
 * CENTRALIZED TYPOGRAPHY SYSTEM
 *
 * Single source of truth for text hierarchies, font families, sizes,
 * line-heights, letter-spacing, and semantic color mapping across the website.
 */

import React from "react";

export type TypographyRole =
  | "heroHeading"
  | "pageHeading"
  | "sectionHeading"
  | "subsectionHeading"
  | "cardTitle"
  | "editorialDisplay"
  | "primaryBody"
  | "secondaryBody"
  | "supportingDescription"
  | "eyebrow"
  | "caption"
  | "metadata"
  | "navigationText"
  | "buttonText"
  | "linkText"
  | "footerHeading"
  | "footerLink"
  | "textOverImages";

export interface TypographyDefinition {
  as: keyof React.JSX.IntrinsicElements;
  fontFamily: "serif" | "sans" | "mono";
  className: string;
  description: string;
}

export const TYPOGRAPHY_ROLES: Record<TypographyRole, TypographyDefinition> = {
  heroHeading: {
    as: "h1",
    fontFamily: "serif",
    className: "font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.02em] leading-[1.08] text-token-primary",
    description: "Main cinematic statement on homepage hero",
  },
  pageHeading: {
    as: "h1",
    fontFamily: "serif",
    className: "font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.15] text-token-primary",
    description: "Top-level heading for interior pages (About, Research, People)",
  },
  sectionHeading: {
    as: "h2",
    fontFamily: "serif",
    className: "font-serif text-2xl sm:text-3xl md:text-4xl lg:text-4.5xl font-normal tracking-[-0.01em] leading-[1.2] text-token-primary",
    description: "Primary functional section headings across pages",
  },
  subsectionHeading: {
    as: "h3",
    fontFamily: "serif",
    className: "font-serif text-xl sm:text-2xl font-medium tracking-tight leading-[1.3] text-token-primary",
    description: "Group, category, or pillar titles inside a section",
  },
  cardTitle: {
    as: "h4",
    fontFamily: "sans",
    className: "font-sans text-base sm:text-lg font-bold uppercase tracking-[0.06em] leading-snug text-token-primary",
    description: "Directory card and feature card headers",
  },
  editorialDisplay: {
    as: "p",
    fontFamily: "serif",
    className: "font-serif italic text-2xl sm:text-3xl md:text-4xl font-normal leading-[1.25] text-token-accent",
    description: "Italicized editorial phrases and poetic callouts",
  },
  primaryBody: {
    as: "p",
    fontFamily: "sans",
    className: "font-sans text-base sm:text-lg font-normal leading-relaxed text-token-secondary",
    description: "Standard narrative paragraphs and introductory descriptions",
  },
  secondaryBody: {
    as: "p",
    fontFamily: "sans",
    className: "font-sans text-sm sm:text-base font-normal leading-relaxed text-token-muted",
    description: "Supporting card descriptions and secondary text",
  },
  supportingDescription: {
    as: "p",
    fontFamily: "sans",
    className: "font-sans text-base sm:text-lg font-light leading-relaxed text-token-secondary",
    description: "Lead paragraphs below section headers",
  },
  eyebrow: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-token-accent inline-block",
    description: "Section telemetry tags and category labels (e.g. 01 / HOME)",
  },
  caption: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-xs sm:text-sm font-normal leading-normal text-token-muted",
    description: "Image captions, footnotes, and fine print",
  },
  metadata: {
    as: "span",
    fontFamily: "mono",
    className: "font-mono text-xs uppercase tracking-[0.12em] text-token-muted",
    description: "Dates, slide counters, room numbers, catalog codes",
  },
  navigationText: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-xs sm:text-sm font-medium uppercase tracking-[0.12em] text-token-primary hover:text-token-accent transition-colors duration-200",
    description: "Primary header and dropdown navigation labels",
  },
  buttonText: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]",
    description: "Labels on buttons and high-emphasis links",
  },
  linkText: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-sm font-medium tracking-wide text-token-accent hover:underline",
    description: "In-line hyperlinks and interactive indicators",
  },
  footerHeading: {
    as: "h4",
    fontFamily: "sans",
    className: "font-sans text-xs font-bold uppercase tracking-[0.18em] text-token-muted",
    description: "Footer category headers",
  },
  footerLink: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-sm font-normal text-token-secondary hover:text-token-primary transition-colors duration-200",
    description: "Footer sitemap navigation links",
  },
  textOverImages: {
    as: "span",
    fontFamily: "sans",
    className: "font-sans text-sm font-medium text-white drop-shadow-sm",
    description: "Labels directly superimposed on photographic surfaces",
  },
};

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  role: TypographyRole;
  as?: keyof React.JSX.IntrinsicElements;
  children: React.ReactNode;
  className?: string;
}

export function Typography({
  role,
  as,
  children,
  className = "",
  ...props
}: TypographyProps) {
  const config = TYPOGRAPHY_ROLES[role];
  const Component = as || config.as;

  return React.createElement(
    Component,
    {
      className: `${config.className} ${className}`.trim(),
      ...props,
    },
    children
  );
}

