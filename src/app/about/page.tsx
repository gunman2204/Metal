import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getAlumniStories, getSiteConfigSetting } from "@/lib/cms";
import { CheckCircle2, Award, Compass } from "lucide-react";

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
    <main className="theme-light bg-surface-base text-token-primary min-h-screen">
      {/* -----------------------------------------------------------------
          HERO HEADER & ARCHIVAL IMAGE (Shade 1: Pure White Base)
          ----------------------------------------------------------------- */}
      <section className="bg-surface-base pt-28 sm:pt-36 pb-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Typography */}
          <div className="mb-10 sm:mb-14 max-w-4xl">
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
              OVERVIEW
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight text-token-primary leading-[1.12]">
              Seven Decades of Metallurgical Excellence & Discovery
            </h1>
            <p className="font-sans text-base sm:text-lg text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
              Founded in 1954 as one of the cornerstone departments of India’s first Indian Institute of Technology, we spearhead fundamental physical metallurgy, extractive processes, and futuristic functional materials engineering.
            </p>
          </div>

          {/* Hero Panoramic Image Frame */}
          <div className="relative aspect-[21/8] w-full overflow-hidden border border-token-subtle shadow-sm bg-black/5">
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

      {/* -----------------------------------------------------------------
          SECTION 1: OUR LEGACY SINCE 1954 (Shade 2: Architectural Slate Band)
          ----------------------------------------------------------------- */}
      <section id="history" className="bg-surface-sunken py-16 sm:py-24 border-y border-token-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Eyebrow + Heading */}
            <div className="lg:col-span-4">
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
                HERITAGE
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary leading-tight">
                Our Legacy Since 1954
              </h2>
              <p className="font-sans text-xs text-token-muted mt-3 uppercase tracking-wider font-mono">
                From Historic Hijli to National Frontiers
              </p>
            </div>

            {/* Right Column: Narrative + Pure White Stat Cards */}
            <div className="lg:col-span-8 space-y-6 text-token-secondary font-sans text-base leading-relaxed">
              <p>
                In 1951, the Indian Institute of Technology Kharagpur was established at the historic site of the Hijli Detention Camp. Three years later, in 1954, the Department of Metallurgical Engineering was created to supply the nation with scientific leadership in steelmaking, mineral processing, and physical metallurgy.
              </p>
              <p>
                Over the subsequent decades, the department evolved to encompass advanced functional materials, nanomaterials, high-entropy alloys, and additive manufacturing. Today, our researchers lead national initiatives in aerospace alloys, defense armor, decarbonized ironmaking, and clean energy storage.
              </p>

              {/* Elevated Crisp White Stat Cards on Slate-100 Background */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="p-5 bg-white border border-token-subtle shadow-sm hover:border-token-accent transition-colors">
                  <p className="font-serif text-3xl font-normal text-token-accent">1954</p>
                  <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                    Established
                  </p>
                </div>
                <div className="p-5 bg-white border border-token-subtle shadow-sm hover:border-token-accent transition-colors">
                  <p className="font-serif text-3xl font-normal text-token-accent">3,500+</p>
                  <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                    Alumni Network
                  </p>
                </div>
                <div className="p-5 bg-white border border-token-subtle shadow-sm hover:border-token-accent transition-colors">
                  <p className="font-serif text-3xl font-normal text-token-accent">₹ 40+ Cr</p>
                  <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                    Active Grants
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -----------------------------------------------------------------
          SECTION 2: VISION & MISSION (Shade 1: Pure White Base)
          ----------------------------------------------------------------- */}
      <section id="vision" className="bg-surface-base py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 sm:mb-12">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              STRATEGIC DIRECTION
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Vision & Educational Mission
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vision Card */}
            <div className="p-8 sm:p-10 border border-token-subtle bg-surface-sunken space-y-4 shadow-sm hover:border-token-accent transition-all">
              <div className="w-10 h-10 border border-[var(--color-brand-copper)]/40 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
                VISION
              </span>
              <h3 className="font-serif text-2xl font-normal text-token-primary">
                Pioneering Global Materials Leadership
              </h3>
              <p className="font-sans text-token-secondary leading-relaxed text-sm sm:text-base font-light">
                To be a globally recognized center of excellence in metallurgical and materials engineering education, producing visionary leaders and breakthrough discoveries that power sustainable industrial growth and national security.
              </p>
            </div>

            {/* Mission Card */}
            <div className="p-8 sm:p-10 border border-token-subtle bg-surface-sunken space-y-4 shadow-sm hover:border-token-accent transition-all">
              <div className="w-10 h-10 border border-[var(--color-brand-copper)]/40 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
                MISSION
              </span>
              <h3 className="font-serif text-2xl font-normal text-token-primary">
                Scientific Rigor & Societal Impact
              </h3>
              <ul className="space-y-3 font-sans text-token-secondary text-sm leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  <span>Deliver cutting-edge education spanning classical metallurgy, nanomaterials, and computational materials science.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  <span>Drive transformative sponsored research in green hydrogen ironmaking, advanced alloy design, and solid-state energy storage.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  <span>Strengthen deep research partnerships with premier metallurgical industries and strategic defense laboratories.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* -----------------------------------------------------------------
          SECTION 3: LEADERSHIP & ADMINISTRATION (Shade 2: Architectural Slate Band)
          ----------------------------------------------------------------- */}
      <section id="administration" className="bg-surface-sunken py-16 sm:py-24 border-y border-token-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 sm:mb-12">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              ADMINISTRATION
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Department Leadership
            </h2>
            <p className="font-sans text-sm text-token-muted mt-2 font-normal">
              Academic advisors and executive governance for the department.
            </p>
          </div>

          {/* Elevated Crisp White Leadership Cards on Slate-100 Band */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/people/shiv-brat-singh"
              className="p-6 bg-white border border-token-subtle space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Head of Department
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Prof. Shiv Brat Singh
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., University of Cambridge · Professor & HOD
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                sbs22@metal.iitkgp.ac.in
              </p>
            </Link>

            <Link
              href="/people/indrani-sen"
              className="p-6 bg-white border border-token-subtle space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Professor · Smart & Aerospace Alloys
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Prof. Indrani Sen
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., IISc Bangalore · Professor
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                indrani.sen@metal.iitkgp.ac.in
              </p>
            </Link>

            <Link
              href="/people/sankha-mukherjee"
              className="p-6 bg-white border border-token-subtle space-y-3 shadow-sm hover:shadow-md hover:border-token-accent transition-all block"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
                Energy & Computational Materials
              </span>
              <h3 className="font-serif text-xl font-bold text-token-primary">
                Dr. Sankha Mukherjee
              </h3>
              <p className="text-xs text-token-muted">
                Ph.D., Purdue University · Assistant Professor Grade-I
              </p>
              <p className="text-xs text-token-secondary font-mono pt-1">
                sankha@metal.iitkgp.ac.in
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* -----------------------------------------------------------------
          SECTION 4: DISTINGUISHED ALUMNI IMPACT (Shade 1: Pure White Base)
          ----------------------------------------------------------------- */}
      {alumniStories.length > 0 && (
        <section id="alumni" className="bg-surface-base py-16 sm:py-24 border-b border-token-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 sm:mb-12">
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
                GLOBAL ALUMNI
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
                Distinguished Alumni Impact
              </h2>
              <p className="font-sans text-sm text-token-muted mt-2 font-normal">
                Graduates leading global steel, aerospace, clean energy, and academic institutions.
              </p>
            </div>

            <div
              className={`grid grid-cols-1 gap-6 ${
                alumniStories.length === 4 ? "md:grid-cols-2" : "md:grid-cols-3"
              }`}
            >
              {alumniStories.map((alum) => (
                <div
                  key={alum.id}
                  className="bg-surface-elevated border border-token-subtle p-6 space-y-4 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 overflow-hidden border border-token-subtle bg-black/5 shrink-0">
                        <Image
                          src={alum.image}
                          alt={alum.name}
                          fill
                          className="object-cover object-top"
                          sizes="48px"
                        />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-token-accent block">
                          {alum.batch} · {alum.impactArea}
                        </span>
                        <h3 className="font-serif text-lg text-token-primary">
                          {alum.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-token-secondary">
                      {alum.currentRole}, {alum.organization}
                    </p>
                    <blockquote className="text-xs sm:text-sm italic text-token-muted border-l-2 border-[var(--color-brand-copper)] pl-3 leading-relaxed">
                      &ldquo;{alum.quote}&rdquo;
                    </blockquote>
                  </div>
                  <p className="text-xs text-token-secondary leading-relaxed pt-2 border-t border-token-subtle">
                    {alum.story}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* -----------------------------------------------------------------
          SECTION 5: CALL TO ACTION (Dark Anchor)
          ----------------------------------------------------------------- */}
      <section className="bg-surface-base py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="theme-dark bg-[#15212A] text-white p-8 sm:p-12 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                Explore Our Research & Programs
              </h3>
              <p className="font-sans text-xs sm:text-sm text-white/70 mt-2 max-w-xl font-light leading-relaxed">
                Discover academic degree pathways, faculty research, and world-class laboratory facilities at MME IIT Kharagpur.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button href="/people" variant="primary" withArrow size="sm">
                Our Faculty
              </Button>
              <Button href="/academics" variant="outline" size="sm" className="border-white/30 text-white hover:bg-white/10">
                Academic Degrees
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
