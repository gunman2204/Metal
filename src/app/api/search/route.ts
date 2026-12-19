import { NextResponse } from "next/server";
import {
  getAcademicPrograms,
  getCourses,
  getFacilities,
  getFacultyMembers,
  getNewsItems,
  getNotablePublications,
  getPublicScholars,
  getResearchAreas,
  getSponsoredProjects,
} from "@/lib/cms";
import type { SearchResultItem } from "@/lib/search/search-index";

export const revalidate = 60;

export async function GET() {
  try {
    const [
      faculty,
      scholars,
      research,
      projects,
      publications,
      programs,
      courses,
      facilities,
      news,
    ] = await Promise.all([
      getFacultyMembers(),
      getPublicScholars(),
      getResearchAreas(),
      getSponsoredProjects(),
      getNotablePublications(),
      getAcademicPrograms(),
      getCourses(),
      getFacilities(),
      getNewsItems(),
    ]);

    const items: SearchResultItem[] = [
      {
        id: "about-overview",
        title: "About the Department & 70-Year Legacy",
        category: "About",
        description:
          "Founded in 1954, advancing metallurgical and materials engineering for seven decades at IIT Kharagpur.",
        url: "/about",
        tags: ["history", "overview", "heritage", "1954", "legacy", "hod"],
      },
      {
        id: "about-vision",
        title: "Vision & Mission Statement",
        category: "About",
        description:
          "Pioneering sustainable metallurgical processing, advanced materials research, and producing global engineering leaders.",
        url: "/about#vision",
        tags: ["vision", "mission", "values", "goals"],
      },
      ...faculty.map((f) => ({
        id: `faculty-${f.id}`,
        title: f.name,
        category: "People" as const,
        description: `${f.designation} · ${f.researchInterests.slice(0, 2).join(", ")}`,
        url: `/people/${f.slug}`,
        tags: [...f.researchInterests, ...f.areasOfSpecialization, f.role],
      })),
      ...scholars.map((s) => ({
        id: `scholar-${s.id}`,
        title: s.name,
        category: "People" as const,
        description: `Ph.D. Research Scholar (${s.batchYear})${s.supervisorName ? ` · Advisor: ${s.supervisorName}` : ""}`,
        url: `/people/scholars/${s.id}`,
        tags: [s.researchTopic ?? "", ...s.skillsOrInterests, "scholar", "phd"],
      })),
      ...research.map((r) => ({
        id: `research-${r.id}`,
        title: r.title,
        category: "Research" as const,
        description: `${r.tagline} — ${r.description}`,
        url: `/research#${r.slug}`,
        tags: [...r.topics, ...r.leadFaculty],
      })),
      ...projects.map((p, idx) => ({
        id: `project-${idx}`,
        title: p.title,
        category: "Research" as const,
        description: `Sponsored by ${p.agency} (${p.amount}) · PI: ${p.investigator}`,
        url: "/research#projects",
        tags: [p.agency, p.investigator, "project", "grant"],
      })),
      ...publications.map((pub, idx) => ({
        id: `pub-${idx}`,
        title: pub.title,
        category: "Research" as const,
        description: `${pub.authors} · ${pub.journal} (${pub.year})`,
        url: "/research#publications",
        tags: [pub.journal, pub.authors, "publication", "paper"],
      })),
      ...programs.map((p) => ({
        id: `prog-${p.id}`,
        title: p.degree,
        category: "Academics" as const,
        description: `${p.level} (${p.duration}) — ${p.admissionPathway}`,
        url: `/academics#${p.slug}`,
        tags: [p.code, p.level, p.admissionPathway],
      })),
      ...courses.map((c) => ({
        id: `course-${c.code}`,
        title: `${c.code}: ${c.title}`,
        category: "Academics" as const,
        description: `${c.level} · ${c.semester} · ${c.description}`,
        url: "/academics#curriculum",
        tags: [c.code, c.level, c.semester],
      })),
      ...facilities.map((fac) => ({
        id: `fac-${fac.id}`,
        title: fac.name,
        category: "Facilities" as const,
        description: `${fac.category} · ${fac.location} — ${fac.description}`,
        url: `/facilities#${fac.slug}`,
        tags: [...fac.keyEquipment, fac.category, fac.facultyInCharge],
      })),
      ...news.map((n) => ({
        id: `news-${n.id}`,
        title: n.title,
        category: "News & Events" as const,
        description: `${n.date} — ${n.summary}`,
        url: `/news/${n.slug}`,
        tags: [n.type, n.speakerOrAuthor ?? ""].filter(Boolean),
      })),
    ];

    return NextResponse.json(
      { ok: true, items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("Failed to build live search index:", error);
    return NextResponse.json(
      { ok: false, error: "Search index unavailable" },
      { status: 500 }
    );
  }
}
