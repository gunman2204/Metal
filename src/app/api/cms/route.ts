import { NextResponse } from "next/server";
import {
  getAcademicPrograms,
  getAlumniStories,
  getCourses,
  getFacilities,
  getFacultyMembers,
  getHomepageSectionsSetting,
  getMediaItems,
  getNewsItems,
  getNotablePublications,
  getResearchAreas,
  getSiteConfigSetting,
  getSponsoredProjects,
} from "@/lib/cms";

export const revalidate = 60;

export async function GET() {
  try {
    const [
      people,
      facilities,
      research,
      projects,
      publications,
      news,
      programs,
      courses,
      alumni,
      media,
      siteConfig,
      homepageSections,
    ] = await Promise.all([
      getFacultyMembers(),
      getFacilities(),
      getResearchAreas(),
      getSponsoredProjects(),
      getNotablePublications(),
      getNewsItems(),
      getAcademicPrograms(),
      getCourses(),
      getAlumniStories(),
      getMediaItems(),
      getSiteConfigSetting(),
      getHomepageSectionsSetting(),
    ]);

    return NextResponse.json(
      {
        ok: true,
        data: {
          people,
          facilities,
          research,
          projects,
          publications,
          news,
          programs,
          courses,
          alumni,
          media,
          siteConfig,
          homepageSections,
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("Failed to fetch public CMS bundle:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load CMS data" },
      { status: 500 }
    );
  }
}
