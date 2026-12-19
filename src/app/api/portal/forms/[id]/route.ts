import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { resolveTunneledMethod } from "@/lib/http-tunnel";
import { prisma } from "@/lib/prisma";
import { toStudentProgram } from "@/lib/student-service";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.studentIntakeForm.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Form not found" }, { status: 404 });
  }

  if (
    session.role === "FACULTY" &&
    existing.issuedByFacultyId !== session.facultyId
  ) {
    return NextResponse.json(
      { ok: false, error: "You can only manage forms issued by you." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  const method = resolveTunneledMethod(request, body);

  if (method === "DELETE") {
    await prisma.studentIntakeForm.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  const allowedPrograms = Array.isArray(body.allowedPrograms)
    ? Array.from(new Set(body.allowedPrograms.map((p) => toStudentProgram(p))))
    : undefined;

  const updated = await prisma.studentIntakeForm.update({
    where: { id },
    data: {
      ...(typeof body.title === "string" && body.title.trim()
        ? { title: body.title.trim() }
        : {}),
      ...(body.description !== undefined
        ? {
            description: body.description
              ? String(body.description).trim()
              : null,
          }
        : {}),
      ...(allowedPrograms ? { allowedPrograms } : {}),
      ...(typeof body.isActive === "boolean"
        ? { isActive: body.isActive }
        : {}),
      ...(typeof body.autoApprove === "boolean"
        ? { autoApprove: body.autoApprove }
        : {}),
      ...(typeof body.requireKgpEmail === "boolean"
        ? { requireKgpEmail: body.requireKgpEmail }
        : {}),
    },
  });

  return NextResponse.json({ ok: true, item: updated });
}
