import { NextRequest, NextResponse } from "next/server";
import { saveMediaBuffer } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const form = await prisma.studentIntakeForm.findUnique({
    where: { token },
    select: { id: true, isActive: true, expiresAt: true },
  });

  if (!form || !form.isActive || (form.expiresAt && form.expiresAt < new Date())) {
    return NextResponse.json(
      { ok: false, error: "Form link is inactive or expired." },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = formData.get("kind") === "poster" ? "posters" : "students";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await saveMediaBuffer(buffer, kind, {
      preferredName: file.name,
    });

    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      storage: uploaded.storage,
    });
  } catch (error) {
    console.error("Form upload error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Upload failed",
      },
      { status: 500 }
    );
  }
}
