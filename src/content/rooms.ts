import type { RoomTypeCode } from "@/types";

export interface RoomSeedEntry {
  code: string;
  name: string;
  building: string;
  floor: string;
  capacity: number;
  roomType: RoomTypeCode;
  amenities: string[];
  description: string;
  image?: string;
  requiresApproval: boolean;
  isActive: boolean;
  sortOrder: number;
}

export const INITIAL_ROOMS: RoomSeedEntry[] = [
  {
    code: "MME-SH1",
    name: "Prof. B. R. Nijhawan Seminar Hall",
    building: "MME Main Building",
    floor: "Ground Floor",
    capacity: 120,
    roomType: "SEMINAR_HALL",
    amenities: [
      "4K Dual Projection",
      "Podium & Collar Mics",
      "Video Conferencing",
      "Central AC",
      "Lecture Recording",
    ],
    description:
      "Primary department auditorium for Ph.D. open seminars, distinguished alumni lectures, and national symposia.",
    image: "/media/building_image.jpeg",
    requiresApproval: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    code: "MME-CR101",
    name: "Smart Lecture Hall 101",
    building: "MME Main Building",
    floor: "1st Floor",
    capacity: 80,
    roomType: "CLASSROOM",
    amenities: [
      "Interactive Smart Board",
      "Dual Projectors",
      "Central AC",
      "Acoustic Panels",
    ],
    description:
      "Core B.Tech & Dual Degree classroom for thermodynamics, physical metallurgy, and mechanical behaviour courses.",
    requiresApproval: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    code: "MME-CR204",
    name: "M.Tech Seminar & Classroom 204",
    building: "MME Main Building",
    floor: "2nd Floor",
    capacity: 45,
    roomType: "CLASSROOM",
    amenities: ["HD Projector", "Whiteboard Wall", "AC", "High-Speed Wi-Fi"],
    description:
      "Dedicated postgraduate lecture and elective tutorial room overlooking the central quadrangle.",
    requiresApproval: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    code: "MME-CONF",
    name: "HOD Committee & Conference Room",
    building: "MME Main Building",
    floor: "Ground Floor (Admin Wing)",
    capacity: 24,
    roomType: "CONFERENCE_ROOM",
    amenities: [
      "65-inch Display",
      "Hybrid Conferencing Bar",
      "Board Table Mics",
      "AC",
    ],
    description:
      "Executive boardroom for DFB meetings, faculty recruitment panels, and industry MoU discussions.",
    requiresApproval: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    code: "MME-SEM2",
    name: "Materials Characterization Discussion Room",
    building: "CRF / Microscopy Annexe",
    floor: "1st Floor",
    capacity: 18,
    roomType: "LAB_DISCUSSION",
    amenities: ["OLED Display", "EBSD Analysis Workstation", "Whiteboard", "AC"],
    description:
      "Small-group venue for RPS viva evaluations, TEM/EBSD data reviews, and research group meetings.",
    requiresApproval: false,
    isActive: true,
    sortOrder: 5,
  },
];
