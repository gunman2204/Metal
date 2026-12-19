import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import {
  getFacultyMembers,
  getNewsItems,
  getPublicScholars,
} from "@/lib/cms";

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

  try {
    const [faculty, news, scholars] = await Promise.all([
      getFacultyMembers(),
      getNewsItems(),
      getPublicScholars(),
    ]);

    const facultyRoutes = faculty.map((member) => ({
      url: `${baseUrl}/people/${member.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

    const scholarRoutes = scholars.map((s) => ({
      url: `${baseUrl}/people/scholars/${s.id}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

    const newsRoutes = news.map((item) => ({
      url: `${baseUrl}/news/${item.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    return [
      ...staticRoutes,
      ...facultyRoutes,
      ...scholarRoutes,
      ...newsRoutes,
    ];
  } catch {
    return staticRoutes;
  }
}
