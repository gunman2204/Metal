import React from "react";
import { getAcademicPrograms, getCourses } from "@/lib/cms";
import { AcademicsTabbedContent } from "@/components/academics/AcademicsTabbedContent";

export const revalidate = 60;

export const metadata = {
  title: "Academic Programs & Courses | B.Tech, M.Tech, Ph.D.",
  description:
    "Explore undergraduate, postgraduate, and doctoral programs in Metallurgical & Materials Engineering at IIT Kharagpur, including curricula and course descriptions.",
};

export default async function AcademicsPage() {
  const [academicPrograms, coreCourses] = await Promise.all([
    getAcademicPrograms(),
    getCourses(),
  ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            ACADEMIC PROGRAMS
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
            Rigorous Academic Pathways in Materials Science.
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-4 max-w-3xl font-light leading-relaxed">
            From fundamental crystal thermodynamics to computational modeling and additive manufacturing, cultivating leaders in engineering and research.
          </p>
        </div>
      </section>

      <AcademicsTabbedContent
        programs={academicPrograms}
        courses={coreCourses}
      />
    </main>
  );
}
