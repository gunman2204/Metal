import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  CmsResource,
  createResource,
  listResource,
  VALID_RESOURCES,
} from "@/lib/admin-crud";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await params;
  if (!VALID_RESOURCES.has(resource)) {
    return NextResponse.json({ ok: false, error: "Unknown resource" }, { status: 404 });
  }

  try {
    const items = await listResource(resource as CmsResource);
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error(`Failed to list ${resource}:`, error);
    return NextResponse.json(
      { ok: false, error: "Database query failed" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await params;
  if (!VALID_RESOURCES.has(resource)) {
    return NextResponse.json({ ok: false, error: "Unknown resource" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const item = await createResource(resource as CmsResource, body);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    console.error(`Failed to create ${resource}:`, error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to create record",
      },
      { status: 400 }
    );
  }
}
