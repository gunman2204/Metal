import type { ExcelColumn } from "@/components/admin/ExcelGridEditor";
import type { CmsResource } from "@/lib/admin-crud";

export function getStudentExcelColumns(options: {
  isAdmin: boolean;
  facultyList: Array<{ id: string; name: string }>;
}): ExcelColumn<Record<string, unknown>>[] {
  const cols: ExcelColumn<Record<string, unknown>>[] = [
    {
      key: "rollNumber",
      label: "Roll Number *",
      type: "text",
      widthClass: "min-w-[130px]",
      placeholder: "24MT10001",
    },
    {
      key: "name",
      label: "Full Name *",
      type: "text",
      widthClass: "min-w-[190px]",
      placeholder: "Student Name",
    },
    {
      key: "email",
      label: "IIT KGP Email *",
      type: "email",
      widthClass: "min-w-[220px]",
      placeholder: "name@kgpian.iitkgp.ac.in",
    },
    {
      key: "programType",
      label: "Program",
      type: "select",
      widthClass: "min-w-[170px]",
      options: [
        { value: "PHD_SCHOLAR", label: "Ph.D. Research Scholar" },
        { value: "UG", label: "UG (B.Tech)" },
        { value: "PG", label: "PG (M.Tech / M.Sc)" },
        { value: "FIVE_YEAR", label: "5-Year Integrated" },
        { value: "DUAL_DEGREE", label: "Dual Degree" },
      ],
    },
    {
      key: "batchYear",
      label: "Batch",
      type: "text",
      widthClass: "min-w-[90px]",
      placeholder: "2024",
    },
  ];

  if (options.isAdmin) {
    cols.push({
      key: "supervisorId",
      label: "Faculty Advisor",
      type: "select",
      widthClass: "min-w-[190px]",
      options: [
        { value: "", label: "-- Unassigned --" },
        ...options.facultyList.map((f) => ({ value: f.id, label: f.name })),
      ],
    });
  }

  cols.push(
    {
      key: "researchTopic",
      label: "Research Area / Topic",
      type: "text",
      widthClass: "min-w-[220px]",
      placeholder: "Topic or specialization",
    },
    {
      key: "hallOfResidence",
      label: "Hall / Hostel",
      type: "text",
      widthClass: "min-w-[130px]",
      placeholder: "LBS / Nehru Hall",
    },
    {
      key: "fellowshipType",
      label: "Fellowship",
      type: "text",
      widthClass: "min-w-[120px]",
      placeholder: "PMRF / Institute",
    },
    {
      key: "phone",
      label: "Phone",
      type: "text",
      widthClass: "min-w-[130px]",
      placeholder: "+91 ...",
    },
    {
      key: "cgpa",
      label: "CGPA (Private)",
      type: "text",
      widthClass: "min-w-[100px]",
      placeholder: "8.90",
    },
    {
      key: "academicStatus",
      label: "Academic Status",
      type: "select",
      widthClass: "min-w-[120px]",
      options: [
        { value: "ACTIVE", label: "Active" },
        { value: "GRADUATED", label: "Graduated" },
        { value: "ON_LEAVE", label: "On Leave" },
      ],
    },
    {
      key: "linkedinId",
      label: "LinkedIn ID",
      type: "text",
      widthClass: "min-w-[140px]",
      placeholder: "username",
    },
    {
      key: "approvalStatus",
      label: "Approval",
      type: "select",
      widthClass: "min-w-[140px]",
      options: [
        { value: "APPROVED", label: "Approved" },
        { value: "PENDING_REVIEW", label: "Pending Review" },
        { value: "REJECTED", label: "Rejected" },
      ],
    },
    {
      key: "isPublished",
      label: "Public (Ph.D.)",
      type: "checkbox",
      widthClass: "min-w-[105px]",
      disabledWhen: (row) => row.programType !== "PHD_SCHOLAR",
    }
  );

  return cols;
}

