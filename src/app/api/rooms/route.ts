import { NextRequest, NextResponse } from "next/server";
import {
  getSessionFromRequest,
  NO_STORE_HEADERS,
  verifyActiveSession,
} from "@/lib/admin-auth";
import { stripTunnelFields } from "@/lib/http-tunnel";
import {
  createOrUpdateRoom,
  listBookings,
  listRooms,
  ServiceError,
} from "@/lib/rooms-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        error: "Faculty or administrator sign-in required to view rooms.",
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { searchParams } = request.nextUrl;
  const includeInactive =
    session.role === "ADMIN" && searchParams.get("includeInactive") === "true";
  const includeBookings = searchParams.get("includeBookings") !== "false";

  const rooms = await listRooms(includeInactive);
  const bookings = includeBookings
    ? await listBookings(
        {
          roomId: searchParams.get("roomId") ?? undefined,
          month: searchParams.get("month") ?? undefined,
          date: searchParams.get("date") ?? undefined,
          status: searchParams.get("status") ?? undefined,
          includeCancelled:
            session.role === "ADMIN" &&
            searchParams.get("includeCancelled") === "true",
        },
        session
      )
    : [];

  return NextResponse.json(
    {
      ok: true,
      rooms,
      bookings,
      viewer: {
        authenticated: true,
        role: session.role,
        name: session.name,
        email: session.email,
        facultyId: session.facultyId,
      },
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Administrator access required." },
      { status: session ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const body = stripTunnelFields(raw);
    const room = await createOrUpdateRoom(body);
    return NextResponse.json(
      { ok: true, item: room },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to create room." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
