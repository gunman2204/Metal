import React from "react";
import { getAcademicPrograms, getCourses } from "@/lib/cms";
import { CheckCircle2 } from "lucide-react";

export const revalidate = 60;
import { Button } from "@/components/ui/Button";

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
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          ACADEMIC PROGRAMS
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          Rigorous Academic Pathways in Materials Science.
        </h1>
        <p className="font-sans text-lg sm:text-xl text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          From fundamental crystal thermodynamics to advanced computational modeling and additive manufacturing, our academic curriculum cultivates leaders in engineering, metallurgy, and global research.
        </p>
      </div>

      {/* Program Cards In Depth */}
      <section id="programs" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 sm:mb-28">
        <div className="space-y-12">
          {academicPrograms.map((program) => (
            <div
              key={program.id}
              id={program.slug}
              className="bg-surface-elevated border border-token-subtle p-8 sm:p-12 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-token-subtle pb-6 mb-6">
                <div>
                  <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
                    {program.code} / {program.level.toUpperCase()}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal text-token-primary">
                    {program.degree}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-surface-sunken border border-token-subtle text-xs font-bold font-mono text-token-accent uppercase tracking-wider">
                    {program.duration}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <p className="font-sans text-base sm:text-lg text-token-secondary leading-relaxed">
                    {program.description}
                  </p>

                  <div className="pt-2">
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-token-accent mb-3">
                      Curriculum Highlights
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {program.curriculumHighlights.map((highlight, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2 text-xs sm:text-sm text-token-secondary">
                          <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 bg-surface-sunken border border-token-subtle space-y-3">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-token-primary block">
                    Admissions Pathway
                  </span>
                  <p className="font-sans text-sm text-token-accent font-medium">
                    {program.admissionPathway}
                  </p>
                  <p className="font-sans text-xs text-token-muted leading-relaxed">
                    {program.eligibility}
                  </p>
                  <div className="pt-2">
                    <Button
                      href="https://jeeadv.ac.in"
                      variant="outline"
                      size="sm"
                      external
                      withArrow
                      className="w-full text-xs"
                    >
                      Official Admission Portal
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Courses Catalog */}
      <section id="courses" className="bg-surface-sunken py-20 border-y border-token-subtle mb-20 sm:mb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              SYLLABUS & CURRICULUM
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Core Course Directory
            </h2>
            <p className="font-sans text-token-muted text-base mt-2">
              Representative core departmental subjects taught across undergraduate and graduate levels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreCourses.map((course) => (
              <div
                key={course.code}
                className="p-6 bg-white border border-token-subtle space-y-3 shadow-sm hover:border-token-accent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-token-accent">
                    {course.code}
                  </span>
                  <span className="text-[10px] font-mono uppercase bg-surface-elevated px-2 py-0.5 border border-token-subtle text-token-muted">
                    {course.level} · {course.credits}
                  </span>
                </div>
                <h3 className="font-sans text-base font-bold text-token-primary">
                  {course.title}
                </h3>
                <p className="font-sans text-xs text-token-muted font-mono">
                  {course.semester}
                </p>
                <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed">
                  {course.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Resources */}
      <section id="resources" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="theme-dark bg-[#15212A] text-white p-8 sm:p-12 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
              Academic Resources & Downloads
            </h3>
            <p className="font-sans text-sm sm:text-base text-white/70 mt-2 max-w-xl">
              Access the departmental timetable, academic curriculum regulations, Ph.D. seminar templates, and laboratory safety manuals.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Button
              href="https://erp.iitkgp.ac.in"
              variant="primary"
              external
              withArrow
            >
              IIT KGP ERP Portal
            </Button>
            <Button
              href="/contact"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
            >
              Academic Office Queries
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
