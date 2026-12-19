import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { AuthRole, StudentProgram } from "@prisma/client";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { toStudentProgram } from "@/lib/student-service";

export const dynamic = "force-dynamic";

function formatFormRow(row: {
  id: string;
  token: string;
  title: string;
  description: string | null;
  issuedByRole: AuthRole;
  issuedByFacultyId: string | null;
  allowedPrograms: StudentProgram[];
  defaultBatchYear: string | null;
  requireKgpEmail: boolean;
  autoApprove: boolean;
  isActive: boolean;
  expiresAt: Date | null;
  submissionCount: number;
  createdAt: Date;
  issuedByFaculty?: { id: string; name: string } | null;
}) {
  return {
    id: row.id,
    token: row.token,
    title: row.title,
    description: row.description ?? undefined,
    issuedByRole: row.issuedByRole,
    issuedByFacultyId: row.issuedByFacultyId ?? undefined,
    issuedByFacultyName: row.issuedByFaculty?.name ?? undefined,
    allowedPrograms: row.allowedPrograms,
    defaultBatchYear: row.defaultBatchYear ?? undefined,
    requireKgpEmail: row.requireKgpEmail,
    autoApprove: row.autoApprove,
    isActive: row.isActive,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : undefined,
    submissionCount: row.submissionCount,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.studentIntakeForm.findMany({
    where:
      session.role === "FACULTY"
        ? { issuedByFacultyId: session.facultyId || "__none__" }
        : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      issuedByFaculty: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({
    ok: true,
    items: rows.map(formatFormRow),
  });
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === "FACULTY" && !session.facultyId) {
    return NextResponse.json(
      { ok: false, error: "No linked faculty profile." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Form title is required." },
        { status: 400 }
      );
    }

    const rawPrograms = Array.isArray(body.allowedPrograms)
      ? body.allowedPrograms
      : ["PHD_SCHOLAR"];
    const allowedPrograms = Array.from(
      new Set(rawPrograms.map((p) => toStudentProgram(p)))
    );

    const tokenPrefix = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 18);
    const token = `${tokenPrefix || "intake"}-${crypto
      .randomBytes(4)
      .toString("hex")}`;

    const issuedByFacultyId =
      session.role === "FACULTY"
        ? session.facultyId
        : body.issuedByFacultyId
          ? String(body.issuedByFacultyId).trim()
          : null;

    const expiresAt =
      typeof body.expiresAt === "string" && body.expiresAt.trim()
        ? new Date(body.expiresAt.trim())
        : null;

    const created = await prisma.studentIntakeForm.create({
      data: {
        token,
        title,
        description: body.description ? String(body.description).trim() : null,
        issuedByRole:
          session.role === "FACULTY" ? AuthRole.FACULTY : AuthRole.ADMIN,
        issuedByFacultyId: issuedByFacultyId || null,
        allowedPrograms,
        defaultBatchYear: body.defaultBatchYear
          ? String(body.defaultBatchYear).trim()
          : null,
        requireKgpEmail: body.requireKgpEmail !== false,
        autoApprove: Boolean(body.autoApprove),
        isActive: body.isActive !== false,
        expiresAt:
          expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      },
      include: {
        issuedByFaculty: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(
      { ok: true, item: formatFormRow(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create student form:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to create form",
      },
      { status: 400 }
    );
  }
}
