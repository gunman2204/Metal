import { prisma } from "@/lib/prisma";
import {
  deleteCloudinaryImageByUrl,
  extractCloudinaryPublicId,
} from "@/lib/cloudinary";
import {
  deleteLocalImageByUrl,
  extractLocalUploadRelativePath,
} from "@/lib/media-storage";

async function isUrlStillReferenced(url: string): Promise<boolean> {
  const [
    facultyCount,
    studentCount,
    roomCount,
    facilityCount,
    researchCount,
    newsCount,
    alumniCount,
    mediaCount,
    siteConfig,
  ] = await Promise.all([
    prisma.facultyMember.count({
      where: { OR: [{ image: url }, { posterImage: url }] },
    }),
    prisma.student.count({
      where: { OR: [{ image: url }, { posterImage: url }] },
    }),
    prisma.room.count({ where: { image: url } }),
    prisma.laboratoryFacility.count({ where: { image: url } }),
    prisma.researchArea.count({ where: { image: url } }),
    prisma.newsItem.count({ where: { coverImage: url } }),
    prisma.alumniStory.count({ where: { image: url } }),
    prisma.mediaItem.count({ where: { OR: [{ src: url }, { poster: url }] } }),
    prisma.siteSetting.findUnique({ where: { key: "site_config" } }),
  ]);

  if (
    facultyCount > 0 ||
    studentCount > 0 ||
    roomCount > 0 ||
    facilityCount > 0 ||
    researchCount > 0 ||
    newsCount > 0 ||
    alumniCount > 0 ||
    mediaCount > 0
  ) {
    return true;
  }

  if (siteConfig && typeof siteConfig.value === "object" && siteConfig.value) {
    const serialized = JSON.stringify(siteConfig.value);
    if (serialized.includes(url)) {
      return true;
    }
  }

  return false;
}

export async function cleanupOrphanedCloudinaryImages(
  urls: Array<string | null | undefined>
): Promise<void> {
  const uniqueUrls = Array.from(
    new Set(
      urls.filter(
        (u): u is string =>
          typeof u === "string" &&
          u.length > 0 &&
          (extractCloudinaryPublicId(u) !== null ||
            extractLocalUploadRelativePath(u) !== null)
      )
    )
  );

  for (const url of uniqueUrls) {
    try {
      const stillUsed = await isUrlStillReferenced(url);
      if (!stillUsed) {
        if (extractLocalUploadRelativePath(url)) {
          await deleteLocalImageByUrl(url);
        } else {
          await deleteCloudinaryImageByUrl(url);
        }
      }
    } catch (error) {
      console.error("Media cleanup check failed for", url, error);
    }
  }
}
