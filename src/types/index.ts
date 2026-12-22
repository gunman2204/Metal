/**
 * CORE DATA TYPES FOR DEPARTMENT CONTENT
 */

export interface SocialLinks {
  linkedin?: string;
  googleScholar?: string;
  orcid?: string;
  researchGate?: string;
  github?: string;
  twitter?: string;
  website?: string;
}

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
  posterImage?: string;
  profileUrl?: string;
  linkedinId?: string;
  photoSource?: "LOCAL" | "CLOUDINARY" | "LINKEDIN" | "EXTERNAL";
  socialLinks?: SocialLinks;
  isPublished?: boolean;
  sortOrder?: number;
  selectedPublications?: {
    title: string;
    journal: string;
    year: number;
    doi?: string;
    linkUrl?: string;
    fileUrl?: string;
  }[];
  coursesTaught?: string[];
  laboratories?: string[];
  scholarsCount?: number;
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

export interface HeroSlide {
  id: string;
  image: string;
  caption?: string;
  eyebrow?: string;
}

export interface SiteAnnouncement {
  id: string;
  badge: string;
  title: string;
  linkLabel: string;
  href: string;
  accent?: "copper" | "emerald" | "navy";
  enabled: boolean;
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
  heroSlides?: HeroSlide[];
  announcements?: SiteAnnouncement[];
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

export type StudentProgramType =
  | "UG"
  | "PG"
  | "FIVE_YEAR"
  | "DUAL_DEGREE"
  | "PHD_SCHOLAR";

export type StudentStatusType = "ACTIVE" | "GRADUATED" | "ON_LEAVE";
export type ApprovalStatusType = "APPROVED" | "PENDING_REVIEW" | "REJECTED";
export type PhotoSourceType = "LOCAL" | "CLOUDINARY" | "LINKEDIN" | "EXTERNAL";

export interface StudentItem {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  personalEmail?: string;
  phone?: string;
  programType: StudentProgramType;
  batchYear: string;
  joiningDate?: string;
  expectedGraduationYear?: string;
  academicStatus: StudentStatusType;
  hallOfResidence?: string;
  fellowshipType?: string;
  cgpa?: string;
  researchTopic?: string;
  thesisTitle?: string;
  bio?: string;
  skillsOrInterests: string[];
  image: string;
  posterImage?: string;
  photoSource: PhotoSourceType;
  linkedinId?: string;
  socialLinks?: SocialLinks;
  supervisorId?: string;
  supervisorName?: string;
  supervisorSlug?: string;
  coSupervisorId?: string;
  coSupervisorName?: string;
  isPublished: boolean;
  approvalStatus: ApprovalStatusType;
  submittedFormId?: string;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicScholarItem {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  programType: "PHD_SCHOLAR";
  batchYear: string;
  academicStatus: StudentStatusType;
  fellowshipType?: string;
  researchTopic?: string;
  thesisTitle?: string;
  bio?: string;
  skillsOrInterests: string[];
  image: string;
  posterImage?: string;
  linkedinId?: string;
  socialLinks?: SocialLinks;
  supervisorId?: string;
  supervisorName?: string;
  supervisorSlug?: string;
  coSupervisorId?: string;
  coSupervisorName?: string;
}

export interface StudentIntakeFormItem {
  id: string;
  token: string;
  title: string;
  description?: string;
  issuedByRole: "ADMIN" | "FACULTY";
  issuedByFacultyId?: string;
  issuedByFacultyName?: string;
  allowedPrograms: StudentProgramType[];
  defaultBatchYear?: string;
  requireKgpEmail: boolean;
  autoApprove: boolean;
  isActive: boolean;
  expiresAt?: string;
  submissionCount: number;
  createdAt: string;
}

export interface FacultyAccountItem {
  id: string;
  email: string;
  role: "ADMIN" | "FACULTY";
  facultyMemberId?: string;
  facultyName?: string;
  hasPassword: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface AuthSession {
  role: "ADMIN" | "FACULTY";
  accountId: string;
  email?: string;
  facultyId?: string;
  name?: string;
  iat: number;
  exp: number;
}

export type RoomTypeCode =
  | "SEMINAR_HALL"
  | "CLASSROOM"
  | "CONFERENCE_ROOM"
  | "MEETING_ROOM"
  | "LAB_DISCUSSION";

export type BookingStatusCode =
  | "CONFIRMED"
  | "PENDING"
  | "CANCELLED"
  | "REJECTED";

export interface RoomItem {
  id: string;
  code: string;
  name: string;
  building: string;
  floor?: string;
  capacity: number;
  roomType: RoomTypeCode;
  amenities: string[];
  description?: string;
  image?: string;
  requiresApproval: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface RoomBookingItem {
  id: string;
  roomId: string;
  roomCode?: string;
  roomName?: string;
  facultyId?: string;
  bookedByEmail?: string;
  bookedByName: string;
  bookedByRole: "ADMIN" | "FACULTY";
  title: string;
  purposeCategory: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  attendeesCount?: number;
  notes?: string;
  status: BookingStatusCode;
  isMine?: boolean;
  createdAt?: string;
}
