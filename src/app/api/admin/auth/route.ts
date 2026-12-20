import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  NO_STORE_HEADERS,
  createAdminSessionToken,
  createSessionToken,
  getExpectedAdminPassword,
  getSessionFromRequest,
  hashOtpCode,
  isFacultyInstitutionalEmail,
  isIitKgpEmail,
  safeEqualStrings,
  verifyActiveSession,
  verifyPassword,
} from "@/lib/admin-auth";
import { resolveTunneledMethod } from "@/lib/http-tunnel";
import { isSmtpConfigured, sendFacultyOtpEmail } from "@/lib/smtp";

export const dynamic = "force-dynamic";

// Lightweight in-memory rate limiter for auth endpoints
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_FAILURES = 8;
const OTP_SEND_WINDOW_MS = 10 * 60 * 1000;
const OTP_SEND_MAX_REQUESTS = 5;

const attemptBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientKey(request: NextRequest, scope: string, extra?: string) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  return `${scope}:${ip}${extra ? `:${extra}` : ""}`;
}

function isRateLimited(key: string, max: number): boolean {
  const now = Date.now();
  const entry = attemptBuckets.get(key);
  if (!entry) return false;
  if (now > entry.resetAt) {
    attemptBuckets.delete(key);
    return false;
  }
  return entry.count >= max;
}

