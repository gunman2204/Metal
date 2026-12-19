import type { SocialLinks } from "@/types";

export function sanitizeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return undefined;
}

export function normalizeLinkedInId(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const match = trimmed.match(/linkedin\.com\/in\/([^/?#]+)/i);
  if (match && match[1]) {
    return match[1].replace(/\/+$/, "");
  }

  // Strip leading @ or slashes if user pasted handle directly
  const handle = trimmed.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  return /^[a-zA-Z0-9-_%]{2,100}$/.test(handle) ? handle : undefined;
}

export function parseSocialLinks(
  raw: unknown,
  fallbackLinkedinId?: string | null
): SocialLinks {
  const obj =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  let linkedin = sanitizeExternalUrl(obj.linkedin);
  if (!linkedin && typeof obj.linkedin === "string" && obj.linkedin.trim()) {
    const id = normalizeLinkedInId(obj.linkedin);
    if (id) linkedin = `https://www.linkedin.com/in/${id}`;
  }
  if (!linkedin && fallbackLinkedinId) {
    const id = normalizeLinkedInId(fallbackLinkedinId);
    if (id) linkedin = `https://www.linkedin.com/in/${id}`;
  }

  const googleScholar = sanitizeExternalUrl(obj.googleScholar);
  const orcid = (() => {
    const rawOrcid = typeof obj.orcid === "string" ? obj.orcid.trim() : "";
    if (!rawOrcid) return undefined;
    if (/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(rawOrcid)) {
      return `https://orcid.org/${rawOrcid}`;
    }
    return sanitizeExternalUrl(rawOrcid);
  })();
  const researchGate = sanitizeExternalUrl(obj.researchGate);
  const github = (() => {
    const rawGh = typeof obj.github === "string" ? obj.github.trim() : "";
    if (!rawGh) return undefined;
    if (/^[a-zA-Z0-9-]+$/.test(rawGh)) {
      return `https://github.com/${rawGh}`;
    }
    return sanitizeExternalUrl(rawGh);
  })();
  const twitter = (() => {
    const rawTw = typeof obj.twitter === "string" ? obj.twitter.trim() : "";
    if (!rawTw) return undefined;
    if (/^@?[a-zA-Z0-9_]{1,30}$/.test(rawTw)) {
      return `https://x.com/${rawTw.replace(/^@/, "")}`;
    }
    return sanitizeExternalUrl(rawTw);
  })();
  const website = sanitizeExternalUrl(obj.website);

  const out: SocialLinks = {};
  if (linkedin) out.linkedin = linkedin;
  if (googleScholar) out.googleScholar = googleScholar;
  if (orcid) out.orcid = orcid;
  if (researchGate) out.researchGate = researchGate;
  if (github) out.github = github;
  if (twitter) out.twitter = twitter;
  if (website) out.website = website;
  return out;
}
