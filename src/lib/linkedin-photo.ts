import { detectImageType, saveMediaBuffer, type StorageTarget } from "@/lib/media-storage";
import { normalizeLinkedInId } from "@/lib/social-links";

export interface LinkedInPhotoResult {
  ok: boolean;
  linkedinId?: string;
  profileUrl?: string;
  url?: string;
  storage?: StorageTarget;
  reason?: "invalid_id" | "linkedin_blocked" | "no_photo" | "invalid_image";
  message?: string;
}

const GENERIC_LINKEDIN_LOGO_MARKERS = [
  "static.licdn.com/sc/h/",
  "li_logo",
  "linkedin_logo",
  "default-avatar",
  "ghost-person",
];

function extractMetaImageUrl(html: string): string | null {
  const ogMatch =
    html.match(
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
    ) ||
    html.match(
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
    ) ||
    html.match(
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
    );

  if (!ogMatch || !ogMatch[1]) return null;
  const decoded = ogMatch[1].replace(/&amp;/g, "&").trim();
  if (
    !decoded.startsWith("http") ||
    GENERIC_LINKEDIN_LOGO_MARKERS.some((marker) =>
      decoded.toLowerCase().includes(marker)
    )
  ) {
    return null;
  }
  return decoded;
}

/**
 * Best-effort fetches a LinkedIn profile's public og:image and caches it into local/cloud storage
 * so profile images never break if LinkedIn CDN URLs expire.
 */
export async function fetchAndStoreLinkedInPhoto(
  linkedinInput: string,
  options?: {
    folder?: "people" | "students";
    storageTarget?: StorageTarget;
  }
): Promise<LinkedInPhotoResult> {
  const linkedinId = normalizeLinkedInId(linkedinInput);
  if (!linkedinId) {
    return {
      ok: false,
      reason: "invalid_id",
      message: "Enter a valid LinkedIn username or linkedin.com/in/<id> URL.",
    };
  }

  const profileUrl = `https://www.linkedin.com/in/${encodeURIComponent(linkedinId)}/`;

  try {
    const pageRes = await fetch(profileUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
        "Accept-Language": "en-US,en;q=0.9",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (pageRes.status === 999 || pageRes.status === 403 || pageRes.status === 401) {
      return {
        ok: false,
        linkedinId,
        profileUrl,
        reason: "linkedin_blocked",
        message:
          "LinkedIn blocked automated profile lookup (auth-wall). Your LinkedIn handle is saved — please upload a photo locally.",
      };
    }

    if (!pageRes.ok) {
      return {
        ok: false,
        linkedinId,
        profileUrl,
        reason: "linkedin_blocked",
        message: `LinkedIn returned status ${pageRes.status}. Upload a local photo instead.`,
      };
    }

    const html = await pageRes.text();
    const imgUrl = extractMetaImageUrl(html);
    if (!imgUrl) {
      return {
        ok: false,
        linkedinId,
        profileUrl,
        reason: "no_photo",
        message:
          "No public LinkedIn portrait was exposed on that profile. Your LinkedIn handle is saved — upload a local photo below.",
      };
    }

    const imgRes = await fetch(imgUrl, {
      method: "GET",
      signal: AbortSignal.timeout(8000),
    });
    if (!imgRes.ok) {
      return {
        ok: false,
        linkedinId,
        profileUrl,
        reason: "invalid_image",
        message: "Could not download the LinkedIn image asset.",
      };
    }

    const buffer = Buffer.from(await imgRes.arrayBuffer());
    if (!detectImageType(buffer) || buffer.length > 5 * 1024 * 1024) {
      return {
        ok: false,
        linkedinId,
        profileUrl,
        reason: "invalid_image",
        message: "LinkedIn image failed format validation. Upload a photo locally.",
      };
    }

    const saved = await saveMediaBuffer(
      buffer,
      options?.folder ?? "students",
      {
        target: options?.storageTarget,
        preferredName: `li-${linkedinId}`,
      }
    );

    return {
      ok: true,
      linkedinId,
      profileUrl,
      url: saved.url,
      storage: saved.storage,
    };
  } catch {
    return {
      ok: false,
      linkedinId,
      profileUrl,
      reason: "linkedin_blocked",
      message:
        "Timed out or blocked fetching LinkedIn profile photo. Your LinkedIn handle is saved — please upload a local photo.",
    };
  }
}
