import { FACULTY_DATA } from "@/content/faculty";
import { RESEARCH_PILLARS, SPONSORED_PROJECTS, NOTABLE_PUBLICATIONS } from "@/content/research";
import { ACADEMIC_PROGRAMS, CORE_COURSES } from "@/content/academics";
import { FACILITIES_DATA } from "@/content/facilities";
import { NEWS_DATA } from "@/content/news";

export interface SearchResultItem {
  id: string;
  title: string;
  category: "People" | "Research" | "Academics" | "Facilities" | "News & Events" | "About";
  description: string;
  url: string;
  tags?: string[];
}

export function getFullSearchIndex(): SearchResultItem[] {
  const index: SearchResultItem[] = [];

  // 1. Department & About
  index.push(
    {
      id: "about-overview",
      title: "About the Department & 70-Year Legacy",
      category: "About",
      description: "Founded in 1954, advancing metallurgical and materials engineering for seven decades at IIT Kharagpur.",
      url: "/about",
      tags: ["history", "overview", "heritage", "1954", "legacy", "dean", "hod"],
    },
    {
      id: "about-vision",
      title: "Vision & Mission Statement",
      category: "About",
      description: "Pioneering sustainable metallurgical processing, advanced materials research, and producing global engineering leaders.",
      url: "/about#vision",
      tags: ["vision", "mission", "values", "goals"],
    },
    {
      id: "about-administration",
      title: "Administration & Leadership",
      category: "About",
      description: "Head of Department, departmental committees, advisory boards, and staff governance.",
      url: "/about#administration",
      tags: ["administration", "hod", "head", "office", "committee"],
    },
    {
      id: "contact-dept",
      title: "Contact & Location Information",
      category: "About",
      description: "Department location, office phone numbers, campus directions, and official visitor guide.",
      url: "/contact",
      tags: ["contact", "email", "phone", "location", "address", "map", "reach"],
    }
  );

  // 2. Faculty & People
  FACULTY_DATA.forEach((member) => {
    index.push({
      id: `faculty-${member.id}`,
      title: member.name,
      category: "People",
      description: `${member.designation} — ${member.researchInterests.slice(0, 2).join(", ")}`,
      url: `/people/${member.slug}`,
      tags: [
        member.name,
        member.designation,
        member.role,
        ...member.researchInterests,
        ...member.areasOfSpecialization,
      ],
    });
  });

  // 3. Research Pillars & Projects
  RESEARCH_PILLARS.forEach((pillar) => {
    index.push({
      id: `research-${pillar.id}`,
      title: `${pillar.title}: ${pillar.tagline}`,
      category: "Research",
      description: pillar.description,
      url: `/research#${pillar.slug}`,
      tags: [pillar.title, pillar.tagline, ...pillar.topics],
    });
  });

  SPONSORED_PROJECTS.forEach((proj, idx) => {
    index.push({
      id: `project-${idx}`,
      title: proj.title,
      category: "Research",
      description: `Sponsored by ${proj.agency} (${proj.duration}) — PI: ${proj.investigator}`,
      url: "/research#projects",
      tags: [proj.title, proj.agency, proj.investigator],
    });
  });

  NOTABLE_PUBLICATIONS.forEach((pub, idx) => {
    index.push({
      id: `pub-${idx}`,
      title: pub.title,
      category: "Research",
      description: `${pub.authors} (${pub.year}), published in ${pub.journal}`,
      url: "/research#publications",
      tags: [pub.title, pub.journal, pub.authors],
    });
  });

  // 4. Academics & Programs
  ACADEMIC_PROGRAMS.forEach((prog) => {
    index.push({
      id: `academic-${prog.id}`,
      title: `${prog.title} (${prog.level}) - ${prog.degree}`,
      category: "Academics",
      description: prog.description,
      url: `/academics#${prog.slug}`,
      tags: [prog.title, prog.level, prog.degree, prog.admissionPathway],
    });
  });

  CORE_COURSES.forEach((course) => {
    index.push({
      id: `course-${course.code}`,
      title: `${course.code}: ${course.title}`,
      category: "Academics",
      description: `${course.level} Course, ${course.credits} — ${course.description}`,
      url: "/academics#courses",
      tags: [course.code, course.title, course.level, course.semester],
    });
  });

  // 5. Facilities & Laboratories
  FACILITIES_DATA.forEach((facility) => {
    index.push({
      id: `facility-${facility.id}`,
      title: facility.name,
      category: "Facilities",
      description: `${facility.category} — ${facility.description}`,
      url: `/facilities#${facility.slug}`,
      tags: [facility.name, facility.category, facility.location, ...facility.keyEquipment],
    });
  });

  // 6. News & Events
  NEWS_DATA.forEach((item) => {
    index.push({
      id: `news-${item.id}`,
      title: `[${item.type}] ${item.title}`,
      category: "News & Events",
      description: `${item.date} — ${item.summary}`,
      url: item.link || "/news",
      tags: [item.type, item.title, item.date, item.speakerOrAuthor || ""],
    });
  });

  return index;
}

export function searchStaticIndex(query: string): SearchResultItem[] {
  if (!query || query.trim().length === 0) return [];
  const normalized = query.toLowerCase().trim();
  const searchIndex = getFullSearchIndex();

  return searchIndex.filter((item) => {
    const titleMatch = item.title.toLowerCase().includes(normalized);
    const descMatch = item.description.toLowerCase().includes(normalized);
    const tagMatch = item.tags?.some((t) => t.toLowerCase().includes(normalized));
    const catMatch = item.category.toLowerCase().includes(normalized);
    return titleMatch || descMatch || tagMatch || catMatch;
  });
}

