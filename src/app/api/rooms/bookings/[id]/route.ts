import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { resolveTunneledMethod, stripTunnelFields } from "@/lib/http-tunnel";
import { mutateBooking, ServiceError } from "@/lib/rooms-service";

export const dynamic = "force-dynamic";

async function handleBookingMutation(
  request: NextRequest,
  id: string,
  forcedVerb?: "PATCH" | "PUT" | "DELETE"
) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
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
    const result = await mutateBooking(id, method, body, session);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to update booking." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleBookingMutation(request, id);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleBookingMutation(request, id, "PATCH");
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleBookingMutation(request, id, "PUT");
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleBookingMutation(request, id, "DELETE");
}
