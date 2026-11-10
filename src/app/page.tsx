import React from "react";
import { HOMEPAGE_SECTIONS } from "@/config/homepage";
import { HeroSection } from "@/components/sections/HeroSection";
import { ExploreSection } from "@/components/sections/ExploreSection";
import { ResearchSpotlightSection } from "@/components/sections/ResearchSpotlightSection";
import { AboutLegacySection } from "@/components/sections/AboutLegacySection";
import { ResearchPillarsSection } from "@/components/sections/ResearchPillarsSection";
import { PeopleSection } from "@/components/sections/PeopleSection";
import { AcademicsSection } from "@/components/sections/AcademicsSection";
import { FacilitiesSection } from "@/components/sections/FacilitiesSection";
import { VideoMediaSection } from "@/components/sections/VideoMediaSection";
import { NewsEventsSection } from "@/components/sections/NewsEventsSection";
import { MarqueeSection } from "@/components/sections/MarqueeSection";

export const metadata = {
  title: "Department of Metallurgical & Materials Engineering | IIT Kharagpur",
  description:
    "Official website of the Department of Metallurgical & Materials Engineering at IIT Kharagpur. Advancing the science, engineering, and discovery of metals, alloys, and futuristic materials since 1954.",
};

export default function HomePage() {
  const activeSections = [...HOMEPAGE_SECTIONS]
    .filter((sec) => sec.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <main className="w-full overflow-hidden">
      {activeSections.map((sec) => {
        switch (sec.type) {
          case "hero":
            return <HeroSection key={sec.id} />;
          case "explore":
            return <ExploreSection key={sec.id} />;
          case "research-spotlight":
            return <ResearchSpotlightSection key={sec.id} />;
          case "legacy":
            return <AboutLegacySection key={sec.id} />;
          case "research-pillars":
            return <ResearchPillarsSection key={sec.id} />;
          case "people":
            return <PeopleSection key={sec.id} />;
          case "academics":
            return <AcademicsSection key={sec.id} />;
          case "facilities":
            return <FacilitiesSection key={sec.id} />;
          case "videos":
            return <VideoMediaSection key={sec.id} />;
          case "news-events":
            return <NewsEventsSection key={sec.id} />;
          case "marquee":
            return <MarqueeSection key={sec.id} />;
          default:
            return null;
        }
      })}
    </main>
  );
}
