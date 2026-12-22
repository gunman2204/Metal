import { NextRequest, NextResponse } from "next/server";
import { ApprovalStatus, StudentProgram } from "@prisma/client";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import {
  listStudentsPaginated,
  toStudentProgram,
  upsertStudentRecord,
} from "@/lib/student-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sp = request.nextUrl.searchParams;
    const supervisorId =
      session.role === "FACULTY"
        ? session.facultyId || "__none__"
        : sp.get("supervisorId") || undefined;

    const pageParam = Number(sp.get("page") || "1");
    const pageSizeParam = Number(sp.get("pageSize") || "25");

    const [paginated, facultyList] = await Promise.all([
      listStudentsPaginated({
        supervisorId,
        programType: sp.get("programType") || undefined,
        approvalStatus: sp.get("approvalStatus") || undefined,
        batchYear: sp.get("batchYear") || undefined,
        submittedFormId: sp.get("submittedFormId") || undefined,
        onlySubmissions: sp.get("onlySubmissions") === "true",
        search: sp.get("search") || undefined,
        page: Number.isFinite(pageParam) ? pageParam : 1,
        pageSize: Number.isFinite(pageSizeParam) ? pageSizeParam : 25,
      }),
      prisma.facultyMember.findMany({
        where: { role: "FACULTY" },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true, email: true },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      items: paginated.items,
      pagination: paginated.pagination,
      facets: paginated.facets,
      facultyList,
      role: session.role,
      facultyId: session.facultyId ?? null,
    });
  } catch (error) {
    console.error("Failed to list students:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load students" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === "FACULTY" && !session.facultyId) {
    return NextResponse.json(
      { ok: false, error: "No linked faculty profile found." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Bulk CSV import (Admin only)
    if (body.action === "bulk_import") {
      if (session.role !== "ADMIN") {
        return NextResponse.json(
          { ok: false, error: "Only administrators can run bulk CSV imports." },
          { status: 403 }
        );
      }

      const rows = Array.isArray(body.rows) ? body.rows : [];
      const defaultProgram = body.defaultProgramType
        ? toStudentProgram(body.defaultProgramType)
        : StudentProgram.UG;
      const defaultBatch = String(
        body.defaultBatchYear ?? new Date().getFullYear()
      ).trim();

      let imported = 0;
      const errors: string[] = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i] as Record<string, unknown>;
        const rollNumber = String(row.rollNumber ?? "")
          .trim()
          .toUpperCase();
        if (!rollNumber) {
          errors.push(`Row ${i + 1}: missing rollNumber`);
          continue;
        }
        try {
          const existing = await prisma.student.findUnique({
            where: { rollNumber },
            select: { id: true },
          });
          await upsertStudentRecord(
            {
              ...row,
              programType: row.programType || defaultProgram,
              batchYear: row.batchYear || defaultBatch,
              approvalStatus: ApprovalStatus.APPROVED,
            },
            existing?.id
          );
          imported++;
        } catch (rowErr) {
          errors.push(
            `Row ${i + 1} (${rollNumber}): ${
              rowErr instanceof Error ? rowErr.message : "Failed"
            }`
          );
        }
      }

      return NextResponse.json({ ok: true, imported, errors });
    }

    const item = await upsertStudentRecord(body, undefined, {
      forcedSupervisorId:
        session.role === "FACULTY" ? session.facultyId : undefined,
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    console.error("Failed to create student:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to save student",
      },
      { status: 400 }
    );
  }
}
