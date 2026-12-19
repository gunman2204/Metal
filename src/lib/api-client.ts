"use client";

export type TunneledMethod = "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * Sends all state-changing API calls as HTTP POST, tunneling the intended verb
 * via both `_method` in the payload and `X-HTTP-Method-Override` header so
 * institutional proxies that block PUT/PATCH/DELETE work reliably.
 */
export async function apiMutate(
  url: string,
  method: TunneledMethod,
  body?: Record<string, unknown>
): Promise<Response> {
  const payload =
    method === "POST"
      ? body ?? {}
      : { ...(body ?? {}), _method: method };

  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(method !== "POST" ? { "X-HTTP-Method-Override": method } : {}),
    },
    body: JSON.stringify(payload),
  });
}
