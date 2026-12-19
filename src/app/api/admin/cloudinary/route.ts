import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isAdminRequest, isPortalRequest } from "@/lib/admin-auth";
import {
  extractCloudinaryPublicId,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { resolveTunneledMethod } from "@/lib/http-tunnel";
import {
  deleteLocalImageByUrl,
  extractLocalUploadRelativePath,
  getStorageDriver,
  listLocalMediaAssets,
} from "@/lib/media-storage";

export const dynamic = "force-dynamic";

function initCloudinary() {
  if (process.env.CLOUDINARY_URL) {
    const parsed = new URL(process.env.CLOUDINARY_URL);
    cloudinary.config({
      cloud_name: parsed.hostname,
      api_key: decodeURIComponent(parsed.username),
      api_secret: decodeURIComponent(parsed.password),
      secure: true,
    });
    return;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function GET(request: NextRequest) {
  if (!isPortalRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const storageDriver = getStorageDriver();
  const cloudinaryConfigured = isCloudinaryConfigured();

  try {
    const localAssets = await listLocalMediaAssets();
    let cloudAssets: Array<{
      publicId: string;
      url: string;
      format: string;
      bytes: number;
      width?: number;
      height?: number;
      createdAt: string;
      storage: "cloudinary";
    }> = [];

    if (cloudinaryConfigured) {
      try {
        initCloudinary();
        const res = await cloudinary.api.resources({
          type: "upload",
          prefix: "mme-cms/",
          max_results: 50,
        });

        cloudAssets = (res.resources ?? []).map(
          (r: {
            public_id: string;
            secure_url: string;
            format: string;
            bytes: number;
            width?: number;
            height?: number;
            created_at: string;
          }) => ({
            publicId: r.public_id,
            url: r.secure_url,
            format: r.format,
            bytes: r.bytes,
            width: r.width,
            height: r.height,
            createdAt: r.created_at,
            storage: "cloudinary" as const,
          })
        );
      } catch (cloudError) {
        console.warn("Unable to reach Cloudinary API (returning local assets):", cloudError);
      }
    }

    const assets = [...localAssets, ...cloudAssets].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

    return NextResponse.json({
      ok: true,
      configured: cloudinaryConfigured || localAssets.length >= 0,
      cloudinaryConfigured,
      storageDriver,
      assets,
    });
  } catch (error) {
    console.error("Failed to list media assets:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load media library" },
      { status: 500 }
    );
  }
}

async function handleDeleteMedia(body: { publicId?: string; url?: string }) {
  const candidate =
    typeof body.publicId === "string" && body.publicId.trim()
      ? body.publicId.trim()
      : typeof body.url === "string"
        ? body.url.trim()
        : "";

  if (!candidate) {
    return NextResponse.json(
      { ok: false, error: "publicId or url is required" },
      { status: 400 }
    );
  }

  if (extractLocalUploadRelativePath(candidate)) {
    const deleted = await deleteLocalImageByUrl(candidate);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Local asset not found or could not be removed" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, storage: "local" });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Cloudinary not configured" },
      { status: 503 }
    );
  }

  const publicId =
    typeof body.publicId === "string" && body.publicId.trim()
      ? body.publicId.trim()
      : typeof body.url === "string"
        ? extractCloudinaryPublicId(body.url) ?? ""
        : "";

  if (!publicId) {
    return NextResponse.json(
      { ok: false, error: "Valid publicId or Cloudinary url is required" },
      { status: 400 }
    );
  }

  initCloudinary();
  await cloudinary.uploader.destroy(publicId);
  return NextResponse.json({ ok: true, storage: "cloudinary" });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      _method?: string;
      action?: string;
      publicId?: string;
      url?: string;
    };
    const method = resolveTunneledMethod(request, body);
    if (method === "DELETE" || body.action === "delete") {
      return await handleDeleteMedia(body);
    }
    return NextResponse.json(
      { ok: false, error: "Unsupported action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Failed media POST action:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to process media request" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { publicId?: string; url?: string };
    return await handleDeleteMedia(body);
  } catch (error) {
    console.error("Failed to delete media asset:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to delete asset" },
      { status: 500 }
    );
  }
}
