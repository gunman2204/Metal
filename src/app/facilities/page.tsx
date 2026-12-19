import React from "react";
import { getFacilities, getMediaItems } from "@/lib/cms";
import { FacilitiesTabbedContent } from "@/components/facilities/FacilitiesTabbedContent";

export const revalidate = 60;

export const metadata = {
  title: "Laboratories & Facilities | Characterization, Gleeble & Additive Labs",
  description:
    "Explore advanced research facilities at IIT Kharagpur MME: Field Emission TEM, FEG-SEM EBSD, Gleeble 3800 simulator, laser additive manufacturing, and high-performance computation.",
};

export default async function FacilitiesPage() {
  const [facilities, mediaItems] = await Promise.all([
    getFacilities(),
    getMediaItems(),
  ]);
  const tourMedia =
    mediaItems.find((m) => m.category === "tour") ?? mediaItems[0];

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            LABORATORIES & FACILITIES
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
            World-Class Characterization & Testing Infrastructure.
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-4 max-w-3xl font-light leading-relaxed">
            Premier instrumentation for atomic-resolution electron microscopy, thermo-mechanical physical simulation, and advanced materials processing.
          </p>
        </div>
      </section>

      <FacilitiesTabbedContent facilities={facilities} tourMedia={tourMedia} />
    </main>
  );
}
