import { NextRequest, NextResponse } from "next/server";
import { PersonRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const form = await prisma.studentIntakeForm.findUnique({
    where: { token },
    include: {
      issuedByFaculty: {
        select: { id: true, name: true, designation: true, slug: true },
      },
    },
  });

  if (!form || !form.isActive) {
    return NextResponse.json(
      { ok: false, error: "This intake form is closed or does not exist." },
      { status: 404 }
    );
  }

  if (form.expiresAt && form.expiresAt < new Date()) {
    return NextResponse.json(
      { ok: false, error: "This intake form has expired." },
      { status: 410 }
    );
  }

  const facultyList = form.issuedByFacultyId
    ? []
    : await prisma.facultyMember.findMany({
        where: { role: PersonRole.FACULTY, isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, designation: true },
      });

  return NextResponse.json({
    ok: true,
    form: {
      token: form.token,
      title: form.title,
      description: form.description,
      issuedByRole: form.issuedByRole,
      issuedByFaculty: form.issuedByFaculty,
      allowedPrograms: form.allowedPrograms,
      defaultBatchYear: form.defaultBatchYear,
      requireKgpEmail: form.requireKgpEmail,
    },
    facultyList,
  });
}
