import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  extractCloudinaryPublicId,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";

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
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json({ ok: true, configured: false, assets: [] });
  }

  try {
    initCloudinary();
    const res = await cloudinary.api.resources({
      type: "upload",
      prefix: "mme-cms/",
      max_results: 50,
    });

    const assets = (res.resources ?? []).map(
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
      })
    );

    return NextResponse.json({ ok: true, configured: true, assets });
  } catch (error) {
    console.error("Failed to list Cloudinary assets:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load Cloudinary media library" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Cloudinary not configured" },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { publicId?: string; url?: string };
    const publicId =
      typeof body.publicId === "string" && body.publicId.trim()
        ? body.publicId.trim()
        : typeof body.url === "string"
          ? extractCloudinaryPublicId(body.url) ?? ""
          : "";
    if (!publicId) {
      return NextResponse.json(
        { ok: false, error: "publicId or Cloudinary url is required" },
        { status: 400 }
      );
    }

    initCloudinary();
    await cloudinary.uploader.destroy(publicId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete Cloudinary asset:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to delete asset" },
      { status: 500 }
    );
  }
}
