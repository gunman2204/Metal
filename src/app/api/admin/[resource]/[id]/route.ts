import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  CmsResource,
  deleteResource,
  updateResource,
  VALID_RESOURCES,
} from "@/lib/admin-crud";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { resource, id } = await params;
  if (!VALID_RESOURCES.has(resource)) {
    return NextResponse.json({ ok: false, error: "Unknown resource" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const item = await updateResource(resource as CmsResource, id, body);
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    console.error(`Failed to update ${resource}/${id}:`, error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to update record",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { resource, id } = await params;
  if (!VALID_RESOURCES.has(resource)) {
    return NextResponse.json({ ok: false, error: "Unknown resource" }, { status: 404 });
  }

  try {
    await deleteResource(resource as CmsResource, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`Failed to delete ${resource}/${id}:`, error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to delete record",
      },
      { status: 400 }
    );
  }
}
