import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { fetchAndStoreLinkedInPhoto } from "@/lib/linkedin-photo";
import type { StorageTarget } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      linkedinId?: string;
      folder?: "people" | "students";
      storageTarget?: StorageTarget;
      formToken?: string;
    };

    const session = getSessionFromRequest(request);
    let authorized = session !== null;

    if (!authorized && typeof body.formToken === "string" && body.formToken.trim()) {
      const form = await prisma.studentIntakeForm.findUnique({
        where: { token: body.formToken.trim() },
        select: { isActive: true, expiresAt: true },
      });
      if (form && form.isActive && (!form.expiresAt || form.expiresAt > new Date())) {
        authorized = true;
      }
    }

    if (!authorized) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const linkedinInput = typeof body.linkedinId === "string" ? body.linkedinId : "";
    const result = await fetchAndStoreLinkedInPhoto(linkedinInput, {
      folder: body.folder === "people" && session ? "people" : "students",
      storageTarget:
        body.storageTarget === "cloudinary" || body.storageTarget === "local"
          ? body.storageTarget
          : undefined,
    });

    if (!result.ok) {
      return NextResponse.json(result, {
        status: result.reason === "invalid_id" ? 400 : 200,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("LinkedIn fetch error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to process LinkedIn lookup." },
      { status: 500 }
    );
  }
}
