/**
 * HOMEPAGE SECTION REGISTRY
 * Streamlined to 4 focused sections by default so visitors quickly reach key portals without redundancy.
 */

export interface HomepageSectionItem {
  id: string;
  type:
    | "hero"
    | "about-news"
    | "map-tour"
    | "about-tour"
    | "news-events"
    | "marquee"
    | "explore"
    | "research-spotlight"
    | "legacy"
    | "research-pillars"
    | "people"
    | "academics"
    | "facilities"
    | "videos";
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
    title: "Hero Carousel & Notices Ribbon",
    telemetry: "WELCOME",
    theme: "dark",
    enabled: true,
    order: 1,
  },
  {
    id: "about-news",
    type: "about-news",
    title: "About Department & Latest News",
    telemetry: "OUR STORY & BULLETINS",
    theme: "light",
    enabled: true,
    order: 2,
  },
  {
    id: "map-tour",
    type: "map-tour",
    title: "Campus Location Map & Department Tour Video",
    telemetry: "VISIT & VIRTUAL TOUR",
    theme: "light",
    enabled: true,
    order: 3,
  },
  {
    id: "marquee",
    type: "marquee",
    title: "Department Research Focus Strip",
    telemetry: "THRUSTS",
    theme: "light",
    enabled: true,
    order: 4,
  },
];
