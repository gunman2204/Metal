import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const category =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim()
        : "General";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        {
          ok: false,
          error: "Name, email, subject, and message are required.",
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const created = await prisma.contactInquiry.create({
      data: { name, email, category, subject, message },
      select: {
        id: true,
        name: true,
        category: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, inquiry: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create contact inquiry:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to submit inquiry" },
      { status: 500 }
    );
  }
}
