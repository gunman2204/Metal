import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { resolveTunneledMethod, stripTunnelFields } from "@/lib/http-tunnel";
import { prisma } from "@/lib/prisma";
import {
  deleteStudentRecord,
  upsertStudentRecord,
} from "@/lib/student-service";

export const dynamic = "force-dynamic";

async function handleStudentMutation(
  request: NextRequest,
  id: string,
  preParsed?: Record<string, unknown>
) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.student.findUnique({
    where: { id },
    select: { id: true, supervisorId: true, coSupervisorId: true },
  });

  if (!existing) {
    return NextResponse.json({ ok: false, error: "Student not found" }, { status: 404 });
  }

  if (
    session.role === "FACULTY" &&
    existing.supervisorId !== session.facultyId &&
    existing.coSupervisorId !== session.facultyId
  ) {
    return NextResponse.json(
      { ok: false, error: "You can only manage students under your supervision." },
      { status: 403 }
    );
  }

  const rawBody =
    preParsed ?? ((await request.json().catch(() => ({}))) as Record<string, unknown>);
  const method = resolveTunneledMethod(request, rawBody);

  try {
    if (method === "DELETE") {
      await deleteStudentRecord(
        id,
        session.role === "FACULTY" ? session.facultyId : undefined
      );
      return NextResponse.json({ ok: true });
    }

    const body = stripTunnelFields(rawBody);
    const item = await upsertStudentRecord(body, id, {
      forcedSupervisorId:
        session.role === "FACULTY" ? session.facultyId : undefined,
    });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    console.error(`Failed student mutation (${id}):`, error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Operation failed",
      },
      { status: 400 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const rawBody = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  return handleStudentMutation(request, id, rawBody);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleStudentMutation(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleStudentMutation(request, id, { _method: "DELETE" });
}