export function getCmsExcelColumns(
  tab: CmsResource
): ExcelColumn<Record<string, unknown>>[] {
  switch (tab) {
    case "people":
      return [
        { key: "name", label: "Full Name *", type: "text", widthClass: "min-w-[190px]" },
        { key: "designation", label: "Designation", type: "text", widthClass: "min-w-[170px]" },
        {
          key: "role",
          label: "Role",
          type: "select",
          widthClass: "min-w-[115px]",
          options: [
            { value: "faculty", label: "Faculty" },
            { value: "scholar", label: "Scholar" },
            { value: "staff", label: "Staff" },
          ],
        },
        { key: "email", label: "Email *", type: "email", widthClass: "min-w-[210px]" },
        { key: "phone", label: "Phone", type: "text", widthClass: "min-w-[130px]" },
        { key: "office", label: "Office", type: "text", widthClass: "min-w-[130px]" },
        { key: "linkedinId", label: "LinkedIn ID", type: "text", widthClass: "min-w-[140px]" },
        { key: "researchInterests", label: "Research Interests (comma sep)", type: "tags", widthClass: "min-w-[240px]" },
        { key: "isPublished", label: "Published", type: "checkbox", widthClass: "min-w-[90px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "courses":
      return [
        { key: "code", label: "Course Code *", type: "text", widthClass: "min-w-[115px]" },
        { key: "title", label: "Course Title *", type: "text", widthClass: "min-w-[240px]" },
        {
          key: "level",
          label: "Level",
          type: "select",
          widthClass: "min-w-[95px]",
          options: [
            { value: "UG", label: "UG" },
            { value: "PG", label: "PG" },
          ],
        },
        { key: "credits", label: "Credits", type: "text", widthClass: "min-w-[110px]" },
        { key: "semester", label: "Semester", type: "text", widthClass: "min-w-[130px]" },
        { key: "description", label: "Description", type: "text", widthClass: "min-w-[280px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "projects":
      return [
        { key: "title", label: "Project Title *", type: "text", widthClass: "min-w-[260px]" },
        { key: "agency", label: "Funding Agency", type: "text", widthClass: "min-w-[160px]" },
        { key: "amount", label: "Grant Amount", type: "text", widthClass: "min-w-[130px]" },
        { key: "duration", label: "Duration", type: "text", widthClass: "min-w-[120px]" },
        { key: "investigator", label: "Principal Investigator", type: "text", widthClass: "min-w-[190px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "publications":
      return [
        { key: "title", label: "Paper Title *", type: "text", widthClass: "min-w-[280px]" },
        { key: "authors", label: "Authors", type: "text", widthClass: "min-w-[200px]" },
        { key: "journal", label: "Journal", type: "text", widthClass: "min-w-[190px]" },
        { key: "year", label: "Year", type: "number", widthClass: "min-w-[85px]" },
        { key: "citations", label: "Citations", type: "text", widthClass: "min-w-[95px]" },
        { key: "doi", label: "DOI / Link", type: "text", widthClass: "min-w-[180px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "facilities":
      return [
        { key: "name", label: "Facility Name *", type: "text", widthClass: "min-w-[220px]" },
        {
          key: "category",
          label: "Category",
          type: "select",
          widthClass: "min-w-[180px]",
          options: [
            { value: "Characterization", label: "Characterization" },
            { value: "Mechanical Testing", label: "Mechanical Testing" },
            { value: "Processing & Synthesis", label: "Processing & Synthesis" },
            { value: "Computation", label: "Computation" },
          ],
        },
        { key: "facultyInCharge", label: "Faculty In-Charge", type: "text", widthClass: "min-w-[170px]" },
        { key: "location", label: "Location", type: "text", widthClass: "min-w-[150px]" },
        { key: "keyEquipment", label: "Key Equipment (comma sep)", type: "tags", widthClass: "min-w-[240px]" },
        { key: "description", label: "Description", type: "text", widthClass: "min-w-[260px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "research":
      return [
        { key: "number", label: "No.", type: "text", widthClass: "min-w-[70px]" },
        { key: "title", label: "Research Pillar Title *", type: "text", widthClass: "min-w-[220px]" },
        { key: "tagline", label: "Tagline", type: "text", widthClass: "min-w-[210px]" },
        { key: "topics", label: "Topics (comma sep)", type: "tags", widthClass: "min-w-[230px]" },
        { key: "leadFaculty", label: "Lead Faculty (comma sep)", type: "tags", widthClass: "min-w-[210px]" },
        { key: "description", label: "Description", type: "text", widthClass: "min-w-[260px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "programs":
      return [
        { key: "code", label: "Code", type: "text", widthClass: "min-w-[85px]" },
        { key: "degree", label: "Degree Name *", type: "text", widthClass: "min-w-[200px]" },
        { key: "title", label: "Title", type: "text", widthClass: "min-w-[200px]" },
        {
          key: "level",
          label: "Level",
          type: "select",
          widthClass: "min-w-[140px]",
          options: [
            { value: "Undergraduate", label: "Undergraduate" },
            { value: "Postgraduate", label: "Postgraduate" },
            { value: "Doctoral", label: "Doctoral" },
          ],
        },
        { key: "duration", label: "Duration", type: "text", widthClass: "min-w-[110px]" },
        { key: "eligibility", label: "Eligibility", type: "text", widthClass: "min-w-[220px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "news":
      return [
        {
          key: "type",
          label: "Category",
          type: "select",
          widthClass: "min-w-[130px]",
          options: [
            { value: "NEWS", label: "News / Blog" },
            { value: "EVENT", label: "Event" },
            { value: "ACHIEVEMENT", label: "Achievement" },
          ],
        },
        { key: "title", label: "Headline *", type: "text", widthClass: "min-w-[260px]" },
        { key: "date", label: "Date Label", type: "text", widthClass: "min-w-[130px]" },
        { key: "speakerOrAuthor", label: "Author / Speaker", type: "text", widthClass: "min-w-[170px]" },
        { key: "location", label: "Location", type: "text", widthClass: "min-w-[140px]" },
        { key: "featured", label: "Featured", type: "checkbox", widthClass: "min-w-[85px]" },
        { key: "isPublished", label: "Published", type: "checkbox", widthClass: "min-w-[85px]" },
        { key: "summary", label: "Summary", type: "text", widthClass: "min-w-[260px]" },
      ];

    case "alumni":
      return [
        { key: "name", label: "Alumni Name *", type: "text", widthClass: "min-w-[190px]" },
        { key: "batch", label: "Batch", type: "text", widthClass: "min-w-[120px]" },
        { key: "currentRole", label: "Current Role", type: "text", widthClass: "min-w-[210px]" },
        { key: "organization", label: "Organization", type: "text", widthClass: "min-w-[180px]" },
        {
          key: "impactArea",
          label: "Impact Area",
          type: "select",
          widthClass: "min-w-[175px]",
          options: [
            { value: "Industry Leadership", label: "Industry Leadership" },
            { value: "Academic Pioneering", label: "Academic Pioneering" },
            { value: "Research Breakthrough", label: "Research Breakthrough" },
          ],
        },
        { key: "quote", label: "Quote", type: "text", widthClass: "min-w-[260px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    case "media":
      return [
        { key: "title", label: "Title *", type: "text", widthClass: "min-w-[200px]" },
        {
          key: "type",
          label: "Type",
          type: "select",
          widthClass: "min-w-[100px]",
          options: [
            { value: "video", label: "Video" },
            { value: "image", label: "Image" },
          ],
        },
        {
          key: "category",
          label: "Category",
          type: "select",
          widthClass: "min-w-[115px]",
          options: [
            { value: "research", label: "Research" },
            { value: "tour", label: "Lab Tour" },
            { value: "campus", label: "Campus" },
          ],
        },
        { key: "src", label: "Media URL", type: "text", widthClass: "min-w-[240px]" },
        { key: "youtubeId", label: "YouTube ID", type: "text", widthClass: "min-w-[130px]" },
        { key: "caption", label: "Caption", type: "text", widthClass: "min-w-[220px]" },
        { key: "sortOrder", label: "Order", type: "number", widthClass: "min-w-[75px]" },
      ];

    default:
      return [];
  }
}
