/**
 * HOMEPAGE SECTION REGISTRY
 *
 * Allows reordering, toggling, or reconfiguring homepage sections
 * cleanly without altering presentation components.
 */

export interface HomepageSectionItem {
  id: string;
  type:
    | "hero"
    | "explore"
    | "research-spotlight"
    | "legacy"
    | "research-pillars"
    | "people"
    | "academics"
    | "facilities"
    | "videos"
    | "news-events"
    | "marquee";
  title: string;
  telemetry: string;
  theme: "light" | "dark" | "overlay";
  enabled: boolean;
  order: number;
}

export const HOMEPAGE_SECTIONS: HomepageSectionItem[] = [
  {
    id: "hero",
    type: "hero",
    title: "Engineering the materials of tomorrow.",
    telemetry: "WELCOME",
    theme: "dark",
    enabled: true,
    order: 1,
  },
  {
    id: "news-events",
    type: "news-events",
    title: "News & Events",
    telemetry: "LATEST BULLETINS",
    theme: "light",
    enabled: true,
    order: 2, // Shifted directly below Hero for prompt academic visibility
  },
  {
    id: "explore",
    type: "explore",
    title: "Explore the department",
    telemetry: "DISCOVER",
    theme: "light",
    enabled: true,
    order: 3,
  },
  {
    id: "research-spotlight",
    type: "research-spotlight",
    title: "Small structures. Extraordinary possibilities.",
    telemetry: "RESEARCH SPOTLIGHT",
    theme: "dark",
    enabled: true,
    order: 4,
  },
  {
    id: "legacy",
    type: "legacy",
    title: "A legacy of discovery.",
    telemetry: "OUR STORY",
    theme: "light",
    enabled: true,
    order: 5,
  },
  {
    id: "research-pillars",
    type: "research-pillars",
    title: "Research that shapes what comes next.",
    telemetry: "RESEARCH PILLARS",
    theme: "dark",
    enabled: true,
    order: 6,
  },
  {
    id: "people",
    type: "people",
    title: "Our People",
    telemetry: "OUR PEOPLE",
    theme: "light",
    enabled: true,
    order: 7,
  },
  {
    id: "academics",
    type: "academics",
    title: "Academics",
    telemetry: "ACADEMICS",
    theme: "light",
    enabled: true,
    order: 8,
  },
  {
    id: "facilities",
    type: "facilities",
    title: "Inside the science.",
    telemetry: "FACILITIES",
    theme: "dark",
    enabled: true,
    order: 9,
  },
  {
    id: "videos",
    type: "videos",
    title: "See research in motion.",
    telemetry: "MEDIA & TOURS",
    theme: "light",
    enabled: true,
    order: 10,
  },
  {
    id: "marquee",
    type: "marquee",
    title: "Department Focus Domains",
    telemetry: "THRUSTS",
    theme: "light",
    enabled: true,
    order: 11,
  },
];
