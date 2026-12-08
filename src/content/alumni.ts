export interface AlumniStory {
  id: string;
  name: string;
  batch: string; // e.g. "B.Tech 1983"
  currentRole: string;
  organization: string;
  quote: string;
  story: string;
  image: string;
  impactArea: "Industry Leadership" | "Academic Pioneering" | "Research Breakthrough";
}

export const ALUMNI_STORIES: AlumniStory[] = [
  {
    id: "sundar-pichai",
    name: "Sundar Pichai",
    batch: "B.Tech 1993",
    currentRole: "Chief Executive Officer (CEO)",
    organization: "Google & Alphabet Inc.",
    quote:
      "These moments shaped the course of my life, putting me on a path to Google and to help bring technology to as many people as possible.",
    story:
      "Graduating in 1993 with the Institute Silver Medal in Metallurgical and Materials Engineering, Sundar Pichai earned an M.S. from Stanford University and an MBA from Wharton before joining Google in 2004, leading Chrome, Android, and Search as CEO of Google and Alphabet. IIT Kharagpur conferred an honorary Doctor of Science upon him in 2024.",
    image:
      "https://res.cloudinary.com/zuhfxmvu/image/upload/v1796733785/mme-cms/alumni/sundar-pichai.jpg",
    impactArea: "Industry Leadership",
  },
  {
    id: "debashish-bhattacharjee",
    name: "Dr. Debashish Bhattacharjee",
    batch: "B.Tech 1986",
    currentRole: "Vice President - Technology and New Materials Business",
    organization: "Tata Steel",
    quote:
      "The rigorous grounding in physical metallurgy and phase transformations at IIT Kharagpur gave me the analytical foundation to lead transformative steel innovations globally.",
    story:
      "Graduating in 1986, Dr. Bhattacharjee pursued his doctorate at the University of Cambridge before leading international R&D operations at Corus and Tata Steel, spearheading breakthrough graphene, advanced high-strength steels, and decarbonization technologies.",
    image: "/media/people-overview.jpg",
    impactArea: "Industry Leadership",
  },
  {
    id: "indranil-manna",
    name: "Prof. Indranil Manna",
    batch: "Ph.D. 1990",
    currentRole: "Vice Chancellor & Former Director, IIT Kanpur",
    organization: "BIT Mesra & INAE",
    quote:
      "IIT Kharagpur's metallurgical research ecosystem instills a passion for fundamental scientific inquiry that continues to guide my academic leadership.",
    story:
      "A renowned metallurgist and laser surface engineering pioneer, Prof. Manna served as Director of IIT Kanpur and President of the Indian National Academy of Engineering (INAE).",
    image: "/media/people-overview.jpg",
    impactArea: "Academic Pioneering",
  },
  {
    id: "swagato-sarkar",
    name: "Dr. Swagato Sarkar",
    batch: "B.Tech & Dual Degree 2016",
    currentRole: "Materials Research Scientist",
    organization: "Max-Planck-Institut für Eisenforschung, Germany",
    quote:
      "Hands-on access to advanced characterization equipment like the FEG-TEM and Gleeble during my undergraduate thesis directly shaped my trajectory into atomic-scale metallurgy.",
    story:
      "Following his dual degree at IIT Kharagpur, Dr. Sarkar completed doctoral studies in Germany investigating hydrogen embrittlement and atom-probe tomography in sustainable alloys.",
    image: "/media/people-overview.jpg",
    impactArea: "Research Breakthrough",
  },
];

