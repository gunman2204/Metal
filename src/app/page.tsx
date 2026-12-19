import React from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutNewsSection } from "@/components/sections/AboutNewsSection";
import { MapTourSection } from "@/components/sections/MapTourSection";
import { HighlightsBandSection } from "@/components/sections/HighlightsBandSection";
import { AboutTourSection } from "@/components/sections/AboutTourSection";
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
    newsItems,
    mediaItems,
    siteConfig,
    homepageSections,
  ] = await Promise.all([
    getNewsItems(),
    getMediaItems(),
    getSiteConfigSetting(),
    getHomepageSectionsSetting(),
  ]);

  const activeSections = [...homepageSections]
    .filter((sec) => sec.enabled)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);

  const needsMembers = activeSections.some((s) => s.type === "people");
  const needsPillars = activeSections.some((s) => s.type === "research-pillars");
  const needsPrograms = activeSections.some((s) => s.type === "academics");

  const [members, researchPillars, academicPrograms] = await Promise.all([
    needsMembers ? getFacultyMembers() : Promise.resolve([]),
    needsPillars ? getResearchAreas() : Promise.resolve([]),
    needsPrograms ? getAcademicPrograms() : Promise.resolve([]),
  ]);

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
                heroSlides={siteConfig.heroSlides}
                announcements={siteConfig.announcements}
              />
            );
          case "about-news":
            return (
              <AboutNewsSection
                key={sec.id}
                legacyImage={siteConfig.legacyImage}
                newsItems={newsItems}
              />
            );
          case "map-tour":
            return (
              <MapTourSection
                key={sec.id}
                mediaItems={mediaItems}
              />
            );
          case "highlights":
            return (
              <HighlightsBandSection
                key={sec.id}
                researchImage={siteConfig.spotlightImage}
                facilitiesImage={siteConfig.facilitiesBannerImage}
                campusImage={siteConfig.aboutHeroImage}
              />
            );
          case "about-tour":
            return (
              <AboutTourSection
                key={sec.id}
                legacyImage={siteConfig.legacyImage}
                mediaItems={mediaItems}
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
