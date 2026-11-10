/**
 * CORE DATA TYPES FOR DEPARTMENT CONTENT
 */

export interface FacultyMember {
  id: string;
  slug: string;
  name: string;
  designation: string;
  role: "faculty" | "scholar" | "staff";
  email: string;
  phone?: string;
  office?: string;
  education: string[];
  researchInterests: string[];
  areasOfSpecialization: string[];
  image: string;
  profileUrl?: string;
  selectedPublications?: {
    title: string;
    journal: string;
    year: number;
    doi?: string;
  }[];
  coursesTaught?: string[];
  laboratories?: string[];
}

export interface ResearchArea {
  id: string;
  slug: string;
  number: string; // e.g. "01"
  title: string;
  tagline: string;
  description: string;
  image: string;
  topics: string[];
  leadFaculty: string[];
  highlightedProjects?: string[];
}

export interface AcademicProgram {
  id: string;
  slug: string;
  code: string;
  title: string;
  level: "Undergraduate" | "Postgraduate" | "Doctoral";
  duration: string;
  degree: string;
  description: string;
  curriculumHighlights: string[];
  eligibility: string;
  admissionPathway: string;
}

export interface Course {
  code: string;
  title: string;
  credits: string; // e.g. "3-1-0 (4)"
  level: "UG" | "PG";
  semester: string;
  description: string;
}

export interface LaboratoryFacility {
  id: string;
  slug: string;
  name: string;
  category: "Characterization" | "Mechanical Testing" | "Processing & Synthesis" | "Computation";
  description: string;
  keyEquipment: string[];
  facultyInCharge: string;
  location: string;
  image: string;
  bookingPolicy?: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  type: "NEWS" | "EVENT" | "ACHIEVEMENT";
  title: string;
  date: string;
  speakerOrAuthor?: string;
  location?: string;
  summary: string;
  content?: string[];
  link?: string;
  featured?: boolean;
}

export interface MediaItem {
  id: string;
  title: string;
  type: "video" | "image";
  src: string;
  poster?: string;
  youtubeId?: string;
  caption?: string;
  category: "tour" | "research" | "campus";
}

export interface HomepageSectionConfig {
  id: string;
  type: string;
  title: string;
  telemetry: string;
  theme: "light" | "dark" | "overlay";
  enabled: boolean;
  order: number;
}

