import { NextRequest, NextResponse } from "next/server";
import {
  getSessionFromRequest,
  NO_STORE_HEADERS,
  verifyActiveSession,
} from "@/lib/admin-auth";
import { resolveTunneledMethod, stripTunnelFields } from "@/lib/http-tunnel";
import {
  createOrUpdateRoom,
  deleteRoom,
  ServiceError,
} from "@/lib/rooms-service";

export const dynamic = "force-dynamic";

async function handleRoomMutation(
  request: NextRequest,
  id: string,
  forcedVerb?: "PUT" | "PATCH" | "DELETE"
) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Administrator access required." },
      { status: session ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    let raw: Record<string, unknown> = {};
    try {
      raw = (await request.json()) as Record<string, unknown>;
    } catch {
      raw = {};
    }

    const method = forcedVerb ?? resolveTunneledMethod(request, raw);
    const body = stripTunnelFields(raw);

    if (method === "DELETE") {
      await deleteRoom(id);
      return NextResponse.json(
        { ok: true, deleted: true },
        { headers: NO_STORE_HEADERS }
      );
    }

    const updated = await createOrUpdateRoom(body, id);
    return NextResponse.json(
      { ok: true, item: updated },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to update room." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleRoomMutation(request, id);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleRoomMutation(request, id, "PATCH");
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleRoomMutation(request, id, "PUT");
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleRoomMutation(request, id, "DELETE");
}
