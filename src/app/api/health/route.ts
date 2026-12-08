import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.$queryRaw<
      Array<{ server_time: Date; database_name: string }>
    >`SELECT NOW() AS server_time, current_database() AS database_name`;

    const row = rows[0];
    return NextResponse.json({
      ok: true,
      database: row?.database_name ?? null,
      serverTime: row?.server_time ?? null,
    });
  } catch (error) {
    console.error("Database health check failed:", error);
    return NextResponse.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 }
    );
  }
}
