/**
 * CENTRAL MOTION SYSTEM (MANDATORY SINGLE SOURCE OF TRUTH)
 *
 * All durations, delays, staggers, distances, easing curves, zoom levels,
 * spring parameters, and scroll ranges live in this central file.
 * Zero arbitrary motion values inside components.
 */

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION = {
  reveal: {
    duration: 0.9,
    y: 28,
    stagger: 0.08,
    viewport: { once: true, amount: 0.15 },
  },

  heroMask: {
    duration: 1.15,
    lineDelay: 0.3,
    lineStagger: 0.14,
    offsetY: "112%", // Line masked reveal translation from 112% to 0%
  },

  entrance: {
    nav: 0.2,
    navDistance: 16, // Fade and slide down 16px
    telemetry: 0.15,
    image: 0.5,
    sub: 0.9,
    subDistance: 18, // Fade and rise 18px
    ctas: 1.05,
    stats: 1.25,
  },

  imageZoom: {
    from: 1.18,
    to: 1.08,
    duration: 1.8,
  },

  parallax: {
    from: "-4%",
    to: "6%",
    offset: ["start start", "end start"] as const,
  },

  hover: {
    titleShift: 8, // Interactive index titles shift horizontally
    iconShift: 4,  // Arrow icons move diagonally 4px
    zoom: 1.05,    // Image frames slowly zoom
    zoomDuration: 1.4,
    microDuration: 0.5,
  },

  spotlight: {
    stiffness: 140,
    damping: 22,
    mass: 0.6,
    scale: 1.04,
    rotation: 2.5, // Subtle dynamic rotation degrees
  },

  accordion: {
    duration: 0.55,
    iconRotate: 45, // Plus icon rotates 45 degrees
  },

  marquee: {
    seconds: 48, // CSS marquee keyframe duration
  },

  dropdown: {
    duration: 0.28,
    exitDuration: 0.18,
    y: 8,       // Popover entrance translation offset (8px)
    stagger: 0.04,
  },
} as const;

