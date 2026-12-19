import { NextRequest, NextResponse } from "next/server";
import { AuthRole, PersonRole } from "@prisma/client";
import {
  hashPassword,
  isAdminRequest,
  isIitKgpEmail,
} from "@/lib/admin-auth";
import { resolveTunneledMethod } from "@/lib/http-tunnel";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const [accounts, facultyMembers] = await Promise.all([
    prisma.facultyAccount.findMany({
      orderBy: [{ role: "asc" }, { email: "asc" }],
      include: { facultyMember: { select: { id: true, name: true, email: true } } },
    }),
    prisma.facultyMember.findMany({
      where: { role: PersonRole.FACULTY },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, email: true },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    items: accounts.map((a) => ({
      id: a.id,
      email: a.email,
      role: a.role,
      facultyMemberId: a.facultyMemberId ?? undefined,
      facultyName: a.facultyMember?.name ?? undefined,
      hasPassword: Boolean(a.passwordHash),
      isActive: a.isActive,
      lastLoginAt: a.lastLoginAt?.toISOString(),
      createdAt: a.createdAt.toISOString(),
    })),
    facultyMembers,
  });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const method = resolveTunneledMethod(request, body);

    if (method === "DELETE" && typeof body.id === "string") {
      await prisma.facultyAccount.delete({ where: { id: body.id } });
      return NextResponse.json({ ok: true });
    }

    if (body.action === "sync_from_faculty") {
      const facultyRows = await prisma.facultyMember.findMany({
        where: { role: PersonRole.FACULTY },
        select: { id: true, email: true },
      });

      let synced = 0;
      for (const f of facultyRows) {
        const cleanEmail = f.email.trim().toLowerCase();
        if (!cleanEmail || !isIitKgpEmail(cleanEmail)) continue;
        const existing = await prisma.facultyAccount.findFirst({
          where: {
            OR: [{ facultyMemberId: f.id }, { email: cleanEmail }],
          },
        });
        if (existing) {
          await prisma.facultyAccount.update({
            where: { id: existing.id },
            data: { email: cleanEmail, facultyMemberId: f.id },
          });
        } else {
          await prisma.facultyAccount.create({
            data: {
              email: cleanEmail,
              role: AuthRole.FACULTY,
              facultyMemberId: f.id,
              isActive: true,
            },
          });
        }
        synced++;
      }
      return NextResponse.json({ ok: true, synced });
    }

    if (body.action === "toggle_active" && typeof body.id === "string") {
      const updated = await prisma.facultyAccount.update({
        where: { id: body.id },
        data: { isActive: Boolean(body.isActive) },
      });
      return NextResponse.json({ ok: true, item: updated });
    }

    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    if (!email || !isIitKgpEmail(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: "A valid @iitkgp.ac.in institutional email is required.",
        },
        { status: 400 }
      );
    }

    const passwordRaw =
      typeof body.password === "string" && body.password.trim()
        ? body.password.trim()
        : "";
    const passwordHash = passwordRaw ? hashPassword(passwordRaw) : undefined;
    const role =
      String(body.role ?? "").toUpperCase() === "ADMIN"
        ? AuthRole.ADMIN
        : AuthRole.FACULTY;
    const facultyMemberId =
      typeof body.facultyMemberId === "string" && body.facultyMemberId.trim()
        ? body.facultyMemberId.trim()
        : null;

    const item = await prisma.facultyAccount.upsert({
      where: { email },
      update: {
        role,
        facultyMemberId,
        isActive: body.isActive !== false,
        ...(passwordHash ? { passwordHash } : {}),
      },
      create: {
        email,
        role,
        facultyMemberId,
        isActive: body.isActive !== false,
        ...(passwordHash ? { passwordHash } : {}),
      },
    });

    return NextResponse.json({ ok: true, item });
  } catch (error) {
    console.error("Account management failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to save account",
      },
      { status: 400 }
    );
  }
}
