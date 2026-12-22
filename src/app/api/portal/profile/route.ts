import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PhotoSource, Prisma } from "@prisma/client";
import { getSessionFromRequest, NO_STORE_HEADERS, verifyActiveSession } from "@/lib/admin-auth";
import { cleanupOrphanedCloudinaryImages } from "@/lib/cloudinary-cleanup";
import { prisma } from "@/lib/prisma";
import { normalizeLinkedInId, parseSocialLinks } from "@/lib/social-links";

export const dynamic = "force-dynamic";

function asList(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val === "string") {
    return val
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export async function GET(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const requestedId =
    session.role === "ADMIN"
      ? request.nextUrl.searchParams.get("facultyId") || session.facultyId
      : session.facultyId;

  if (!requestedId) {
    return NextResponse.json(
      { ok: false, error: "No linked faculty profile on this session." },
      { status: 404 }
    );
  }

  const row = await prisma.facultyMember.findUnique({
    where: { id: requestedId },
    include: {
      education: { orderBy: { sortOrder: "asc" } },
      researchInterests: { orderBy: { sortOrder: "asc" } },
      areasOfSpecialization: { orderBy: { sortOrder: "asc" } },
      selectedPublications: { orderBy: [{ year: "desc" }, { sortOrder: "asc" }] },
      coursesTaught: { orderBy: { sortOrder: "asc" } },
      laboratories: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!row) {
    return NextResponse.json({ ok: false, error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    profile: {
      id: row.id,
      slug: row.slug,
      name: row.name,
      designation: row.designation,
      email: row.email,
      phone: row.phone ?? "",
      office: row.office ?? "",
      image: row.image,
      posterImage: row.posterImage ?? "",
      profileUrl: row.profileUrl ?? "",
      isPublished: row.isPublished,
      linkedinId: row.linkedinId ?? "",
      socialLinks: parseSocialLinks(row.socialLinks, row.linkedinId),
      education: row.education.map((e) => e.degree),
      researchInterests: row.researchInterests.map((r) => r.topic),
      areasOfSpecialization: row.areasOfSpecialization.map((a) => a.area),
      coursesTaught: row.coursesTaught.map((c) => c.title),
      laboratories: row.laboratories.map((l) => l.name),
      selectedPublications: row.selectedPublications.map((p) => ({
        title: p.title,
        journal: p.journal,
        year: p.year,
        doi: p.doi ?? "",
        linkUrl: p.linkUrl ?? "",
        fileUrl: p.fileUrl ?? "",
      })),
    },
  }, { headers: NO_STORE_HEADERS });
}

export async function POST(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const targetId =
      session.role === "ADMIN" && typeof body.facultyId === "string" && body.facultyId
        ? body.facultyId
        : session.facultyId;

    if (!targetId) {
      return NextResponse.json(
        { ok: false, error: "No linked faculty profile." },
        { status: 400 }
      );
    }

    const existing = await prisma.facultyMember.findUnique({
      where: { id: targetId },
      select: { id: true, slug: true, image: true, posterImage: true },
    });
    if (!existing) {
      return NextResponse.json({ ok: false, error: "Profile not found" }, { status: 404 });
    }

    const education = asList(body.education);
    const researchInterests = asList(body.researchInterests);
    const areasOfSpecialization = asList(body.areasOfSpecialization);
    const coursesTaught = asList(body.coursesTaught);
    const laboratories = asList(body.laboratories);
    const publications = Array.isArray(body.selectedPublications)
      ? body.selectedPublications
      : [];

    const linkedinId = normalizeLinkedInId(body.linkedinId) ?? null;
    const socialLinks = parseSocialLinks(body.socialLinks, linkedinId);
    const imageUrl =
      String(body.image ?? "").trim() || existing.image || "/media/people-overview.jpg";
    const posterImage = body.posterImage
      ? String(body.posterImage).trim() || null
      : null;

    const updated = await prisma.facultyMember.update({
      where: { id: targetId },
      data: {
        name: body.name ? String(body.name).trim() : undefined,
        designation: body.designation ? String(body.designation).trim() : undefined,
        phone: body.phone ? String(body.phone).trim() : null,
        office: body.office ? String(body.office).trim() : null,
        image: imageUrl,
        posterImage,
        profileUrl: body.profileUrl ? String(body.profileUrl).trim() : null,
        isPublished:
          body.isPublished === undefined ? undefined : Boolean(body.isPublished),
        linkedinId,
        photoSource: imageUrl.startsWith("/api/media/uploads/")
          ? PhotoSource.LOCAL
          : imageUrl.includes("res.cloudinary.com")
            ? PhotoSource.CLOUDINARY
            : PhotoSource.EXTERNAL,
        socialLinks: socialLinks as Prisma.InputJsonValue,
        education: {
          deleteMany: {},
          create: education.map((degree, sortOrder) => ({ degree, sortOrder })),
        },
        researchInterests: {
          deleteMany: {},
          create: researchInterests.map((topic, sortOrder) => ({ topic, sortOrder })),
        },
        areasOfSpecialization: {
          deleteMany: {},
          create: areasOfSpecialization.map((area, sortOrder) => ({ area, sortOrder })),
        },
        coursesTaught: {
          deleteMany: {},
          create: coursesTaught.map((title, sortOrder) => ({ title, sortOrder })),
        },
        laboratories: {
          deleteMany: {},
          create: laboratories.map((name, sortOrder) => ({ name, sortOrder })),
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
              linkUrl: pub.linkUrl ? String(pub.linkUrl).trim() : null,
              fileUrl: pub.fileUrl ? String(pub.fileUrl).trim() : null,
              sortOrder,
            })),
        },
      },
    });

    const stale: Array<string | null> = [];
    if (existing.image !== updated.image) stale.push(existing.image);
    if (existing.posterImage && existing.posterImage !== updated.posterImage) {
      stale.push(existing.posterImage);
    }
    if (stale.length > 0) {
      await cleanupOrphanedCloudinaryImages(stale);
    }

    revalidatePath("/");
    revalidatePath("/people");
    revalidatePath(`/people/${updated.slug}`);

    return NextResponse.json({ ok: true, profile: updated });
  } catch (error) {
    console.error("Profile update failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to update profile",
      },
      { status: 400 }
    );
  }
}
