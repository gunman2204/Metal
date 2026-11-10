import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, Award, Compass } from "lucide-react";

export const metadata = {
  title: "About the Department | History, Vision & Leadership",
  description:
    "Learn about the 70-year history of the Department of Metallurgical & Materials Engineering at IIT Kharagpur, our vision, mission, and administrative leadership.",
};

export default function AboutPage() {
  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          OVERVIEW
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          Seven Decades of Metallurgical Excellence & Discovery.
        </h1>
        <p className="font-sans text-base sm:text-lg text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          Founded in 1954 as one of the cornerstone departments of India’s first Indian Institute of Technology, we spearhead fundamental physical metallurgy, extractive processes, and futuristic functional materials engineering.
        </p>
      </div>

      {/* Hero Image Frame */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <div className="relative aspect-[21/8] w-full overflow-hidden border border-token-subtle shadow-sm bg-black/5">
          <Image
            src="/media/legacy-foundry.jpg"
            alt="Department heritage and foundry laboratory"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white text-xs sm:text-sm font-mono">
            <span>IIT Kharagpur · Metallurgical & Materials Engineering</span>
            <span>Est. 1954</span>
          </div>
        </div>
      </div>

      {/* Section 1: Overview & History */}
      <section id="history" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              HERITAGE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Our Legacy Since 1954
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-5 text-token-secondary font-sans text-base leading-relaxed">
            <p>
              In 1951, the Indian Institute of Technology Kharagpur was established at the historic site of the Hijli Detention Camp. Three years later, in 1954, the Department of Metallurgical Engineering was created to supply the nation with scientific leadership in steelmaking, mineral processing, and physical metallurgy.
            </p>
            <p>
              Over the subsequent decades, the department evolved to encompass advanced functional materials, nanomaterials, high-entropy alloys, and additive manufacturing. Today, our researchers lead national initiatives in aerospace alloys, defense armor, decarbonized ironmaking, and clean energy storage.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
              <div className="p-4 bg-surface-elevated border border-token-subtle">
                <p className="font-serif text-2xl font-normal text-token-accent">1954</p>
                <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                  Established
                </p>
              </div>
              <div className="p-4 bg-surface-elevated border border-token-subtle">
                <p className="font-serif text-2xl font-normal text-token-accent">3,500+</p>
                <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                  Alumni Network
                </p>
              </div>
              <div className="p-4 bg-surface-elevated border border-token-subtle">
                <p className="font-serif text-2xl font-normal text-token-accent">₹ 40+ Cr</p>
                <p className="font-sans text-xs uppercase tracking-wider text-token-muted mt-1 font-mono">
                  Active Grants
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Vision & Mission (Streamlined & Compact) */}
      <section id="vision" className="bg-surface-elevated py-14 sm:py-18 border-y border-token-subtle mb-16 sm:mb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vision */}
            <div className="p-6 sm:p-8 border border-token-subtle bg-surface-base space-y-3">
              <div className="w-10 h-10 border border-[var(--color-brand-copper)]/30 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center mb-2">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
                VISION
              </span>
              <h3 className="font-serif text-2xl font-normal text-token-primary">
                Pioneering Global Materials Leadership
              </h3>
              <p className="font-sans text-token-secondary leading-relaxed text-sm sm:text-base">
                To be a globally recognized center of excellence in metallurgical and materials engineering education, producing visionary leaders and breakthrough discoveries that power sustainable industrial growth and national security.
              </p>
            </div>

            {/* Mission */}
            <div className="p-6 sm:p-8 border border-token-subtle bg-surface-base space-y-3">
              <div className="w-10 h-10 border border-[var(--color-brand-copper)]/30 bg-[var(--color-brand-copper)]/10 text-[var(--color-brand-copper)] flex items-center justify-center mb-2">
                <Award className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block">
                MISSION
              </span>
              <h3 className="font-serif text-2xl font-normal text-token-primary">
                Scientific Rigor & Impact
              </h3>
              <ul className="space-y-2 font-sans text-token-secondary text-sm leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  Deliver cutting-edge education spanning classical metallurgy, nanomaterials, and computational science.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  Drive transformative sponsored research in green hydrogen ironmaking, alloy design, and solid-state batteries.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                  Strengthen deep partnerships with premier metallurgical industries and defense laboratories.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Leadership & Administration (Compact & Roster-Style) */}
      <section id="administration" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-24">
        <div className="mb-8">
          <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
            ADMINISTRATION
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
            Department Leadership
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-surface-elevated border border-token-subtle space-y-2 shadow-sm">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
              Head of Department
            </span>
            <h3 className="font-serif text-lg font-bold text-token-primary">
              Prof. Indrani Sen
            </h3>
            <p className="text-xs text-token-muted">
              Ph.D., IISc Bangalore · Associate Professor & HOD
            </p>
            <p className="text-xs text-token-secondary font-mono pt-1">
              hod@metal.iitkgp.ac.in
            </p>
          </div>

          <div className="p-5 bg-surface-elevated border border-token-subtle space-y-2 shadow-sm">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
              Undergraduate Advisor (B.Tech)
            </span>
            <h3 className="font-serif text-lg font-bold text-token-primary">
              Prof. Sankha Mukherjee
            </h3>
            <p className="text-xs text-token-muted">
              Ph.D., Purdue University · Assistant Professor
            </p>
            <p className="text-xs text-token-secondary font-mono pt-1">
              smukherjee@metal.iitkgp.ac.in
            </p>
          </div>

          <div className="p-5 bg-surface-elevated border border-token-subtle space-y-2 shadow-sm">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-token-accent block">
              Postgraduate Coordinator (M.Tech & Ph.D.)
            </span>
            <h3 className="font-serif text-lg font-bold text-token-primary">
              Prof. Shiv Brat Singh
            </h3>
            <p className="text-xs text-token-muted">
              Ph.D., Cambridge University · Professor
            </p>
            <p className="text-xs text-token-secondary font-mono pt-1">
              sbs22@metal.iitkgp.ac.in
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#15212A] text-white p-8 sm:p-10 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <h3 className="font-serif text-2xl font-normal text-white">
              Explore Our Research & Programs
            </h3>
            <p className="font-sans text-xs sm:text-sm text-white/70 mt-1 max-w-xl">
              Discover academic pathways, faculty research, and world-class laboratory facilities at MME IIT Kharagpur.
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
      </section>
    </main>
  );
}
