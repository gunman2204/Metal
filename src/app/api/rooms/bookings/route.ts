import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/admin-auth";
import { stripTunnelFields } from "@/lib/http-tunnel";
import {
  createBooking,
  listBookings,
  ServiceError,
} from "@/lib/rooms-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const { searchParams } = request.nextUrl;

  const bookings = await listBookings(
    {
      roomId: searchParams.get("roomId") ?? undefined,
      month: searchParams.get("month") ?? undefined,
      date: searchParams.get("date") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      mineOnly: searchParams.get("mine") === "true",
      includeCancelled:
        searchParams.get("includeCancelled") === "true" && session !== null,
    },
    session
  );

  return NextResponse.json({ ok: true, items: bookings });
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please sign in as Faculty (@iitkgp.ac.in) or Admin to book rooms.",
      },
      { status: 401 }
    );
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const body = stripTunnelFields(raw);
    const created = await createBooking(body, session);
    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to create room booking." },
      { status: 500 }
    );
  }
}
