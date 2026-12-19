import React from "react";
import Image from "next/image";
import { getAlumniStories, getSiteConfigSetting } from "@/lib/cms";
import { AboutTabbedContent } from "@/components/about/AboutTabbedContent";

export const revalidate = 60;

export const metadata = {
  title: "About the Department | History, Vision & Leadership",
  description:
    "Learn about the 70-year history of the Department of Metallurgical & Materials Engineering at IIT Kharagpur, our vision, mission, and administrative leadership.",
};

export default async function AboutPage() {
  const [alumniStories, siteConfig] = await Promise.all([
    getAlumniStories(),
    getSiteConfigSetting(),
  ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10 max-w-4xl">
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-2">
              OVERVIEW
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-white leading-[1.12]">
              Seven Decades of Metallurgical Excellence & Discovery
            </h1>
            <p className="font-sans text-base sm:text-lg text-slate-300 mt-3 max-w-3xl font-light leading-relaxed">
              Founded in 1954 as a cornerstone department of India’s first IIT, advancing physical metallurgy, extractive processes, and functional materials engineering.
            </p>
          </div>

          <div className="relative aspect-[21/7] max-h-[360px] w-full overflow-hidden border border-white/20 shadow-lg bg-slate-900">
            <Image
              src={siteConfig.aboutHeroImage || "/media/building_image.jpeg"}
              alt="Department of Metallurgical & Materials Engineering Building, IIT Kharagpur"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white text-xs sm:text-sm font-mono">
              <span>IIT Kharagpur · Metallurgical & Materials Engineering</span>
              <span>Est. 1954</span>
            </div>
          </div>
        </div>
      </section>

      <AboutTabbedContent alumniStories={alumniStories} />
    </main>
  );
}
