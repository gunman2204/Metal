import type { NextRequest } from "next/server";

export type HttpVerb = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const VALID_VERBS = new Set<string>(["GET", "POST", "PUT", "PATCH", "DELETE"]);

/**
 * Resolves the intended HTTP verb when clients tunnel PUT/PATCH/DELETE requests
 * over HTTP POST (required by institutional proxies/firewalls that block non-POST verbs).
 */
export function resolveTunneledMethod(
  request: NextRequest,
  body?: Record<string, unknown> | null
): HttpVerb {
  const bodyMethod =
    body && typeof body._method === "string"
      ? body._method.trim().toUpperCase()
      : "";
  if (VALID_VERBS.has(bodyMethod)) {
    return bodyMethod as HttpVerb;
  }

  const headerMethod =
    request.headers.get("x-http-method-override")?.trim().toUpperCase() ?? "";
  if (VALID_VERBS.has(headerMethod)) {
    return headerMethod as HttpVerb;
  }

  const queryMethod =
    request.nextUrl.searchParams.get("_method")?.trim().toUpperCase() ?? "";
  if (VALID_VERBS.has(queryMethod)) {
    return queryMethod as HttpVerb;
  }

  const nativeMethod = request.method.toUpperCase();
  return VALID_VERBS.has(nativeMethod) ? (nativeMethod as HttpVerb) : "POST";
}

export function stripTunnelFields(
  body: Record<string, unknown>
): Record<string, unknown> {
  const copy = { ...body };
  delete copy._method;
  return copy;
}
