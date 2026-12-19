import { NextRequest, NextResponse } from "next/server";
import { ApprovalStatus } from "@prisma/client";
import { isIitKgpEmail } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { toStudentProgram, upsertStudentRecord } from "@/lib/student-service";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const form = await prisma.studentIntakeForm.findUnique({
    where: { token },
  });

  if (!form || !form.isActive) {
    return NextResponse.json(
      { ok: false, error: "This form is no longer active." },
      { status: 404 }
    );
  }

  if (form.expiresAt && form.expiresAt < new Date()) {
    return NextResponse.json(
      { ok: false, error: "This form has expired." },
      { status: 410 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const rollNumber = String(body.rollNumber ?? "")
      .trim()
      .toUpperCase();

    if (!rollNumber || !email) {
      return NextResponse.json(
        { ok: false, error: "Roll Number and Email are required." },
        { status: 400 }
      );
    }

    if (form.requireKgpEmail && !isIitKgpEmail(email)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Please enter your official IIT Kharagpur email (@kgpian.iitkgp.ac.in or @iitkgp.ac.in).",
        },
        { status: 400 }
      );
    }

    const programType = toStudentProgram(
      body.programType || form.allowedPrograms[0] || "PHD_SCHOLAR"
    );
    if (
      form.allowedPrograms.length > 0 &&
      !form.allowedPrograms.includes(programType)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Selected program type is not permitted on this form.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.student.findFirst({
      where: { OR: [{ rollNumber }, { email }] },
      select: { id: true, supervisorId: true, isPublished: true },
    });

    const approvalStatus = form.autoApprove
      ? ApprovalStatus.APPROVED
      : ApprovalStatus.PENDING_REVIEW;

    const saved = await upsertStudentRecord(
      {
        ...body,
        rollNumber,
        email,
        programType,
        batchYear: body.batchYear || form.defaultBatchYear || String(new Date().getFullYear()),
        isPublished:
          form.autoApprove && programType === "PHD_SCHOLAR"
            ? body.isPublished !== false
            : existing?.isPublished ?? false,
      },
      existing?.id,
      {
        forcedSupervisorId: form.issuedByFacultyId ?? undefined,
        forcedApprovalStatus: approvalStatus,
        submittedFormId: form.id,
      }
    );

    await prisma.studentIntakeForm.update({
      where: { id: form.id },
      data: { submissionCount: { increment: 1 } },
    });

    return NextResponse.json({
      ok: true,
      studentId: saved.id,
      approvalStatus: saved.approvalStatus,
      message: form.autoApprove
        ? "Your details have been saved successfully."
        : "Your details were submitted and are pending review by your advisor / department admin.",
    });
  } catch (error) {
    console.error("Student form submit failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to submit details",
      },
      { status: 400 }
    );
  }
}
