/**
 * CENTRALIZED PALETTE AND COLOR SYSTEM (MANDATORY SINGLE SOURCE OF TRUTH)
 *
 * All interface colors originate from this file.
 * Extracted and calibrated from IIT Kharagpur Metallurgical & Materials Engineering
 * visual presentation: "IITKGP_MME_website_visual_concepts.pptx".
 *
 * Primary palette: Molten Copper, Amber, Deep Charcoal, Warm Ivory, and White.
 */

export const CORE_PALETTE = {
  // Brand Metallurgical Colors
  copper: {
    DEFAULT: "#C75B2B", // Molten Copper (Primary Brand)
    hover: "#B34E22",
    light: "#D87345",
    muted: "rgba(199, 91, 43, 0.15)",
  },
  amber: {
    DEFAULT: "#E69A57", // Light Copper / Amber Accent
    hover: "#D68A45",
    subtle: "rgba(230, 154, 87, 0.15)",
  },
  stone: {
    warm: "#D9C7B4",
    border: "#DDD4CA",
    borderDark: "#C8C0B5",
    tint: "#EDE6DE",
  },
  // Charcoal / Slate Dark System
  charcoal: {
    deep: "#0B141B",    // Deep Charcoal Navy (Slide 1, 2, 4, 9, 11)
    surface: "#15212A", // Elevated Charcoal Slate (Slide 5, 6, 12)
    elevated: "#1D2D3A",// High elevation card / popover
    border: "rgba(255, 255, 255, 0.12)",
    borderStrong: "rgba(255, 255, 255, 0.22)",
  },
  // Ivory Light System
  ivory: {
    base: "#F7F2EA",    // Warm Ivory Page Base (Slide 3, 5, 7, 8, 10)
    card: "#FFFFFF",    // Crisp White Card on Ivory
    subtle: "#EFE9DF",  // Sunken / Inset Surface
    border: "#DDD4CA",  // Subtle Divider
    borderStrong: "#C8C0B5",
  },
  // Grayscale and Neutral Slates
  slate: {
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#0F172A",
  },
  text: {
    darkMuted: "#68717A", // Secondary on Ivory
    darkBody: "#3D4852",
    darkHeading: "#15212A",
    lightMuted: "#8E969B", // Secondary on Charcoal
    lightSecondary: "#D4DBDD",
    lightHeading: "#FFFFFF",
  },
} as const;

export interface ThemeSemanticTokens {
  surface: {
    base: string;
    elevated: string;
    sunken: string;
    popover: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
    accent: string;
    inverse: string;
  };
  border: {
    subtle: string;
    bold: string;
    focus: string;
  };
  interactive: {
    primaryBg: string;
    primaryHover: string;
    primaryText: string;
    secondaryBg: string;
    secondaryHover: string;
    secondaryText: string;
    outlineBorder: string;
    outlineHoverBorder: string;
  };
  overlay: {
    scrim: string;
    gradient: string;
  };
  header: {
    bg: string;
    border: string;
    shadow: string;
  };
}

export const lightTheme: ThemeSemanticTokens = {
  surface: {
    base: "#FFFFFF",
    elevated: "#FFFFFF",
    sunken: "#F1F5F9",
    popover: "#FFFFFF",
  },
  text: {
    primary: "#0F172A",
    secondary: "#334155",
    muted: "#64748B",
    accent: CORE_PALETTE.copper.DEFAULT,
    inverse: "#FFFFFF",
  },
  border: {
    subtle: "#E2E8F0",
    bold: "#CBD5E1",
    focus: CORE_PALETTE.copper.DEFAULT,
  },
  interactive: {
    primaryBg: CORE_PALETTE.copper.DEFAULT,
    primaryHover: CORE_PALETTE.copper.hover,
    primaryText: "#FFFFFF",
    secondaryBg: "#FFFFFF",
    secondaryHover: "#F1F5F9",
    secondaryText: "#0F172A",
    outlineBorder: "#E2E8F0",
    outlineHoverBorder: CORE_PALETTE.copper.DEFAULT,
  },
  overlay: {
    scrim: "rgba(255, 255, 255, 0.9)",
    gradient: "linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.98) 100%)",
  },
  header: {
    bg: "rgba(255, 255, 255, 0.88)",
    border: "rgba(203, 213, 225, 0.95)",
    shadow: "0 4px 24px -2px rgba(15, 23, 42, 0.08), 0 1px 4px 0 rgba(15, 23, 42, 0.04)",
  },
};

export const darkTheme: ThemeSemanticTokens = {
  surface: {
    base: CORE_PALETTE.charcoal.deep,
    elevated: CORE_PALETTE.charcoal.surface,
    sunken: "#080E13",
    popover: CORE_PALETTE.charcoal.elevated,
  },
  text: {
    primary: CORE_PALETTE.text.lightHeading,
    secondary: CORE_PALETTE.text.lightSecondary,
    muted: CORE_PALETTE.text.lightMuted,
    accent: CORE_PALETTE.amber.DEFAULT,
    inverse: CORE_PALETTE.charcoal.deep,
  },
  border: {
    subtle: CORE_PALETTE.charcoal.border,
    bold: CORE_PALETTE.charcoal.borderStrong,
    focus: CORE_PALETTE.amber.DEFAULT,
  },
  interactive: {
    primaryBg: CORE_PALETTE.copper.DEFAULT,
    primaryHover: CORE_PALETTE.copper.hover,
    primaryText: "#FFFFFF",
    secondaryBg: CORE_PALETTE.charcoal.surface,
    secondaryHover: CORE_PALETTE.charcoal.elevated,
    secondaryText: "#FFFFFF",
    outlineBorder: CORE_PALETTE.charcoal.borderStrong,
    outlineHoverBorder: CORE_PALETTE.amber.DEFAULT,
  },
  overlay: {
    scrim: "rgba(11, 20, 27, 0.76)",
    gradient: "linear-gradient(180deg, rgba(11,20,27,0.3) 0%, rgba(11,20,27,0.92) 100%)",
  },
  header: {
    bg: "rgba(11, 20, 27, 0.9)",
    border: "rgba(255, 255, 255, 0.14)",
    shadow: "0 4px 24px -2px rgba(0, 0, 0, 0.5), 0 1px 4px 0 rgba(0, 0, 0, 0.2)",
  },
};

export const overlayTheme: ThemeSemanticTokens = {
  ...darkTheme,
  surface: {
    base: "transparent",
    elevated: "rgba(21, 33, 42, 0.75)",
    sunken: "rgba(11, 20, 27, 0.85)",
    popover: CORE_PALETTE.charcoal.elevated,
  },
  border: {
    subtle: "rgba(255, 255, 255, 0.18)",
    bold: "rgba(255, 255, 255, 0.35)",
    focus: CORE_PALETTE.amber.DEFAULT,
  },
};

export const BRAND_TOKENS = {
  copper: CORE_PALETTE.copper.DEFAULT,
  amber: CORE_PALETTE.amber.DEFAULT,
  charcoalDeep: CORE_PALETTE.charcoal.deep,
  charcoalSurface: CORE_PALETTE.charcoal.surface,
  ivoryBase: CORE_PALETTE.ivory.base,
  white: "#FFFFFF",
  focusRing: CORE_PALETTE.copper.DEFAULT,
} as const;

