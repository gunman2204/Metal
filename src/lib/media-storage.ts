import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  deleteCloudinaryImageByUrl,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from "@/lib/cloudinary";

export type StorageDriver = "local" | "cloudinary" | "hybrid";
export type StorageTarget = "local" | "cloudinary";

export const LOCAL_UPLOAD_URL_PREFIX = "/api/media/uploads/";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const ALLOWED_FOLDER_RE = /^[a-z0-9_-]{1,32}$/;

export function getStorageDriver(): StorageDriver {
  const raw = (process.env.STORAGE_DRIVER || "").trim().toLowerCase();
  if (raw === "local" || raw === "cloudinary" || raw === "hybrid") {
    if (raw !== "local" && !isCloudinaryConfigured()) {
      return "local";
    }
    return raw;
  }
  return isCloudinaryConfigured() ? "hybrid" : "local";
}

export function getLocalUploadRoot(): string {
  const configured = (process.env.LOCAL_UPLOAD_DIR || "").trim();
  return path.resolve(configured || path.join(process.cwd(), "storage", "uploads"));
}

/**
 * Detects image format from magic bytes rather than trusting client headers or extensions.
 */
export function detectImageType(
  buffer: Buffer
): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // GIF: GIF87a / GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return { mime: "image/gif", ext: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

export function getMimeForExtension(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "application/octet-stream";
}

function sanitizeFolder(folder: string): string {
  const clean = folder.trim().toLowerCase();
  if (!ALLOWED_FOLDER_RE.test(clean)) {
    return "general";
  }
  return clean;
}

export function extractLocalUploadRelativePath(url: string): string | null {
  if (!url) return null;
  let candidate = url.trim();
  if (candidate.startsWith("local:")) {
    candidate = candidate.slice("local:".length);
  } else if (candidate.startsWith(LOCAL_UPLOAD_URL_PREFIX)) {
    candidate = candidate.slice(LOCAL_UPLOAD_URL_PREFIX.length);
  } else {
    return null;
  }

  const normalized = path.posix.normalize(candidate).replace(/^\/+/, "");
  if (!normalized || normalized.startsWith("..") || normalized.includes("..")) {
    return null;
  }
  return normalized;
}

export function resolveSafeLocalPath(relativePath: string): string | null {
  const clean = extractLocalUploadRelativePath(`local:${relativePath}`);
  if (!clean) return null;
  const root = getLocalUploadRoot();
  const full = path.resolve(root, clean);
  if (!full.startsWith(root + path.sep) && full !== root) {
    return null;
  }
  return full;
}

export async function saveLocalImageBuffer(
  buffer: Buffer,
  folder: string,
  preferredName?: string
): Promise<{ url: string; publicId: string; storage: StorageTarget; bytes: number }> {
  const detected = detectImageType(buffer);
  if (!detected || !MIME_TO_EXT[detected.mime]) {
    throw new Error("Unsupported or corrupted image file. Use JPEG, PNG, WebP, or GIF.");
  }

  const safeFolder = sanitizeFolder(folder);
  const root = getLocalUploadRoot();
  const dir = path.join(root, safeFolder);
  await fs.mkdir(dir, { recursive: true });

  const slugPrefix = preferredName
    ? preferredName
        .toLowerCase()
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 32)
    : "";
  const token = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const fileName = `${slugPrefix ? `${slugPrefix}-` : ""}${token}.${detected.ext}`;
  const destPath = path.join(dir, fileName);

  await fs.writeFile(destPath, buffer);

  const rel = `${safeFolder}/${fileName}`;
  return {
    url: `${LOCAL_UPLOAD_URL_PREFIX}${rel}`,
    publicId: `local:${rel}`,
    storage: "local",
    bytes: buffer.length,
  };
}

export async function saveMediaBuffer(
  buffer: Buffer,
  folder: string,
  options?: { target?: StorageTarget; preferredName?: string }
): Promise<{ url: string; publicId: string; storage: StorageTarget }> {
  const detected = detectImageType(buffer);
  if (!detected) {
    throw new Error("Unsupported or invalid image format. Use JPEG, PNG, WebP, or GIF.");
  }

  const driver = getStorageDriver();
  let target: StorageTarget = "local";

  if (driver === "cloudinary") {
    target = "cloudinary";
  } else if (driver === "local") {
    target = "local";
  } else {
    target =
      options?.target === "cloudinary" && isCloudinaryConfigured()
        ? "cloudinary"
        : "local";
  }

  if (target === "cloudinary") {
    const cloud = await uploadImageBuffer(buffer, sanitizeFolder(folder));
    return {
      url: cloud.url,
      publicId: cloud.publicId,
      storage: "cloudinary",
    };
  }

  const local = await saveLocalImageBuffer(buffer, folder, options?.preferredName);
  return {
    url: local.url,
    publicId: local.publicId,
    storage: "local",
  };
}

export interface LocalMediaAsset {
  publicId: string;
  url: string;
  format: string;
  bytes: number;
  createdAt: string;
  storage: "local";
}

export async function listLocalMediaAssets(): Promise<LocalMediaAsset[]> {
  const root = getLocalUploadRoot();
  const assets: LocalMediaAsset[] = [];

  async function walk(dir: string) {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase().replace(".", "");
        if (!["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) continue;
        const stat = await fs.stat(fullPath);
        const rel = path.relative(root, fullPath).split(path.sep).join("/");
        assets.push({
          publicId: `local:${rel}`,
          url: `${LOCAL_UPLOAD_URL_PREFIX}${rel}`,
          format: ext,
          bytes: stat.size,
          createdAt: stat.mtime.toISOString(),
          storage: "local",
        });
      }
    }
  }

  await walk(root);
  assets.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return assets;
}

export async function deleteLocalImageByUrl(urlOrId: string): Promise<boolean> {
  const rel = extractLocalUploadRelativePath(urlOrId);
  if (!rel) return false;
  const full = resolveSafeLocalPath(rel);
  if (!full) return false;
  try {
    await fs.unlink(full);
    return true;
  } catch {
    return false;
  }
}

export async function deleteMediaByUrlOrId(urlOrId: string): Promise<boolean> {
  if (extractLocalUploadRelativePath(urlOrId)) {
    return deleteLocalImageByUrl(urlOrId);
  }
  return deleteCloudinaryImageByUrl(urlOrId);
}
