import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import type { AuthSession } from "@/types";

export const ADMIN_COOKIE_NAME = "mme_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "mme-dev-admin-secret"
  );
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "mme-admin-2026";
}

export function isIitKgpEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*iitkgp\.ac\.in$/.test(clean);
}

export function isFacultyInstitutionalEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  if (!isIitKgpEmail(clean)) return false;
  // Student subdomain kgpian.iitkgp.ac.in is excluded from self-service faculty login unless explicitly added as FacultyAccount
  return !clean.endsWith("@kgpian.iitkgp.ac.in");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export function createSessionToken(input: {
  role: "ADMIN" | "FACULTY";
  accountId: string;
  email?: string;
  facultyId?: string;
  name?: string;
}): string {
  const now = Date.now();
  const session: AuthSession = {
    role: input.role,
    accountId: input.accountId,
    ...(input.email ? { email: input.email } : {}),
    ...(input.facultyId ? { facultyId: input.facultyId } : {}),
    ...(input.name ? { name: input.name } : {}),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("hex");
  return `v2.${encoded}.${sig}`;
}

export function createAdminSessionToken(): string {
  return createSessionToken({
    role: "ADMIN",
    accountId: "root-admin",
    name: "Department Administrator",
  });
}

function verifyLegacyToken(token: string): AuthSession | null {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  if (!payload.startsWith("admin:")) return null;

  const expected = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  const ts = Number(payload.slice("admin:".length)) || Date.now();
  if (Date.now() - ts > SESSION_TTL_MS) return null;

  return {
    role: "ADMIN",
    accountId: "root-admin",
    name: "Department Administrator",
    iat: ts,
    exp: ts + SESSION_TTL_MS,
  };
}

export function parseSessionToken(
  token: string | undefined
): AuthSession | null {
  if (!token) return null;

  if (!token.startsWith("v2.")) {
    return verifyLegacyToken(token);
  }

  const rest = token.slice(3);
  const dot = rest.lastIndexOf(".");
  if (dot === -1) return null;

  const encoded = rest.slice(0, dot);
  const sig = rest.slice(dot + 1);

  const expected = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AuthSession;
    if (
      !parsed ||
      (parsed.role !== "ADMIN" && parsed.role !== "FACULTY") ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(
  request: NextRequest
): AuthSession | null {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return parseSessionToken(token);
}

export function isAdminRequest(request: NextRequest): boolean {
  const session = getSessionFromRequest(request);
  return session?.role === "ADMIN";
}

export function isPortalRequest(request: NextRequest): boolean {
  return getSessionFromRequest(request) !== null;
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return parseSessionToken(token);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getCurrentSession();
  return session?.role === "ADMIN";
}

export function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isFacultyOrAdminSession(
  session: AuthSession | null
): session is AuthSession {
  return (
    session !== null &&
    (session.role === "ADMIN" || session.role === "FACULTY")
  );
}

/**
 * Verifies a signed cookie session against the live database for faculty accounts,
 * so disabled/revoked accounts lose access immediately before cookie expiry.
 */
export async function verifyActiveSession(
  session: AuthSession | null
): Promise<AuthSession | null> {
  if (!isFacultyOrAdminSession(session)) return null;
  if (session.role === "ADMIN" && session.accountId === "root-admin") {
    return session;
  }
  const { prisma } = await import("@/lib/prisma");
  const account = await prisma.facultyAccount.findUnique({
    where: { id: session.accountId },
    select: { isActive: true, role: true, facultyMemberId: true, email: true },
  });
  if (!account || !account.isActive) return null;
  return {
    ...session,
    role: account.role,
    email: account.email,
    facultyId: account.facultyMemberId ?? session.facultyId,
  };
}

export const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
} as const;
