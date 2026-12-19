import { NextRequest, NextResponse } from "next/server";
import { isPortalRequest } from "@/lib/admin-auth";
import {
  getStorageDriver,
  saveMediaBuffer,
  type StorageTarget,
} from "@/lib/media-storage";

export const dynamic = "force-dynamic";

const ALLOWED_FOLDERS = new Set([
  "people",
  "students",
  "facilities",
  "research",
  "alumni",
  "media",
  "rooms",
  "general",
  "posters",
]);

export async function POST(request: NextRequest) {
  if (!isPortalRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const targetRaw = formData.get("storageTarget");

    const folder =
      typeof folderRaw === "string" && ALLOWED_FOLDERS.has(folderRaw)
        ? folderRaw
        : "general";

    const storageTarget: StorageTarget | undefined =
      targetRaw === "local" || targetRaw === "cloudinary"
        ? targetRaw
        : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "Image must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploaded = await saveMediaBuffer(buffer, folder, {
      target: storageTarget,
      preferredName: file.name,
    });

    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      publicId: uploaded.publicId,
      storage: uploaded.storage,
      storageDriver: getStorageDriver(),
    });
  } catch (error) {
    console.error("Media upload failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Image upload failed",
      },
      { status: 500 }
    );
  }
}
