import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  CmsResource,
  deleteResource,
  updateResource,
  VALID_RESOURCES,
} from "@/lib/admin-crud";
import { resolveTunneledMethod, stripTunnelFields } from "@/lib/http-tunnel";

export const dynamic = "force-dynamic";

async function handleUpdate(
  request: NextRequest,
  resource: string,
  id: string,
  preParsedBody?: Record<string, unknown>
) {
  try {
    const rawBody =
      preParsedBody ?? ((await request.json()) as Record<string, unknown>);
    const body = stripTunnelFields(rawBody);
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

async function handleDelete(resource: string, id: string) {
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

/**
 * Supports POST-tunneled PATCH, PUT, and DELETE for environments where
 * institutional proxies block non-GET/POST HTTP methods.
 */
export async function POST(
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

  const rawBody = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  const method = resolveTunneledMethod(request, rawBody);

  if (method === "DELETE") {
    return handleDelete(resource, id);
  }
  return handleUpdate(request, resource, id, rawBody);
}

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

  return handleUpdate(request, resource, id);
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

  return handleDelete(resource, id);
}
