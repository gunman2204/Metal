import { revalidatePath } from "next/cache";
import {
  ApprovalStatus,
  PhotoSource,
  Prisma,
  StudentProgram,
  StudentStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cleanupOrphanedCloudinaryImages } from "@/lib/cloudinary-cleanup";
import { normalizeLinkedInId, parseSocialLinks } from "@/lib/social-links";
import type {
  ApprovalStatusType,
  PhotoSourceType,
  StudentItem,
  StudentProgramType,
  StudentStatusType,
} from "@/types";

export const PROGRAM_LABELS: Record<StudentProgramType, string> = {
  UG: "UG (B.Tech)",
  PG: "PG (M.Tech / M.Sc)",
  FIVE_YEAR: "5-Year Integrated",
  DUAL_DEGREE: "Dual Degree (B.Tech + M.Tech)",
  PHD_SCHOLAR: "Ph.D. Research Scholar",
};

export function toStudentProgram(val: unknown): StudentProgram {
  const s = String(val ?? "PHD_SCHOLAR").trim().toUpperCase();
  if (s === "UG" || s === "B.TECH" || s === "BTECH") return StudentProgram.UG;
  if (s === "PG" || s === "M.TECH" || s === "MTECH") return StudentProgram.PG;
  if (s === "FIVE_YEAR" || s === "5-YEAR" || s === "5 YEAR" || s === "INTEGRATED") {
    return StudentProgram.FIVE_YEAR;
  }
  if (s === "DUAL_DEGREE" || s === "DUAL DEGREE" || s === "DUAL") {
    return StudentProgram.DUAL_DEGREE;
  }
  return StudentProgram.PHD_SCHOLAR;
}

export function toStudentStatus(val: unknown): StudentStatus {
  const s = String(val ?? "ACTIVE").trim().toUpperCase();
  if (s === "GRADUATED") return StudentStatus.GRADUATED;
  if (s === "ON_LEAVE" || s === "ON LEAVE") return StudentStatus.ON_LEAVE;
  return StudentStatus.ACTIVE;
}

export function toApprovalStatus(val: unknown): ApprovalStatus {
  const s = String(val ?? "APPROVED").trim().toUpperCase();
  if (s === "PENDING_REVIEW" || s === "PENDING") {
    return ApprovalStatus.PENDING_REVIEW;
  }
  if (s === "REJECTED") return ApprovalStatus.REJECTED;
  return ApprovalStatus.APPROVED;
}

export function inferPhotoSource(url: string, explicit?: unknown): PhotoSource {
  const raw = String(explicit ?? "").trim().toUpperCase();
  if (
    raw === "LOCAL" ||
    raw === "CLOUDINARY" ||
    raw === "LINKEDIN" ||
    raw === "EXTERNAL"
  ) {
    return raw as PhotoSource;
  }
  if (url.startsWith("/api/media/uploads/")) return PhotoSource.LOCAL;
  if (url.includes("res.cloudinary.com")) return PhotoSource.CLOUDINARY;
  if (url.includes("licdn.com")) return PhotoSource.LINKEDIN;
  return PhotoSource.LOCAL;
}

function asSkillsArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function formatStudentRow(row: {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  personalEmail: string | null;
  phone: string | null;
  programType: StudentProgram;
  batchYear: string;
  joiningDate: string | null;
  expectedGraduationYear: string | null;
  academicStatus: StudentStatus;
  hallOfResidence: string | null;
  fellowshipType: string | null;
  cgpa: string | null;
  researchTopic: string | null;
  thesisTitle: string | null;
  bio: string | null;
  skillsOrInterests: string[];
  image: string;
  posterImage: string | null;
  photoSource: PhotoSource;
  linkedinId: string | null;
  socialLinks: Prisma.JsonValue;
  supervisorId: string | null;
  coSupervisorId: string | null;
  isPublished: boolean;
  approvalStatus: ApprovalStatus;
  submittedFormId: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  supervisor?: { id: string; name: string; slug: string } | null;
  coSupervisor?: { id: string; name: string } | null;
}): StudentItem {
  return {
    id: row.id,
    rollNumber: row.rollNumber,
    name: row.name,
    email: row.email,
    personalEmail: row.personalEmail ?? undefined,
    phone: row.phone ?? undefined,
    programType: row.programType as StudentProgramType,
    batchYear: row.batchYear,
    joiningDate: row.joiningDate ?? undefined,
    expectedGraduationYear: row.expectedGraduationYear ?? undefined,
    academicStatus: row.academicStatus as StudentStatusType,
    hallOfResidence: row.hallOfResidence ?? undefined,
    fellowshipType: row.fellowshipType ?? undefined,
    cgpa: row.cgpa ?? undefined,
    researchTopic: row.researchTopic ?? undefined,
    thesisTitle: row.thesisTitle ?? undefined,
    bio: row.bio ?? undefined,
    skillsOrInterests: row.skillsOrInterests ?? [],
    image: row.image,
    posterImage: row.posterImage ?? undefined,
    photoSource: row.photoSource as PhotoSourceType,
    linkedinId: row.linkedinId ?? undefined,
    socialLinks: parseSocialLinks(row.socialLinks, row.linkedinId),
    supervisorId: row.supervisorId ?? undefined,
    supervisorName: row.supervisor?.name ?? undefined,
    supervisorSlug: row.supervisor?.slug ?? undefined,
    coSupervisorId: row.coSupervisorId ?? undefined,
    coSupervisorName: row.coSupervisor?.name ?? undefined,
    isPublished: row.isPublished,
    approvalStatus: row.approvalStatus as ApprovalStatusType,
    submittedFormId: row.submittedFormId ?? undefined,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function buildStudentWhere(filters?: {
  supervisorId?: string;
  programType?: string;
  approvalStatus?: string;
  batchYear?: string;
  submittedFormId?: string;
  onlySubmissions?: boolean;
  search?: string;
}): Prisma.StudentWhereInput {
  const where: Prisma.StudentWhereInput = {};

  if (filters?.supervisorId) {
    where.OR = [
      { supervisorId: filters.supervisorId },
      { coSupervisorId: filters.supervisorId },
    ];
  }
  if (filters?.programType && filters.programType !== "ALL") {
    where.programType = toStudentProgram(filters.programType);
  }
  if (filters?.approvalStatus && filters.approvalStatus !== "ALL") {
    where.approvalStatus = toApprovalStatus(filters.approvalStatus);
  }
  if (filters?.batchYear && filters.batchYear !== "ALL") {
    where.batchYear = filters.batchYear;
  }
  if (filters?.submittedFormId) {
    where.submittedFormId = filters.submittedFormId;
  } else if (filters?.onlySubmissions) {
    where.submittedFormId = { not: null };
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    const searchCond: Prisma.StudentWhereInput = {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { rollNumber: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { researchTopic: { contains: q, mode: "insensitive" } },
        { thesisTitle: { contains: q, mode: "insensitive" } },
      ],
    };
    where.AND = where.AND
      ? [...(Array.isArray(where.AND) ? where.AND : [where.AND]), searchCond]
      : [searchCond];
  }

  return where;
}

export async function listStudents(filters?: {
  supervisorId?: string;
  programType?: string;
  approvalStatus?: string;
  batchYear?: string;
  search?: string;
}): Promise<StudentItem[]> {
  const where = buildStudentWhere(filters);
  const rows = await prisma.student.findMany({
    where,
    orderBy: [{ batchYear: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    include: {
      supervisor: { select: { id: true, name: true, slug: true } },
      coSupervisor: { select: { id: true, name: true } },
    },
  });

  return rows.map(formatStudentRow);
}

export interface PaginatedStudentsResult {
  items: StudentItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
  facets: {
    totalAll: number;
    pendingCount: number;
    byProgram: Record<StudentProgramType, number>;
    years: Array<{ year: string; count: number }>;
  };
}

export async function listStudentsPaginated(filters?: {
  supervisorId?: string;
  programType?: string;
  approvalStatus?: string;
  batchYear?: string;
  submittedFormId?: string;
  onlySubmissions?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedStudentsResult> {
  const pageSize = Math.min(200, Math.max(1, Number(filters?.pageSize ?? 25)));
  const requestedPage = Math.max(1, Number(filters?.page ?? 1));

  const where = buildStudentWhere(filters);
  const scopeWhere = buildStudentWhere({ supervisorId: filters?.supervisorId });
  const yearScopeWhere = buildStudentWhere({
    supervisorId: filters?.supervisorId,
    programType: filters?.programType,
  });

  const [totalCount, programGroups, pendingCount, yearGroups] =
    await Promise.all([
      prisma.student.count({ where }),
      prisma.student.groupBy({
        by: ["programType"],
        where: scopeWhere,
        _count: { _all: true },
      }),
      prisma.student.count({
        where: { ...scopeWhere, approvalStatus: ApprovalStatus.PENDING_REVIEW },
      }),
      prisma.student.groupBy({
        by: ["batchYear"],
        where: yearScopeWhere,
        _count: { _all: true },
      }),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(requestedPage, totalPages);

  const rows = await prisma.student.findMany({
    where,
    orderBy: [{ batchYear: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    skip: (safePage - 1) * pageSize,
    take: pageSize,
    include: {
      supervisor: { select: { id: true, name: true, slug: true } },
      coSupervisor: { select: { id: true, name: true } },
    },
  });

  const byProgram: Record<StudentProgramType, number> = {
    UG: 0,
    PG: 0,
    FIVE_YEAR: 0,
    DUAL_DEGREE: 0,
    PHD_SCHOLAR: 0,
  };
  let totalAll = 0;
  for (const g of programGroups) {
    const prog = g.programType as StudentProgramType;
    byProgram[prog] = g._count._all;
    totalAll += g._count._all;
  }

  const years = yearGroups
    .filter((y) => y.batchYear)
    .map((y) => ({ year: y.batchYear, count: y._count._all }))
    .sort((a, b) => b.year.localeCompare(a.year));

  return {
    items: rows.map(formatStudentRow),
    pagination: {
      page: safePage,
      pageSize,
      totalCount,
      totalPages,
    },
    facets: {
      totalAll,
      pendingCount,
      byProgram,
      years,
    },
  };
}

export function revalidatePeoplePages(supervisorSlug?: string | null) {
  revalidatePath("/");
  revalidatePath("/people");
  if (supervisorSlug) {
    revalidatePath(`/people/${supervisorSlug}`);
  }
}

export interface StudentMutationOptions {
  forcedSupervisorId?: string;
  forcedApprovalStatus?: ApprovalStatus;
  submittedFormId?: string;
}

export async function upsertStudentRecord(
  body: Record<string, unknown>,
  existingId?: string,
  options?: StudentMutationOptions
): Promise<StudentItem> {
  const rollNumber = String(body.rollNumber ?? "")
    .trim()
    .toUpperCase();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();

  if (!rollNumber || !name || !email) {
    throw new Error("Roll number, name, and email are required.");
  }

  const programType = toStudentProgram(body.programType);
  const approvalStatus =
    options?.forcedApprovalStatus ?? toApprovalStatus(body.approvalStatus);

  // Strict privacy invariant: only approved PHD_SCHOLAR records may be published publicly.
  const isPublished =
    programType === StudentProgram.PHD_SCHOLAR &&
    approvalStatus === ApprovalStatus.APPROVED &&
    Boolean(body.isPublished);

  const image =
    String(body.image ?? "").trim() || "/media/people-overview.jpg";
  const posterImage = body.posterImage
    ? String(body.posterImage).trim() || null
    : null;
  const linkedinId = normalizeLinkedInId(body.linkedinId) ?? null;
  const socialLinks = parseSocialLinks(body.socialLinks, linkedinId);
  const supervisorId =
    options?.forcedSupervisorId !== undefined
      ? options.forcedSupervisorId
      : body.supervisorId
        ? String(body.supervisorId).trim()
        : null;
  const coSupervisorId = body.coSupervisorId
    ? String(body.coSupervisorId).trim()
    : null;

  const data: Prisma.StudentUncheckedCreateInput = {
    rollNumber,
    name,
    email,
    personalEmail: body.personalEmail
      ? String(body.personalEmail).trim().toLowerCase()
      : null,
    phone: body.phone ? String(body.phone).trim() : null,
    programType,
    batchYear: String(body.batchYear ?? new Date().getFullYear()).trim(),
    joiningDate: body.joiningDate ? String(body.joiningDate).trim() : null,
    expectedGraduationYear: body.expectedGraduationYear
      ? String(body.expectedGraduationYear).trim()
      : null,
    academicStatus: toStudentStatus(body.academicStatus),
    hallOfResidence: body.hallOfResidence
      ? String(body.hallOfResidence).trim()
      : null,
    fellowshipType: body.fellowshipType
      ? String(body.fellowshipType).trim()
      : null,
    cgpa: body.cgpa ? String(body.cgpa).trim() : null,
    researchTopic: body.researchTopic
      ? String(body.researchTopic).trim()
      : null,
    thesisTitle: body.thesisTitle ? String(body.thesisTitle).trim() : null,
    bio: body.bio ? String(body.bio).trim() : null,
    skillsOrInterests: asSkillsArray(body.skillsOrInterests),
    image,
    posterImage,
    photoSource: inferPhotoSource(image, body.photoSource),
    linkedinId,
    socialLinks: socialLinks as Prisma.InputJsonValue,
    supervisorId: supervisorId || null,
    coSupervisorId: coSupervisorId || null,
    isPublished,
    approvalStatus,
    ...(options?.submittedFormId
      ? { submittedFormId: options.submittedFormId }
      : {}),
    sortOrder: Number(body.sortOrder) || 0,
  };

  let saved;
  if (existingId) {
    const existing = await prisma.student.findUnique({
      where: { id: existingId },
      select: { image: true, posterImage: true },
    });
    if (!existing) {
      throw new Error("Student record not found.");
    }

    saved = await prisma.student.update({
      where: { id: existingId },
      data,
      include: {
        supervisor: { select: { id: true, name: true, slug: true } },
        coSupervisor: { select: { id: true, name: true } },
      },
    });

    const staleImages: Array<string | null> = [];
    if (existing.image !== saved.image) staleImages.push(existing.image);
    if (existing.posterImage && existing.posterImage !== saved.posterImage) {
      staleImages.push(existing.posterImage);
    }
    if (staleImages.length > 0) {
      await cleanupOrphanedCloudinaryImages(staleImages);
    }
  } else {
    saved = await prisma.student.create({
      data,
      include: {
        supervisor: { select: { id: true, name: true, slug: true } },
        coSupervisor: { select: { id: true, name: true } },
      },
    });
  }

  revalidatePeoplePages(saved.supervisor?.slug);
  if (saved.programType === StudentProgram.PHD_SCHOLAR) {
    revalidatePath(`/people/scholars/${saved.id}`);
  }
  return formatStudentRow(saved);
}

export async function deleteStudentRecord(
  id: string,
  requiredSupervisorId?: string
): Promise<void> {
  const existing = await prisma.student.findUnique({
    where: { id },
    include: { supervisor: { select: { slug: true } } },
  });

  if (!existing) {
    throw new Error("Student record not found.");
  }

  if (
    requiredSupervisorId &&
    existing.supervisorId !== requiredSupervisorId
  ) {
    throw new Error("You do not have permission to delete this student.");
  }

  await prisma.student.delete({ where: { id } });
  await cleanupOrphanedCloudinaryImages([existing.image, existing.posterImage]);
  revalidatePeoplePages(existing.supervisor?.slug);
}
