import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { FACULTY_DATA } from "@/content/faculty";

export default function sitemap(): MetadataRoute.Sitemap {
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

  const facultyRoutes = FACULTY_DATA.map((member) => ({
    url: `${baseUrl}/people/${member.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...facultyRoutes];
}

