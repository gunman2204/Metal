import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET)
  );
}

function configureCloudinary() {
  if (process.env.CLOUDINARY_URL) {
    const parsed = new URL(process.env.CLOUDINARY_URL);
    cloudinary.config({
      cloud_name: parsed.hostname,
      api_key: decodeURIComponent(parsed.username),
      api_secret: decodeURIComponent(parsed.password),
      secure: true,
    });
    return;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadImageBuffer(
  buffer: Buffer,
  folder: string
): Promise<{ url: string; publicId: string }> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_URL in .env."
    );
  }

  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `mme-cms/${folder}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export function extractCloudinaryPublicId(url: string): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const parsed = new URL(url);
    const marker = "/upload/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;

    let rest = parsed.pathname.slice(idx + marker.length);
    // Strip optional version segment like v1733660000/
    rest = rest.replace(/^v\d+\//, "");
    // Strip transformation segments if present before mme-cms/
    const folderIdx = rest.indexOf("mme-cms/");
    if (folderIdx !== -1) {
      rest = rest.slice(folderIdx);
    }
    // Strip file extension
    const dotIdx = rest.lastIndexOf(".");
    if (dotIdx !== -1) {
      rest = rest.slice(0, dotIdx);
    }
    return rest || null;
  } catch {
    return null;
  }
}

export async function deleteCloudinaryImageByUrl(
  url: string
): Promise<boolean> {
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId || !isCloudinaryConfigured()) return false;

  configureCloudinary();
  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res?.result === "ok" || res?.result === "not found";
  } catch (error) {
    console.error("Failed to destroy Cloudinary asset:", publicId, error);
    return false;
  }
}
