import { cache } from "react";
import { revalidatePath } from "next/cache";
import {
  FacilityCategory,
  ImpactArea,
  MediaCategory,
  MediaType,
  NewsType,
  PersonRole,
  ProgramLevel,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";
import { HOMEPAGE_SECTIONS } from "@/config/homepage";
import type {
  AcademicProgram,
  Course,
  FacultyMember,
  HomepageSectionConfig,
  LaboratoryFacility,
  MediaItem,
  NewsItem,
  NotablePublicationItem,
  ResearchArea,
  SiteConfigData,
  SponsoredProjectItem,
} from "@/types";
import type { AlumniStory } from "@/content/alumni";

function formatPersonRole(role: PersonRole): FacultyMember["role"] {
  switch (role) {
    case PersonRole.SCHOLAR:
      return "scholar";
    case PersonRole.STAFF:
      return "staff";
    default:
      return "faculty";
  }
}

function formatFacilityCategory(
  category: FacilityCategory
): LaboratoryFacility["category"] {
  switch (category) {
    case FacilityCategory.MECHANICAL_TESTING:
      return "Mechanical Testing";
    case FacilityCategory.PROCESSING_SYNTHESIS:
      return "Processing & Synthesis";
    case FacilityCategory.COMPUTATION:
      return "Computation";
    default:
      return "Characterization";
  }
}

function formatProgramLevel(level: ProgramLevel): AcademicProgram["level"] {
  switch (level) {
    case ProgramLevel.POSTGRADUATE:
      return "Postgraduate";
    case ProgramLevel.DOCTORAL:
      return "Doctoral";
    default:
      return "Undergraduate";
  }
}

function formatImpactArea(area: ImpactArea): AlumniStory["impactArea"] {
  switch (area) {
    case ImpactArea.ACADEMIC_PIONEERING:
      return "Academic Pioneering";
    case ImpactArea.RESEARCH_BREAKTHROUGH:
      return "Research Breakthrough";
    default:
      return "Industry Leadership";
  }
}

function formatNewsType(type: NewsType): NewsItem["type"] {
  switch (type) {
    case NewsType.EVENT:
      return "EVENT";
    case NewsType.ACHIEVEMENT:
      return "ACHIEVEMENT";
    default:
      return "NEWS";
  }
}

function formatMediaCategory(category: MediaCategory): MediaItem["category"] {
  switch (category) {
    case MediaCategory.RESEARCH:
      return "research";
    case MediaCategory.CAMPUS:
      return "campus";
    default:
      return "tour";
  }
}

export async function getFacultyMembers(options?: {
  includeUnpublished?: boolean;
}): Promise<FacultyMember[]> {
  const rows = await prisma.facultyMember.findMany({
    where: options?.includeUnpublished ? undefined : { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      education: { orderBy: { sortOrder: "asc" } },
      researchInterests: { orderBy: { sortOrder: "asc" } },
      areasOfSpecialization: { orderBy: { sortOrder: "asc" } },
      selectedPublications: { orderBy: [{ year: "desc" }, { sortOrder: "asc" }] },
      coursesTaught: { orderBy: { sortOrder: "asc" } },
      laboratories: { orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    designation: row.designation,
    role: formatPersonRole(row.role),
    email: row.email,
    phone: row.phone ?? undefined,
    office: row.office ?? undefined,
    education: row.education.map((e) => e.degree),
    researchInterests: row.researchInterests.map((r) => r.topic),
    areasOfSpecialization: row.areasOfSpecialization.map((s) => s.area),
    image: row.image,
    profileUrl: row.profileUrl ?? undefined,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
    selectedPublications: row.selectedPublications.map((p) => ({
      title: p.title,
      journal: p.journal,
      year: p.year,
      doi: p.doi ?? undefined,
    })),
    coursesTaught: row.coursesTaught.map((c) => c.title),
    laboratories: row.laboratories.map((l) => l.name),
  }));
}

export const getFacultyMemberBySlug = cache(async function getFacultyMemberBySlug(
  slug: string
): Promise<FacultyMember | null> {
  const row = await prisma.facultyMember.findFirst({
    where: { slug, isPublished: true },
    include: {
      education: { orderBy: { sortOrder: "asc" } },
      researchInterests: { orderBy: { sortOrder: "asc" } },
      areasOfSpecialization: { orderBy: { sortOrder: "asc" } },
      selectedPublications: { orderBy: [{ year: "desc" }, { sortOrder: "asc" }] },
      coursesTaught: { orderBy: { sortOrder: "asc" } },
      laboratories: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    designation: row.designation,
    role: formatPersonRole(row.role),
    email: row.email,
    phone: row.phone ?? undefined,
    office: row.office ?? undefined,
    education: row.education.map((e) => e.degree),
    researchInterests: row.researchInterests.map((r) => r.topic),
    areasOfSpecialization: row.areasOfSpecialization.map((s) => s.area),
    image: row.image,
    profileUrl: row.profileUrl ?? undefined,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
    selectedPublications: row.selectedPublications.map((p) => ({
      title: p.title,
      journal: p.journal,
      year: p.year,
      doi: p.doi ?? undefined,
    })),
    coursesTaught: row.coursesTaught.map((c) => c.title),
    laboratories: row.laboratories.map((l) => l.name),
  };
});

export async function getResearchAreas(): Promise<ResearchArea[]> {
  const rows = await prisma.researchArea.findMany({
    orderBy: [{ sortOrder: "asc" }, { number: "asc" }],
    include: {
      topics: { orderBy: { sortOrder: "asc" } },
      leadFaculty: { orderBy: { sortOrder: "asc" } },
      highlightedProjects: { orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    number: row.number,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    image: row.image,
    sortOrder: row.sortOrder,
    topics: row.topics.map((t) => t.title),
    leadFaculty: row.leadFaculty.map((f) => f.facultyName),
    highlightedProjects: row.highlightedProjects.map((p) => p.title),
  }));
}

export async function getSponsoredProjects(): Promise<SponsoredProjectItem[]> {
  const rows = await prisma.sponsoredProject.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    agency: r.agency,
    amount: r.amount,
    duration: r.duration,
    investigator: r.investigator,
    sortOrder: r.sortOrder,
  }));
}

export async function getNotablePublications(): Promise<
  NotablePublicationItem[]
> {
  const rows = await prisma.notablePublication.findMany({
    orderBy: [{ year: "desc" }, { sortOrder: "asc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    authors: r.authors,
    journal: r.journal,
    year: r.year,
    citations: r.citations ?? undefined,
    doi: r.doi ?? undefined,
    sortOrder: r.sortOrder,
  }));
}

export async function getFacilities(): Promise<LaboratoryFacility[]> {
  const rows = await prisma.laboratoryFacility.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      keyEquipment: { orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: formatFacilityCategory(row.category),
    description: row.description,
    keyEquipment: row.keyEquipment.map((eq) => eq.name),
    facultyInCharge: row.facultyInCharge,
    location: row.location,
    image: row.image,
    bookingPolicy: row.bookingPolicy ?? undefined,
    sortOrder: row.sortOrder,
  }));
}

export async function getAcademicPrograms(): Promise<AcademicProgram[]> {
  const rows = await prisma.academicProgram.findMany({
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
    include: {
      curriculumHighlights: { orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    level: formatProgramLevel(row.level),
    duration: row.duration,
    degree: row.degree,
    description: row.description,
    curriculumHighlights: row.curriculumHighlights.map((h) => h.title),
    eligibility: row.eligibility,
    admissionPathway: row.admissionPathway,
    sortOrder: row.sortOrder,
  }));
}

export async function getCourses(): Promise<Course[]> {
  const rows = await prisma.course.findMany({
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    title: row.title,
    credits: row.credits,
    level: row.level,
    semester: row.semester,
    description: row.description,
    sortOrder: row.sortOrder,
  }));
}

export async function getNewsItems(options?: {
  includeUnpublished?: boolean;
}): Promise<NewsItem[]> {
  const rows = await prisma.newsItem.findMany({
    where: options?.includeUnpublished ? undefined : { isPublished: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      content: { orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    type: formatNewsType(row.type),
    title: row.title,
    date: row.date,
    speakerOrAuthor: row.speakerOrAuthor ?? undefined,
    location: row.location ?? undefined,
    summary: row.summary,
    coverImage: row.coverImage ?? undefined,
    content: row.content.map((p) => p.body),
    link: row.link ?? `/news/${row.slug}`,
    featured: row.featured,
    isPublished: row.isPublished,
  }));
}

export const getNewsItemBySlug = cache(async function getNewsItemBySlug(
  slug: string
): Promise<NewsItem | null> {
  const row = await prisma.newsItem.findFirst({
    where: { slug, isPublished: true },
    include: {
      content: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    type: formatNewsType(row.type),
    title: row.title,
    date: row.date,
    speakerOrAuthor: row.speakerOrAuthor ?? undefined,
    location: row.location ?? undefined,
    summary: row.summary,
    coverImage: row.coverImage ?? undefined,
    content: row.content.map((p) => p.body),
    link: row.link ?? `/news/${row.slug}`,
    featured: row.featured,
    isPublished: row.isPublished,
  };
});

export async function getAlumniStories(): Promise<AlumniStory[]> {
  const rows = await prisma.alumniStory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    batch: row.batch,
    currentRole: row.currentRole,
    organization: row.organization,
    quote: row.quote,
    story: row.story,
    image: row.image,
    impactArea: formatImpactArea(row.impactArea),
  }));
}

export async function getMediaItems(): Promise<MediaItem[]> {
  const rows = await prisma.mediaItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    type: row.type === MediaType.IMAGE ? "image" : "video",
    src: row.src,
    poster: row.poster ?? undefined,
    youtubeId: row.youtubeId ?? undefined,
    caption: row.caption ?? undefined,
    category: formatMediaCategory(row.category),
    sortOrder: row.sortOrder,
  }));
}

