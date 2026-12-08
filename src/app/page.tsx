import React from "react";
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
import {
  getAcademicPrograms,
  getFacultyMembers,
  getHomepageSectionsSetting,
  getMediaItems,
  getNewsItems,
  getResearchAreas,
  getSiteConfigSetting,
} from "@/lib/cms";

export const revalidate = 60;

export const metadata = {
  title: "Department of Metallurgical & Materials Engineering | IIT Kharagpur",
  description:
    "Official website of the Department of Metallurgical & Materials Engineering at IIT Kharagpur. Advancing the science, engineering, and discovery of metals, alloys, and futuristic materials since 1954.",
};

export default async function HomePage() {
  const [
    members,
    researchPillars,
    academicPrograms,
    newsItems,
    mediaItems,
    siteConfig,
    homepageSections,
  ] = await Promise.all([
    getFacultyMembers(),
    getResearchAreas(),
    getAcademicPrograms(),
    getNewsItems(),
    getMediaItems(),
    getSiteConfigSetting(),
    getHomepageSectionsSetting(),
  ]);

  const activeSections = [...homepageSections]
    .filter((sec) => sec.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <main className="w-full overflow-hidden">
      {activeSections.map((sec) => {
        switch (sec.type) {
          case "hero":
            return (
              <HeroSection
                key={sec.id}
                heroImage={siteConfig.heroImage}
                heroSubtitle={siteConfig.heroSubtitle}
              />
            );
          case "explore":
            return <ExploreSection key={sec.id} />;
          case "research-spotlight":
            return (
              <ResearchSpotlightSection
                key={sec.id}
                spotlightImage={siteConfig.spotlightImage}
              />
            );
          case "legacy":
            return (
              <AboutLegacySection
                key={sec.id}
                legacyImage={siteConfig.legacyImage}
              />
            );
          case "research-pillars":
            return (
              <ResearchPillarsSection key={sec.id} pillars={researchPillars} />
            );
          case "people":
            return <PeopleSection key={sec.id} members={members} />;
          case "academics":
            return (
              <AcademicsSection key={sec.id} programs={academicPrograms} />
            );
          case "facilities":
            return (
              <FacilitiesSection
                key={sec.id}
                bannerImage={siteConfig.facilitiesBannerImage}
              />
            );
          case "videos":
            return <VideoMediaSection key={sec.id} mediaItems={mediaItems} />;
          case "news-events":
            return <NewsEventsSection key={sec.id} items={newsItems} />;
          case "marquee":
            return <MarqueeSection key={sec.id} />;
          default:
            return null;
        }
      })}
    </main>
  );
}
