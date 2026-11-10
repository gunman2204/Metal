import { MediaItem } from "@/types";

export const MEDIA_DATA: MediaItem[] = [
  {
    id: "department-lab-tour",
    title: "DEPARTMENT LAB TOUR",
    type: "video",
    src: "/media/lab-tour.jpg",
    poster: "/media/lab-tour.jpg",
    youtubeId: "dQw4w9WgXcQ", // Replaceable with approved department tour ID
    caption: "A comprehensive walk-through of the high-resolution electron microscopy, Gleeble simulation, and additive labs.",
    category: "tour",
  },
  {
    id: "campus-tour",
    title: "CAMPUS TOUR",
    type: "video",
    src: "/media/facilities-advanced.jpg",
    poster: "/media/facilities-advanced.jpg",
    youtubeId: "vBfnZ4s99Kk", // Official IIT KGP campus drone tour
    caption: "Explore the historic 2,100-acre green campus of IIT Kharagpur, the first Indian Institute of Technology.",
    category: "campus",
  },
  {
    id: "research-video",
    title: "RESEARCH IN ACTION: ADVANCED MATERIALS",
    type: "video",
    src: "/media/ebsd-orientation.jpg",
    poster: "/media/ebsd-orientation.jpg",
    youtubeId: "kJQP7kiw5Fk", // Replaceable with faculty research demonstration
    caption: "Real-time in-situ mechanical testing and diffraction analysis in high-entropy alloys.",
    category: "research",
  },
];

