import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getFacultyMembers, getNewsItems } from "@/lib/cms";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;

  const staticRoutes = [
    "",
    "/about",
    "/people",
    "/academics",
    "/research",
    "/facilities",
    "/news",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const [faculty, news] = await Promise.all([
    getFacultyMembers(),
    getNewsItems(),
  ]);

  const facultyRoutes = faculty.map((member) => ({
    url: `${baseUrl}/people/${member.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const newsRoutes = news.map((item) => ({
    url: `${baseUrl}/news/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...facultyRoutes, ...newsRoutes];
}
