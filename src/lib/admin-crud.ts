import {
  CourseLevel,
  FacilityCategory,
  ImpactArea,
  InquiryStatus,
  MediaCategory,
  MediaType,
  NewsType,
  PersonRole,
  PhotoSource,
  Prisma,
  ProgramLevel,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cleanupOrphanedCloudinaryImages } from "@/lib/cloudinary-cleanup";
import { normalizeLinkedInId, parseSocialLinks } from "@/lib/social-links";
import {
  getAcademicPrograms,
  getAlumniStories,
  getCourses,
  getFacilities,
  getFacultyMembers,
  getHomepageSectionsSetting,
  getMediaItems,
  getNewsItems,
  getNotablePublications,
  getResearchAreas,
  getSiteConfigSetting,
  getSponsoredProjects,
  revalidateAllCmsPaths,
} from "@/lib/cms";

export type CmsResource =
  | "people"
  | "facilities"
  | "research"
  | "projects"
  | "publications"
  | "news"
  | "programs"
  | "courses"
  | "alumni"
  | "media"
  | "inquiries"
  | "settings";

export const VALID_RESOURCES = new Set<string>([
  "people",
  "facilities",
  "research",
  "projects",
  "publications",
  "news",
  "programs",
  "courses",
  "alumni",
  "media",
  "inquiries",
  "settings",
]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function toPersonRole(val: unknown): PersonRole {
  const s = typeof val === "string" ? val.toLowerCase() : "";
  if (s === "scholar") return PersonRole.SCHOLAR;
  if (s === "staff") return PersonRole.STAFF;
  return PersonRole.FACULTY;
}

function toFacilityCategory(val: unknown): FacilityCategory {
  const s = typeof val === "string" ? val : "";
  if (s === "Mechanical Testing" || s === "MECHANICAL_TESTING") {
    return FacilityCategory.MECHANICAL_TESTING;
  }
  if (s === "Processing & Synthesis" || s === "PROCESSING_SYNTHESIS") {
    return FacilityCategory.PROCESSING_SYNTHESIS;
  }
  if (s === "Computation" || s === "COMPUTATION") {
    return FacilityCategory.COMPUTATION;
  }
  return FacilityCategory.CHARACTERIZATION;
}

function toProgramLevel(val: unknown): ProgramLevel {
  const s = typeof val === "string" ? val : "";
  if (s === "Postgraduate" || s === "POSTGRADUATE") {
    return ProgramLevel.POSTGRADUATE;
  }
  if (s === "Doctoral" || s === "DOCTORAL") {
    return ProgramLevel.DOCTORAL;
  }
  return ProgramLevel.UNDERGRADUATE;
}

function toNewsType(val: unknown): NewsType {
  const s = typeof val === "string" ? val.toUpperCase() : "";
  if (s === "EVENT") return NewsType.EVENT;
  if (s === "ACHIEVEMENT") return NewsType.ACHIEVEMENT;
  return NewsType.NEWS;
}

function toImpactArea(val: unknown): ImpactArea {
  const s = typeof val === "string" ? val : "";
  if (s === "Academic Pioneering" || s === "ACADEMIC_PIONEERING") {
    return ImpactArea.ACADEMIC_PIONEERING;
  }
  if (s === "Research Breakthrough" || s === "RESEARCH_BREAKTHROUGH") {
    return ImpactArea.RESEARCH_BREAKTHROUGH;
  }
  return ImpactArea.INDUSTRY_LEADERSHIP;
}

function toMediaCategory(val: unknown): MediaCategory {
  const s = typeof val === "string" ? val.toLowerCase() : "";
  if (s === "research") return MediaCategory.RESEARCH;
  if (s === "campus") return MediaCategory.CAMPUS;
  return MediaCategory.TOUR;
}

function toInquiryStatus(val: unknown): InquiryStatus {
  const s = typeof val === "string" ? val.toUpperCase() : "";
  if (s === "IN_REVIEW") return InquiryStatus.IN_REVIEW;
  if (s === "RESOLVED") return InquiryStatus.RESOLVED;
  return InquiryStatus.NEW;
}

function parsePublishedAt(dateStr: string): Date {
  const cleaned = dateStr.replace(/[–—]\d+/g, "");
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? new Date() : new Date(parsed);
}

export async function listResource(resource: CmsResource) {
  switch (resource) {
    case "people":
      return getFacultyMembers({ includeUnpublished: true });
    case "facilities":
      return getFacilities();
    case "research":
      return getResearchAreas();
    case "projects":
      return getSponsoredProjects();
    case "publications":
      return getNotablePublications();
    case "news":
      return getNewsItems({ includeUnpublished: true });
    case "programs":
      return getAcademicPrograms();
    case "courses":
      return getCourses();
    case "alumni":
      return getAlumniStories();
    case "media":
      return getMediaItems();
    case "inquiries":
      return prisma.contactInquiry.findMany({
        orderBy: [{ createdAt: "desc" }],
      });
    case "settings": {
      const [siteConfig, homepageSections] = await Promise.all([
        getSiteConfigSetting(),
        getHomepageSectionsSetting(),
      ]);
      return [
        { id: "site_config", key: "site_config", value: siteConfig },
        {
          id: "homepage_sections",
          key: "homepage_sections",
          value: homepageSections,
        },
      ];
    }
  }
}

export async function createResource(
  resource: CmsResource,
  body: Record<string, unknown>
) {
  switch (resource) {
    case "people": {
      const name = String(body.name ?? "").trim();
      const slug = slugify(String(body.slug || name));
      const education = asStringArray(body.education);
      const researchInterests = asStringArray(body.researchInterests);
      const areasOfSpecialization = asStringArray(body.areasOfSpecialization);
      const coursesTaught = asStringArray(body.coursesTaught);
      const laboratories = asStringArray(body.laboratories);
      const publications = Array.isArray(body.selectedPublications)
        ? body.selectedPublications
        : [];

      const linkedinId = normalizeLinkedInId(body.linkedinId) ?? null;
      const socialLinks = parseSocialLinks(body.socialLinks, linkedinId);
      const imageUrl = String(body.image ?? "/media/people-overview.jpg").trim();
      const posterImage = body.posterImage
        ? String(body.posterImage).trim()
        : null;
      const photoSource =
        imageUrl.startsWith("/api/media/uploads/")
          ? PhotoSource.LOCAL
          : imageUrl.includes("res.cloudinary.com")
            ? PhotoSource.CLOUDINARY
            : PhotoSource.EXTERNAL;

      const created = await prisma.facultyMember.create({
        data: {
          slug,
          name,
          designation: String(body.designation ?? "Professor").trim(),
          role: toPersonRole(body.role),
          email: String(body.email ?? "").trim(),
          phone: body.phone ? String(body.phone).trim() : null,
          office: body.office ? String(body.office).trim() : null,
          image: imageUrl,
          posterImage,
          profileUrl: body.profileUrl ? String(body.profileUrl).trim() : null,
          linkedinId,
          photoSource,
          socialLinks: socialLinks as Prisma.InputJsonValue,
          isPublished: body.isPublished !== false,
          sortOrder: Number(body.sortOrder) || 0,
          education: {
            create: education.map((degree, sortOrder) => ({ degree, sortOrder })),
          },
          researchInterests: {
            create: researchInterests.map((topic, sortOrder) => ({
              topic,
              sortOrder,
            })),
          },
          areasOfSpecialization: {
            create: areasOfSpecialization.map((area, sortOrder) => ({
              area,
              sortOrder,
            })),
          },
          coursesTaught: {
            create: coursesTaught.map((title, sortOrder) => ({
              title,
              sortOrder,
            })),
          },
          laboratories: {
            create: laboratories.map((labName, sortOrder) => ({
              name: labName,
              sortOrder,
            })),
          },
          selectedPublications: {
            create: publications
              .filter(
                (pub: Record<string, unknown>) =>
                  String(pub.title ?? "").trim().length > 0
              )
              .map((pub: Record<string, unknown>, sortOrder) => ({
                title: String(pub.title ?? "").trim(),
                journal: String(pub.journal ?? "").trim(),
                year: Number(pub.year) || new Date().getFullYear(),
                doi: pub.doi ? String(pub.doi).trim() : null,
                sortOrder,
              })),
          },
        },
      });
      revalidateAllCmsPaths(`/people/${created.slug}`);
      return created;
    }

    case "facilities": {
      const name = String(body.name ?? "").trim();
      const slug = slugify(String(body.slug || name));
      const keyEquipment = asStringArray(body.keyEquipment);
      const created = await prisma.laboratoryFacility.create({
        data: {
          slug,
          name,
          category: toFacilityCategory(body.category),
          description: String(body.description ?? "").trim(),
          facultyInCharge: String(body.facultyInCharge ?? "").trim(),
          location: String(body.location ?? "").trim(),
          image: String(body.image ?? "/media/facilities-advanced.jpg").trim(),
          bookingPolicy: body.bookingPolicy
            ? String(body.bookingPolicy).trim()
            : null,
          sortOrder: Number(body.sortOrder) || 0,
          keyEquipment: {
            create: keyEquipment.map((eq, sortOrder) => ({
              name: eq,
              sortOrder,
            })),
          },
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "research": {
      const title = String(body.title ?? "").trim();
      const slug = slugify(String(body.slug || title));
      const topics = asStringArray(body.topics);
      const leadFaculty = asStringArray(body.leadFaculty);
      const highlightedProjects = asStringArray(body.highlightedProjects);
      const created = await prisma.researchArea.create({
        data: {
          slug,
          number: String(body.number ?? "01").trim(),
          title,
          tagline: String(body.tagline ?? "").trim(),
          description: String(body.description ?? "").trim(),
          image: String(body.image ?? "/media/microstructure-sem.jpg").trim(),
          sortOrder: Number(body.sortOrder) || 0,
          topics: {
            create: topics.map((t, sortOrder) => ({ title: t, sortOrder })),
          },
          leadFaculty: {
            create: leadFaculty.map((facultyName, sortOrder) => ({
              facultyName,
              sortOrder,
            })),
          },
          highlightedProjects: {
            create: highlightedProjects.map((p, sortOrder) => ({
              title: p,
              sortOrder,
            })),
          },
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "projects": {
      const created = await prisma.sponsoredProject.create({
        data: {
          title: String(body.title ?? "").trim(),
          agency: String(body.agency ?? "").trim(),
          amount: String(body.amount ?? "").trim(),
          duration: String(body.duration ?? "").trim(),
          investigator: String(body.investigator ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "publications": {
      const created = await prisma.notablePublication.create({
        data: {
          title: String(body.title ?? "").trim(),
          authors: String(body.authors ?? "").trim(),
          journal: String(body.journal ?? "").trim(),
          year: Number(body.year) || new Date().getFullYear(),
          citations: body.citations ? String(body.citations).trim() : null,
          doi: body.doi ? String(body.doi).trim() : null,
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "news": {
      const title = String(body.title ?? "").trim();
      const slug = slugify(String(body.slug || title));
      const dateStr = String(body.date ?? "").trim();
      const content = asStringArray(body.content);
      const created = await prisma.newsItem.create({
        data: {
          slug,
          type: toNewsType(body.type),
          title,
          date: dateStr,
          publishedAt: parsePublishedAt(dateStr),
          speakerOrAuthor: body.speakerOrAuthor
            ? String(body.speakerOrAuthor).trim()
            : null,
          location: body.location ? String(body.location).trim() : null,
          summary: String(body.summary ?? "").trim(),
          coverImage: body.coverImage ? String(body.coverImage).trim() : null,
          link: body.link ? String(body.link).trim() : `/news/${slug}`,
          featured: Boolean(body.featured),
          isPublished: body.isPublished !== false,
          content: {
            create: content.map((p, sortOrder) => ({ body: p, sortOrder })),
          },
        },
      });
      revalidateAllCmsPaths(`/news/${created.slug}`);
      return created;
    }

    case "programs": {
      const title = String(body.title ?? "").trim();
      const slug = slugify(String(body.slug || title));
      const highlights = asStringArray(body.curriculumHighlights);
      const created = await prisma.academicProgram.create({
        data: {
          slug,
          code: String(body.code ?? "01").trim(),
          title,
          level: toProgramLevel(body.level),
          duration: String(body.duration ?? "").trim(),
          degree: String(body.degree ?? "").trim(),
          description: String(body.description ?? "").trim(),
          eligibility: String(body.eligibility ?? "").trim(),
          admissionPathway: String(body.admissionPathway ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
          curriculumHighlights: {
            create: highlights.map((h, sortOrder) => ({ title: h, sortOrder })),
          },
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "courses": {
      const created = await prisma.course.create({
        data: {
          code: String(body.code ?? "").trim(),
          title: String(body.title ?? "").trim(),
          credits: String(body.credits ?? "3-0-0 (3)").trim(),
          level:
            String(body.level ?? "UG").toUpperCase() === "PG"
              ? CourseLevel.PG
              : CourseLevel.UG,
          semester: String(body.semester ?? "Semester I").trim(),
          description: String(body.description ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "alumni": {
      const created = await prisma.alumniStory.create({
        data: {
          name: String(body.name ?? "").trim(),
          batch: String(body.batch ?? "").trim(),
          currentRole: String(body.currentRole ?? "").trim(),
          organization: String(body.organization ?? "").trim(),
          quote: String(body.quote ?? "").trim(),
          story: String(body.story ?? "").trim(),
          image: String(body.image ?? "/media/people-overview.jpg").trim(),
          impactArea: toImpactArea(body.impactArea),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "media": {
      const created = await prisma.mediaItem.create({
        data: {
          title: String(body.title ?? "").trim(),
          type:
            String(body.type ?? "video").toLowerCase() === "image"
              ? MediaType.IMAGE
              : MediaType.VIDEO,
          src: String(body.src ?? "/media/lab-tour.jpg").trim(),
          poster: body.poster ? String(body.poster).trim() : null,
          youtubeId: body.youtubeId ? String(body.youtubeId).trim() : null,
          caption: body.caption ? String(body.caption).trim() : null,
          category: toMediaCategory(body.category),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return created;
    }

    case "inquiries":
      throw new Error("Inquiries are submitted through /api/inquiries.");

    case "settings": {
      const key = String(body.key ?? "").trim();
      const saved = await prisma.siteSetting.upsert({
        where: { key },
        update: { value: body.value as Prisma.InputJsonValue },
        create: { key, value: body.value as Prisma.InputJsonValue },
      });
      revalidateAllCmsPaths();
      return saved;
    }
  }
}

export async function updateResource(
  resource: CmsResource,
  id: string,
  body: Record<string, unknown>
) {
  switch (resource) {
    case "people": {
      const existing = await prisma.facultyMember.findUnique({
        where: { id },
        select: { image: true, posterImage: true },
      });
      const education = asStringArray(body.education);
      const researchInterests = asStringArray(body.researchInterests);
      const areasOfSpecialization = asStringArray(body.areasOfSpecialization);
      const coursesTaught = asStringArray(body.coursesTaught);
      const laboratories = asStringArray(body.laboratories);
      const publications = Array.isArray(body.selectedPublications)
        ? body.selectedPublications
        : [];
      const slug = body.slug ? slugify(String(body.slug)) : undefined;
      const linkedinId = normalizeLinkedInId(body.linkedinId) ?? null;
      const socialLinks = parseSocialLinks(body.socialLinks, linkedinId);
      const imageUrl = String(body.image ?? "/media/people-overview.jpg").trim();
      const posterImage = body.posterImage
        ? String(body.posterImage).trim()
        : null;
      const photoSource =
        imageUrl.startsWith("/api/media/uploads/")
          ? PhotoSource.LOCAL
          : imageUrl.includes("res.cloudinary.com")
            ? PhotoSource.CLOUDINARY
            : PhotoSource.EXTERNAL;

      const updated = await prisma.facultyMember.update({
        where: { id },
        data: {
          ...(slug ? { slug } : {}),
          name: String(body.name ?? "").trim(),
          designation: String(body.designation ?? "").trim(),
          role: toPersonRole(body.role),
          email: String(body.email ?? "").trim(),
          phone: body.phone ? String(body.phone).trim() : null,
          office: body.office ? String(body.office).trim() : null,
          image: imageUrl,
          posterImage,
          profileUrl: body.profileUrl ? String(body.profileUrl).trim() : null,
          linkedinId,
          photoSource,
          socialLinks: socialLinks as Prisma.InputJsonValue,
          isPublished: body.isPublished !== false,
          sortOrder: Number(body.sortOrder) || 0,
          education: {
            deleteMany: {},
            create: education.map((degree, sortOrder) => ({ degree, sortOrder })),
          },
          researchInterests: {
            deleteMany: {},
            create: researchInterests.map((topic, sortOrder) => ({
              topic,
              sortOrder,
            })),
          },
          areasOfSpecialization: {
            deleteMany: {},
            create: areasOfSpecialization.map((area, sortOrder) => ({
              area,
              sortOrder,
            })),
          },
          coursesTaught: {
            deleteMany: {},
            create: coursesTaught.map((title, sortOrder) => ({
              title,
              sortOrder,
            })),
          },
          laboratories: {
            deleteMany: {},
            create: laboratories.map((labName, sortOrder) => ({
              name: labName,
              sortOrder,
            })),
          },
          selectedPublications: {
            deleteMany: {},
            create: publications
              .filter(
                (pub: Record<string, unknown>) =>
                  String(pub.title ?? "").trim().length > 0
              )
              .map((pub: Record<string, unknown>, sortOrder) => ({
                title: String(pub.title ?? "").trim(),
                journal: String(pub.journal ?? "").trim(),
                year: Number(pub.year) || new Date().getFullYear(),
                doi: pub.doi ? String(pub.doi).trim() : null,
                sortOrder,
              })),
          },
        },
      });
      revalidateAllCmsPaths(`/people/${updated.slug}`);
      if (existing) {
        const removed: Array<string | null> = [];
        if (existing.image !== updated.image) removed.push(existing.image);
        if (existing.posterImage && existing.posterImage !== updated.posterImage) {
          removed.push(existing.posterImage);
        }
        if (removed.length > 0) {
          await cleanupOrphanedCloudinaryImages(removed);
        }
      }
      return updated;
    }

    case "facilities": {
      const existing = await prisma.laboratoryFacility.findUnique({
        where: { id },
        select: { image: true },
      });
      const keyEquipment = asStringArray(body.keyEquipment);
      const slug = body.slug ? slugify(String(body.slug)) : undefined;
      const updated = await prisma.laboratoryFacility.update({
        where: { id },
        data: {
          ...(slug ? { slug } : {}),
          name: String(body.name ?? "").trim(),
          category: toFacilityCategory(body.category),
          description: String(body.description ?? "").trim(),
          facultyInCharge: String(body.facultyInCharge ?? "").trim(),
          location: String(body.location ?? "").trim(),
          image: String(body.image ?? "/media/facilities-advanced.jpg").trim(),
          bookingPolicy: body.bookingPolicy
            ? String(body.bookingPolicy).trim()
            : null,
          sortOrder: Number(body.sortOrder) || 0,
          keyEquipment: {
            deleteMany: {},
            create: keyEquipment.map((eq, sortOrder) => ({
              name: eq,
              sortOrder,
            })),
          },
        },
      });
      revalidateAllCmsPaths();
      if (existing && existing.image !== updated.image) {
        await cleanupOrphanedCloudinaryImages([existing.image]);
      }
      return updated;
    }

    case "research": {
      const existing = await prisma.researchArea.findUnique({
        where: { id },
        select: { image: true },
      });
      const topics = asStringArray(body.topics);
      const leadFaculty = asStringArray(body.leadFaculty);
      const highlightedProjects = asStringArray(body.highlightedProjects);
      const slug = body.slug ? slugify(String(body.slug)) : undefined;
      const updated = await prisma.researchArea.update({
        where: { id },
        data: {
          ...(slug ? { slug } : {}),
          number: String(body.number ?? "01").trim(),
          title: String(body.title ?? "").trim(),
          tagline: String(body.tagline ?? "").trim(),
          description: String(body.description ?? "").trim(),
          image: String(body.image ?? "/media/microstructure-sem.jpg").trim(),
          sortOrder: Number(body.sortOrder) || 0,
          topics: {
            deleteMany: {},
            create: topics.map((t, sortOrder) => ({ title: t, sortOrder })),
          },
          leadFaculty: {
            deleteMany: {},
            create: leadFaculty.map((facultyName, sortOrder) => ({
              facultyName,
              sortOrder,
            })),
          },
          highlightedProjects: {
            deleteMany: {},
            create: highlightedProjects.map((p, sortOrder) => ({
              title: p,
              sortOrder,
            })),
          },
        },
      });
      revalidateAllCmsPaths();
      if (existing && existing.image !== updated.image) {
        await cleanupOrphanedCloudinaryImages([existing.image]);
      }
      return updated;
    }

    case "projects": {
      const updated = await prisma.sponsoredProject.update({
        where: { id },
        data: {
          title: String(body.title ?? "").trim(),
          agency: String(body.agency ?? "").trim(),
          amount: String(body.amount ?? "").trim(),
          duration: String(body.duration ?? "").trim(),
          investigator: String(body.investigator ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return updated;
    }

    case "publications": {
      const updated = await prisma.notablePublication.update({
        where: { id },
        data: {
          title: String(body.title ?? "").trim(),
          authors: String(body.authors ?? "").trim(),
          journal: String(body.journal ?? "").trim(),
          year: Number(body.year) || new Date().getFullYear(),
          citations: body.citations ? String(body.citations).trim() : null,
          doi: body.doi ? String(body.doi).trim() : null,
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return updated;
    }

    case "news": {
      const existing = await prisma.newsItem.findUnique({
        where: { id },
        select: { coverImage: true },
      });
      const dateStr = String(body.date ?? "").trim();
      const content = asStringArray(body.content);
      const slug = body.slug ? slugify(String(body.slug)) : undefined;
      const updated = await prisma.newsItem.update({
        where: { id },
        data: {
          ...(slug ? { slug } : {}),
          type: toNewsType(body.type),
          title: String(body.title ?? "").trim(),
          date: dateStr,
          publishedAt: parsePublishedAt(dateStr),
          speakerOrAuthor: body.speakerOrAuthor
            ? String(body.speakerOrAuthor).trim()
            : null,
          location: body.location ? String(body.location).trim() : null,
          summary: String(body.summary ?? "").trim(),
          coverImage: body.coverImage ? String(body.coverImage).trim() : null,
          link: body.link ? String(body.link).trim() : undefined,
          featured: Boolean(body.featured),
          isPublished: body.isPublished !== false,
          content: {
            deleteMany: {},
            create: content.map((p, sortOrder) => ({ body: p, sortOrder })),
          },
        },
      });
      revalidateAllCmsPaths(`/news/${updated.slug}`);
      if (existing?.coverImage && existing.coverImage !== updated.coverImage) {
        await cleanupOrphanedCloudinaryImages([existing.coverImage]);
      }
      return updated;
    }

    case "programs": {
      const highlights = asStringArray(body.curriculumHighlights);
      const updated = await prisma.academicProgram.update({
        where: { id },
        data: {
          code: String(body.code ?? "01").trim(),
          title: String(body.title ?? "").trim(),
          level: toProgramLevel(body.level),
          duration: String(body.duration ?? "").trim(),
          degree: String(body.degree ?? "").trim(),
          description: String(body.description ?? "").trim(),
          eligibility: String(body.eligibility ?? "").trim(),
          admissionPathway: String(body.admissionPathway ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
          curriculumHighlights: {
            deleteMany: {},
            create: highlights.map((h, sortOrder) => ({ title: h, sortOrder })),
          },
        },
      });
      revalidateAllCmsPaths();
      return updated;
    }

    case "courses": {
      const updated = await prisma.course.update({
        where: { id },
        data: {
          code: String(body.code ?? "").trim(),
          title: String(body.title ?? "").trim(),
          credits: String(body.credits ?? "").trim(),
          level:
            String(body.level ?? "UG").toUpperCase() === "PG"
              ? CourseLevel.PG
              : CourseLevel.UG,
          semester: String(body.semester ?? "").trim(),
          description: String(body.description ?? "").trim(),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      return updated;
    }

    case "alumni": {
      const existing = await prisma.alumniStory.findUnique({
        where: { id },
        select: { image: true },
      });
      const updated = await prisma.alumniStory.update({
        where: { id },
        data: {
          name: String(body.name ?? "").trim(),
          batch: String(body.batch ?? "").trim(),
          currentRole: String(body.currentRole ?? "").trim(),
          organization: String(body.organization ?? "").trim(),
          quote: String(body.quote ?? "").trim(),
          story: String(body.story ?? "").trim(),
          image: String(body.image ?? "/media/people-overview.jpg").trim(),
          impactArea: toImpactArea(body.impactArea),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      if (existing && existing.image !== updated.image) {
        await cleanupOrphanedCloudinaryImages([existing.image]);
      }
      return updated;
    }

    case "media": {
      const existing = await prisma.mediaItem.findUnique({
        where: { id },
        select: { src: true, poster: true },
      });
      const updated = await prisma.mediaItem.update({
        where: { id },
        data: {
          title: String(body.title ?? "").trim(),
          type:
            String(body.type ?? "video").toLowerCase() === "image"
              ? MediaType.IMAGE
              : MediaType.VIDEO,
          src: String(body.src ?? "").trim(),
          poster: body.poster ? String(body.poster).trim() : null,
          youtubeId: body.youtubeId ? String(body.youtubeId).trim() : null,
          caption: body.caption ? String(body.caption).trim() : null,
          category: toMediaCategory(body.category),
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateAllCmsPaths();
      if (existing) {
        const removed: Array<string | null> = [];
        if (existing.src !== updated.src) removed.push(existing.src);
        if (existing.poster && existing.poster !== updated.poster) {
          removed.push(existing.poster);
        }
        if (removed.length > 0) {
          await cleanupOrphanedCloudinaryImages(removed);
        }
      }
      return updated;
    }

    case "inquiries": {
      const updated = await prisma.contactInquiry.update({
        where: { id },
        data: {
          status: toInquiryStatus(body.status),
          adminNote: body.adminNote ? String(body.adminNote).trim() : null,
        },
      });
      return updated;
    }

    case "settings": {
      const existing = await prisma.siteSetting.findUnique({
        where: { key: id },
        select: { value: true },
      });
      const updated = await prisma.siteSetting.upsert({
        where: { key: id },
        update: { value: body.value as Prisma.InputJsonValue },
        create: { key: id, value: body.value as Prisma.InputJsonValue },
      });
      revalidateAllCmsPaths();
      if (
        id === "site_config" &&
        existing?.value &&
        typeof existing.value === "object"
      ) {
        const prev = existing.value as Record<string, unknown>;
        const nextStr = JSON.stringify(body.value ?? {});
        const candidates = [
          prev.heroImage,
          prev.facilitiesBannerImage,
          prev.legacyImage,
          prev.aboutHeroImage,
          prev.spotlightImage,
        ].filter(
          (u): u is string => typeof u === "string" && !nextStr.includes(u)
        );
        if (candidates.length > 0) {
          await cleanupOrphanedCloudinaryImages(candidates);
        }
      }
      return updated;
    }
  }
}

export async function deleteResource(resource: CmsResource, id: string) {
  const imagesToCleanup: Array<string | null | undefined> = [];

  switch (resource) {
    case "people": {
      const deleted = await prisma.facultyMember.delete({
        where: { id },
        select: { image: true, posterImage: true },
      });
      imagesToCleanup.push(deleted.image, deleted.posterImage);
      break;
    }
    case "facilities": {
      const deleted = await prisma.laboratoryFacility.delete({
        where: { id },
        select: { image: true },
      });
      imagesToCleanup.push(deleted.image);
      break;
    }
    case "research": {
      const deleted = await prisma.researchArea.delete({
        where: { id },
        select: { image: true },
      });
      imagesToCleanup.push(deleted.image);
      break;
    }
    case "projects":
      await prisma.sponsoredProject.delete({ where: { id } });
      break;
    case "publications":
      await prisma.notablePublication.delete({ where: { id } });
      break;
    case "news": {
      const deleted = await prisma.newsItem.delete({
        where: { id },
        select: { coverImage: true },
      });
      imagesToCleanup.push(deleted.coverImage);
      break;
    }
    case "programs":
      await prisma.academicProgram.delete({ where: { id } });
      break;
    case "courses":
      await prisma.course.delete({ where: { id } });
      break;
    case "alumni": {
      const deleted = await prisma.alumniStory.delete({
        where: { id },
        select: { image: true },
      });
      imagesToCleanup.push(deleted.image);
      break;
    }
    case "media": {
      const deleted = await prisma.mediaItem.delete({
        where: { id },
        select: { src: true, poster: true },
      });
      imagesToCleanup.push(deleted.src, deleted.poster);
      break;
    }
    case "inquiries":
      await prisma.contactInquiry.delete({ where: { id } });
      break;
    case "settings":
      throw new Error("Site settings cannot be deleted.");
  }

  if (imagesToCleanup.length > 0) {
    await cleanupOrphanedCloudinaryImages(imagesToCleanup);
  }
  revalidateAllCmsPaths();
}
