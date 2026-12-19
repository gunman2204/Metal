"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { AcademicProgram, Course } from "@/types";

type AcademicsTab = "programs" | "courses" | "resources";

const COURSES_PAGE_SIZE = 9;

interface AcademicsTabbedContentProps {
  programs: AcademicProgram[];
  courses: Course[];
}

export function AcademicsTabbedContent({
  programs,
  courses,
}: AcademicsTabbedContentProps) {
  const [activeTab, setActiveTab] = useState<AcademicsTab>("programs");
  const [selectedProgramSlug, setSelectedProgramSlug] = useState<string>(
    programs[0]?.slug ?? ""
  );
  const [courseSearch, setCourseSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [coursePage, setCoursePage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get("tab") as AcademicsTab | null;
      if (qTab && ["programs", "courses", "resources"].includes(qTab)) {
        setActiveTab(qTab);
        return;
      }
      const hash = window.location.hash.toLowerCase();
      if (hash === "#courses") {
        setActiveTab("courses");
      } else if (hash === "#resources") {
        setActiveTab("resources");
      } else if (hash === "#programs") {
        setActiveTab("programs");
      } else if (hash) {
        const match = programs.find((p) => `#${p.slug}` === hash);
        if (match) {
          setActiveTab("programs");
          setSelectedProgramSlug(match.slug);
        }
      }
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, [programs]);

  function switchTab(next: AcademicsTab) {
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    url.hash = "";
    window.history.replaceState(null, "", url.toString());
  }

  const activeProgram =
    programs.find((p) => p.slug === selectedProgramSlug) ?? programs[0];

  const courseLevels = useMemo(() => {
    const set = new Set<string>();
    for (const c of courses) if (c.level) set.add(c.level);
    return ["ALL", ...Array.from(set)];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return courses.filter((c) => {
      if (levelFilter !== "ALL" && c.level !== levelFilter) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [courses, courseSearch, levelFilter]);

  const pagedCourses = useMemo(() => {
    const start = (coursePage - 1) * COURSES_PAGE_SIZE;
    return filteredCourses.slice(start, start + COURSES_PAGE_SIZE);
  }, [filteredCourses, coursePage]);

  return (
    <div
      ref={topRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8"
    >
      <SectionTabs<AcademicsTab>
        tabs={[
          { id: "programs", label: "Degree Programs", count: programs.length },
          { id: "courses", label: "Core Courses", count: courses.length },
          { id: "resources", label: "Resources & ERP" },
        ]}
        activeTab={activeTab}
        onChange={switchTab}
      />

      {activeTab === "programs" && (
        <section id="programs" className="space-y-6">
          {/* Compact Program Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {programs.map((program) => {
              const selected = activeProgram?.slug === program.slug;
              return (
                <button
                  key={program.id}
                  type="button"
                  onClick={() => setSelectedProgramSlug(program.slug)}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#0F1B24] text-white border-[#0F1B24]"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                  }`}
                >
                  {program.code} · {program.level}
                </button>
              );
            })}
          </div>

          {activeProgram && (
            <div
              id={activeProgram.slug}
              className="bg-white border border-slate-300 border-t-4 border-t-[var(--color-brand-copper)] p-6 sm:p-10 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
                <div>
                  <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
                    {activeProgram.code} / {activeProgram.level.toUpperCase()}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal text-token-primary">
                    {activeProgram.degree}
                  </h2>
                </div>
                <span className="inline-block px-3 py-1.5 bg-slate-100 border border-slate-300 text-xs font-bold font-mono text-token-accent uppercase tracking-wider w-fit">
                  {activeProgram.duration}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-5">
                  <p className="font-sans text-base text-token-secondary leading-relaxed">
                    {activeProgram.description}
                  </p>

                  <div>
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-token-accent mb-3">
                      Curriculum Highlights
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeProgram.curriculumHighlights.map(
                        (highlight, hIdx) => (
                          <li
                            key={hIdx}
                            className="flex items-start gap-2 text-xs sm:text-sm text-token-secondary"
                          >
                            <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                            <span>{highlight}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 bg-slate-100 border border-slate-300 space-y-3">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-slate-900 block">
                    Admissions Pathway
                  </span>
                  <p className="font-sans text-sm text-token-accent font-semibold">
                    {activeProgram.admissionPathway}
                  </p>
                  <p className="font-sans text-xs text-slate-600 leading-relaxed">
                    {activeProgram.eligibility}
                  </p>
                  <div className="pt-2">
                    <Button
                      href="https://jeeadv.ac.in"
                      variant="primary"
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
          )}
        </section>
      )}

      {activeTab === "courses" && (
        <section id="courses" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setCoursePage(1);
                }}
                placeholder="Search course code or title..."
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {courseLevels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevelFilter(lvl);
                    setCoursePage(1);
                  }}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    levelFilter === lvl
                      ? "bg-[#0F1B24] text-white border-[#0F1B24]"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {pagedCourses.length === 0 ? (
            <div className="bg-white border border-slate-300 p-10 text-center text-sm text-slate-500">
              No courses match your search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagedCourses.map((course) => (
                <div
                  key={course.code}
                  className="p-6 bg-white border border-slate-300 space-y-3 shadow-sm hover:border-token-accent transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-token-accent">
                      {course.code}
                    </span>
                    <span className="text-[10px] font-mono uppercase bg-slate-100 px-2 py-0.5 border border-slate-200 text-slate-600">
                      {course.level} · {course.credits}
                    </span>
                  </div>
                  <h3 className="font-sans text-base font-bold text-token-primary leading-snug">
                    {course.title}
                  </h3>
                  <p className="font-mono text-xs text-token-muted">
                    {course.semester}
                  </p>
                  <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed line-clamp-3">
                    {course.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <PaginationControls
            currentPage={coursePage}
            totalItems={filteredCourses.length}
            pageSize={COURSES_PAGE_SIZE}
            itemLabel="courses"
            onPageChange={(p) => {
              setCoursePage(p);
              topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </section>
      )}

      {activeTab === "resources" && (
        <section id="resources">
          <div className="theme-dark bg-[#0F1B24] text-white p-8 sm:p-12 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 shadow-md">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-brand-amber)] block mb-2">
                STUDENT & FACULTY PORTALS
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                Academic Resources & Downloads
              </h2>
              <p className="font-sans text-sm text-slate-300 mt-2 max-w-xl leading-relaxed">
                Access the departmental timetable, academic curriculum regulations, Ph.D. seminar templates, and laboratory safety manuals.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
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
      )}
    </div>
  );
}
