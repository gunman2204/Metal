import { NextRequest, NextResponse } from "next/server";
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
  getPublicScholars,
  getResearchAreas,
  getSiteConfigSetting,
  getSponsoredProjects,
} from "@/lib/cms";

export const revalidate = 60;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;

  try {
    let items: unknown;

    switch (resource) {
      case "people":
        items = await getFacultyMembers();
        break;
      case "scholars":
        items = await getPublicScholars();
        break;
      case "facilities":
        items = await getFacilities();
        break;
      case "research":
        items = await getResearchAreas();
        break;
      case "projects":
        items = await getSponsoredProjects();
        break;
      case "publications":
        items = await getNotablePublications();
        break;
      case "news":
        items = await getNewsItems();
        break;
      case "programs":
        items = await getAcademicPrograms();
        break;
      case "courses":
        items = await getCourses();
        break;
      case "alumni":
        items = await getAlumniStories();
        break;
      case "media":
        items = await getMediaItems();
        break;
      case "settings": {
        const [siteConfig, homepageSections] = await Promise.all([
          getSiteConfigSetting(),
          getHomepageSectionsSetting(),
        ]);
        items = { siteConfig, homepageSections };
        break;
      }
      default:
        return NextResponse.json(
          { ok: false, error: "Unknown CMS resource" },
          { status: 404 }
        );
    }

    return NextResponse.json(
      { ok: true, resource, items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error(`Failed to query public CMS resource ${resource}:`, error);
    return NextResponse.json(
      { ok: false, error: "Failed to load resource" },
      { status: 500 }
    );
  }
}