export const getSiteConfigSetting = cache(
  async function getSiteConfigSetting(): Promise<SiteConfigData> {
  const fallback: SiteConfigData = {
    name: SITE_CONFIG.name,
    shortName: SITE_CONFIG.shortName,
    email: SITE_CONFIG.contact.email,
    hodEmail: SITE_CONFIG.contact.hodEmail,
    phone: SITE_CONFIG.contact.phone,
    heroHeadline: "Materials that define the future.",
    heroSubtitle:
      "Advancing the science, engineering, and discovery of metals, alloys, and futuristic materials since 1954.",
    heroImage: "/media/hero-molten.jpg",
    facilitiesBannerImage: "/media/facilities-advanced.jpg",
    legacyImage: "/media/legacy-foundry.jpg",
    aboutHeroImage: "/media/building_image.jpeg",
    spotlightImage: "/media/research-spotlight.jpg",
  };

  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: "site_config" },
    });
    if (!row || typeof row.value !== "object" || row.value === null) {
      return fallback;
    }
    return { ...fallback, ...(row.value as Partial<SiteConfigData>) };
  } catch {
    return fallback;
  }
});

export async function getHomepageSectionsSetting(): Promise<
  HomepageSectionConfig[]
> {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: "homepage_sections" },
    });
    if (!row || !Array.isArray(row.value)) {
      return HOMEPAGE_SECTIONS;
    }
    return row.value as unknown as HomepageSectionConfig[];
  } catch {
    return HOMEPAGE_SECTIONS;
  }
}

export function revalidateAllCmsPaths(extraSlugPath?: string) {
  const paths = [
    "/",
    "/about",
    "/people",
    "/research",
    "/facilities",
    "/academics",
    "/news",
    "/contact",
    "/sitemap.xml",
    "/api/cms",
    "/api/search",
  ];
  for (const p of paths) {
    revalidatePath(p);
  }
  if (extraSlugPath) {
    revalidatePath(extraSlugPath);
  }
}
