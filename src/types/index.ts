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
  isPublished?: boolean;
  sortOrder?: number;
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
  sortOrder?: number;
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
  sortOrder?: number;
}

export interface Course {
  id?: string;
  code: string;
  title: string;
  credits: string; // e.g. "3-1-0 (4)"
  level: "UG" | "PG";
  semester: string;
  description: string;
  sortOrder?: number;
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
  sortOrder?: number;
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
  coverImage?: string;
  content?: string[];
  link?: string;
  featured?: boolean;
  isPublished?: boolean;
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
  sortOrder?: number;
}

export interface SponsoredProjectItem {
  id: string;
  title: string;
  agency: string;
  amount: string;
  duration: string;
  investigator: string;
  sortOrder?: number;
}

export interface NotablePublicationItem {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  citations?: string;
  doi?: string;
  sortOrder?: number;
}

export interface ContactInquiryItem {
  id: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: "NEW" | "IN_REVIEW" | "RESOLVED";
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteConfigData {
  name: string;
  shortName: string;
  email: string;
  hodEmail: string;
  phone: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  facilitiesBannerImage: string;
  legacyImage?: string;
  aboutHeroImage?: string;
  spotlightImage?: string;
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