function recordAttempt(key: string, windowMs: number) {
  const now = Date.now();
  const entry = attemptBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    attemptBuckets.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

function clearAttempts(key: string) {
  attemptBuckets.delete(key);
}

function clearAuthCookieResponse() {
  const response = NextResponse.json({
    ok: true,
    authenticated: false,
    session: null,
  });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}

function setSessionCookie(
  request: NextRequest,
  response: NextResponse,
  token: string
) {
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

async function resolveFacultyIdentity(emailRaw: string) {
  const email = emailRaw.trim().toLowerCase();
  if (!isIitKgpEmail(email)) {
    return null;
  }

  // Check explicit FacultyAccount first
  let account = await prisma.facultyAccount.findUnique({
    where: { email },
    include: { facultyMember: true },
  });

  if (account) {
    if (!account.isActive) return { disabled: true as const };
    return {
      disabled: false as const,
      account,
      faculty: account.facultyMember,
    };
  }

  // Auto-link if matching published/unpublished FacultyMember exists with non-student IIT KGP email
  if (!isFacultyInstitutionalEmail(email)) {
    return null;
  }

  const faculty = await prisma.facultyMember.findFirst({
    where: {
      email: { equals: email, mode: "insensitive" },
      role: "FACULTY",
    },
  });

  if (!faculty) {
    return null;
  }

  account = await prisma.facultyAccount.create({
    data: {
      email,
      role: "FACULTY",
      facultyMemberId: faculty.id,
      isActive: true,
    },
    include: { facultyMember: true },
  });

  return {
    disabled: false as const,
    account,
    faculty,
  };
}

export async function GET(request: NextRequest) {
  const session = await verifyActiveSession(getSessionFromRequest(request));
  return NextResponse.json(
    {
      authenticated: session !== null,
      role: session?.role ?? null,
      session,
      smtpConfigured: isSmtpConfigured(),
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      _method?: string;
      password?: string;
      email?: string;
      code?: string;
    };

    const tunneled = resolveTunneledMethod(request, body);
    if (tunneled === "DELETE" || body.action === "logout") {
      return clearAuthCookieResponse();
    }

    const action = body.action || "admin_login";

    // 1. Faculty: Send 6-digit OTP to @iitkgp.ac.in / @metal.iitkgp.ac.in
    if (action === "faculty_request_otp") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!email || !isIitKgpEmail(email)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Please enter a valid @iitkgp.ac.in faculty email address.",
          },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const otpSendKey = getClientKey(request, "otp-send", email);
      if (isRateLimited(otpSendKey, OTP_SEND_MAX_REQUESTS)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Too many verification code requests. Please wait a few minutes.",
          },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }
      recordAttempt(otpSendKey, OTP_SEND_WINDOW_MS);

      const resolved = await resolveFacultyIdentity(email);
      if (!resolved) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "No active faculty profile or account matches this IIT KGP email. Ask the Department Admin to add or activate your faculty email.",
          },
          { status: 404 }
        );
      }
      if (resolved.disabled) {
        return NextResponse.json(
          { ok: false, error: "This faculty account has been disabled." },
          { status: 403 }
        );
      }

      const code = String(crypto.randomInt(100000, 999999));
      const codeHash = hashOtpCode(email, code);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.authOtpToken.create({
        data: {
          email,
          codeHash,
          expiresAt,
        },
      });

      const mailRes = await sendFacultyOtpEmail(
        email,
        code,
        resolved.faculty?.name
      );

      return NextResponse.json({
        ok: true,
        message: mailRes.devCode
          ? `SMTP not configured in dev — use verification code: ${mailRes.devCode}`
          : `A 6-digit login code has been sent to ${email}.`,
      });
    }

    // 2. Faculty: Verify OTP
    if (action === "faculty_verify_otp") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const code = typeof body.code === "string" ? body.code.trim() : "";

      if (!email || !code) {
        return NextResponse.json(
          { ok: false, error: "Email and verification code are required." },
          { status: 400 }
        );
      }

      const latestToken = await prisma.authOtpToken.findFirst({
        where: {
          email,
          consumedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!latestToken) {
        return NextResponse.json(
          { ok: false, error: "OTP expired or not found. Request a new code." },
          { status: 401 }
        );
      }

      if (latestToken.attempts >= 5) {
        return NextResponse.json(
          {
            ok: false,
            error: "Too many failed attempts. Request a fresh verification code.",
          },
          { status: 429 }
        );
      }

      const expectedHash = hashOtpCode(email, code);
      if (!safeEqualStrings(latestToken.codeHash, expectedHash)) {
        await prisma.authOtpToken.update({
          where: { id: latestToken.id },
          data: { attempts: { increment: 1 } },
        });
        return NextResponse.json(
          { ok: false, error: "Invalid verification code." },
          { status: 401, headers: NO_STORE_HEADERS }
        );
      }

      const resolved = await resolveFacultyIdentity(email);
      if (!resolved || resolved.disabled) {
        return NextResponse.json(
          { ok: false, error: "Faculty account unavailable." },
          { status: 403 }
        );
      }

      await Promise.all([
        prisma.authOtpToken.update({
          where: { id: latestToken.id },
          data: { consumedAt: new Date() },
        }),
        prisma.facultyAccount.update({
          where: { id: resolved.account.id },
          data: { lastLoginAt: new Date() },
        }),
      ]);

      const sessionPayload = {
        role: resolved.account.role,
        accountId: resolved.account.id,
        email: resolved.account.email,
        facultyId: resolved.account.facultyMemberId ?? undefined,
        name: resolved.faculty?.name ?? resolved.account.email,
      };
      const token = createSessionToken(sessionPayload);
      const response = NextResponse.json({
        ok: true,
        authenticated: true,
        role: resolved.account.role,
        session: sessionPayload,
      });
      setSessionCookie(request, response, token);
      return response;
    }

    // 3. Faculty: Password fallback login (useful if admin issued password / dev)
    if (action === "faculty_password_login") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";

      if (!email || !password) {
        return NextResponse.json(
          { ok: false, error: "Email and password are required." },
          { status: 400 }
        );
      }

      const facultyPwKey = getClientKey(request, "faculty-pw", email);
      if (isRateLimited(facultyPwKey, RATE_LIMIT_MAX_FAILURES)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Too many failed login attempts. Please try again in 15 minutes.",
          },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }

      const account = await prisma.facultyAccount.findUnique({
        where: { email },
        include: { facultyMember: true },
      });

      if (
        !account ||
        !account.isActive ||
        !account.passwordHash ||
        !verifyPassword(password, account.passwordHash)
      ) {
        recordAttempt(facultyPwKey, RATE_LIMIT_WINDOW_MS);
        return NextResponse.json(
          { ok: false, error: "Invalid faculty credentials or password not set." },
          { status: 401, headers: NO_STORE_HEADERS }
        );
      }

      clearAttempts(facultyPwKey);

      await prisma.facultyAccount.update({
        where: { id: account.id },
        data: { lastLoginAt: new Date() },
      });

      const sessionPayload = {
        role: account.role,
        accountId: account.id,
        email: account.email,
        facultyId: account.facultyMemberId ?? undefined,
        name: account.facultyMember?.name ?? account.email,
      };
      const token = createSessionToken(sessionPayload);
      const response = NextResponse.json({
        ok: true,
        authenticated: true,
        role: account.role,
        session: sessionPayload,
      });
      setSessionCookie(request, response, token);
      return response;
    }

    // 4. Department Admin Login
    const adminKey = getClientKey(request, "admin-login");
    if (isRateLimited(adminKey, RATE_LIMIT_MAX_FAILURES)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many failed admin login attempts. Please wait 15 minutes.",
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const password = typeof body.password === "string" ? body.password : "";
    if (!safeEqualStrings(password, getExpectedAdminPassword())) {
      recordAttempt(adminKey, RATE_LIMIT_WINDOW_MS);
      return NextResponse.json(
        { ok: false, error: "Invalid admin password" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    clearAttempts(adminKey);

    const token = createAdminSessionToken();
    const sessionPayload = {
      role: "ADMIN" as const,
      accountId: "root-admin",
      name: "Department Administrator",
    };
    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      role: "ADMIN",
      session: sessionPayload,
    });
    setSessionCookie(request, response, token);
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Authentication failed",
      },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  return clearAuthCookieResponse();
}
