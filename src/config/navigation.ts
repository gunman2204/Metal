/**
 * CENTRALIZED NAVIGATION ARCHITECTURE
 * Inspired by IIT Kharagpur department information structure and the visual presentation.
 */

export interface NavItem {
  title: string;
  href: string;
  description?: string;
  children?: {
    title: string;
    href: string;
    description: string;
  }[];
}

export const MAIN_NAVIGATION: NavItem[] = [
  {
    title: "About",
    href: "/about",
    description: "Department overview, 70-year legacy, and leadership",
    children: [
      {
        title: "Overview & History",
        href: "/about#history",
        description: "Department heritage since 1954 and scientific milestones",
      },
      {
        title: "Vision & Mission",
        href: "/about#vision",
        description: "Core purpose and strategic educational commitments",
      },
      {
        title: "Administration",
        href: "/about#administration",
        description: "Head of Department and administrative governance",
      },
    ],
  },
  {
    title: "Research",
    href: "/research",
    description: "Cutting-edge materials science, alloys, energy storage, and computation",
    children: [
      {
        title: "Research Pillars",
        href: "/research#pillars",
        description: "Physical metallurgy, functional energy materials & modelling",
      },
      {
        title: "Sponsored Projects",
        href: "/research#projects",
        description: "High-impact projects funded by SERB, DRDO, ISRO & Industry",
      },
      {
        title: "Publications",
        href: "/research#publications",
        description: "Peer-reviewed research published in leading global journals",
      },
      {
        title: "Industrial Collaborations",
        href: "/research#collaborations",
        description: "Partnerships with Tata Steel, SAIL, DRDO, and global labs",
      },
    ],
  },
  {
    title: "People",
    href: "/people",
    description: "Faculty, researchers, doctoral scholars, and administrative staff",
    children: [
      {
        title: "Faculty Directory",
        href: "/people?role=faculty",
        description: "Distinguished professors, associate & assistant professors",
      },
      {
        title: "Research Scholars",
        href: "/people?role=scholar",
        description: "Ph.D. and postgraduate research candidates driving discovery",
      },
      {
        title: "Technical & Office Staff",
        href: "/people?role=staff",
        description: "Specialized lab engineers and administrative support",
      },
      {
        title: "Distinguished Alumni",
        href: "/people#alumni",
        description: "Graduates leading academia, metallurgical industries, and research",
      },
    ],
  },
  {
    title: "Academics",
    href: "/academics",
    description: "Rigorous undergraduate, postgraduate, and doctoral degree programs",
    children: [
      {
        title: "Undergraduate (B.Tech)",
        href: "/academics#undergraduate",
        description: "4-Year Bachelor of Technology in Metallurgical & Materials Engg",
      },
      {
        title: "Dual Degree",
        href: "/academics#dual-degree",
        description: "5-Year Integrated B.Tech & M.Tech specialization program",
      },
      {
        title: "Postgraduate (M.Tech)",
        href: "/academics#postgraduate",
        description: "Specialized Master of Technology in Advanced Materials",
      },
      {
        title: "Doctoral Degree (Ph.D.)",
        href: "/academics#doctoral",
        description: "Advanced research fellowships and doctoral dissertation tracks",
      },
      {
        title: "Course Catalog",
        href: "/academics#courses",
        description: "Complete list of departmental courses, syllabi, and credits",
      },
    ],
  },
  {
    title: "Facilities",
    href: "/facilities",
    description: "State-of-the-art characterization, processing, and testing labs",
    children: [
      {
        title: "Electron Microscopy & XRD",
        href: "/facilities#characterization",
        description: "FEG-TEM, FEG-SEM with EBSD, and high-resolution XRD systems",
      },
      {
        title: "Mechanical Testing",
        href: "/facilities#mechanical",
        description: "Gleeble 3800 simulator, nanoindentation, and MTS fatigue rigs",
      },
      {
        title: "Melting & Processing",
        href: "/facilities#processing",
        description: "Vacuum induction melting, casting furnaces, and additive units",
      },
      {
        title: "Virtual Lab Tour & Videos",
        href: "/facilities#virtual-tour",
        description: "Curated video demonstrations and photographic tours",
      },
      {
        title: "Room Allotment & Calendar",
        href: "/rooms",
        description: "Conference rooms, seminar halls, and faculty booking calendar",
      },
    ],
  },
  {
    title: "Rooms",
    href: "/rooms",
    description: "Book seminar halls, classrooms, and conference rooms",
  },
  {
    title: "News",
    href: "/news",
    description: "Department announcements, seminars, conferences, and student awards",
    children: [
      {
        title: "Announcements",
        href: "/news?category=NEWS",
        description: "Latest departmental updates, notices, and admissions",
      },
      {
        title: "Seminars & Workshops",
        href: "/news?category=EVENT",
        description: "Distinguished guest lectures and technical symposiums",
      },
      {
        title: "Awards & Honors",
        href: "/news?category=ACHIEVEMENT",
        description: "Recognitions conferred upon faculty and research students",
      },
    ],
  },
];

