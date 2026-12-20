import { NextRequest, NextResponse } from "next/server";
import {
  getSessionFromRequest,
  NO_STORE_HEADERS,
  verifyActiveSession,
} from "@/lib/admin-auth";
import { stripTunnelFields } from "@/lib/http-tunnel";
import {
  createBooking,
  listBookings,
  ServiceError,
} from "@/lib/rooms-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        error: "Faculty or administrator sign-in required to view bookings.",
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { searchParams } = request.nextUrl;
  const mineOnly = searchParams.get("mine") === "true";
  // Only admins may inspect all users' cancelled/rejected booking history.
  const canIncludeCancelled =
    searchParams.get("includeCancelled") === "true" &&
    (session.role === "ADMIN" || mineOnly);

  const bookings = await listBookings(
    {
      roomId: searchParams.get("roomId") ?? undefined,
      month: searchParams.get("month") ?? undefined,
      date: searchParams.get("date") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      mineOnly,
      includeCancelled: canIncludeCancelled,
    },
    session
  );

  return NextResponse.json(
    { ok: true, items: bookings },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please sign in as Faculty (@iitkgp.ac.in) or Admin to book rooms.",
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const body = stripTunnelFields(raw);
    const created = await createBooking(body, session);
    return NextResponse.json(
      { ok: true, item: created },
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
      { ok: false, error: "Failed to create room booking." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
