/**
 * COMPREHENSIVE FOOTER & SECONDARY SITEMAP CONFIGURATION
 * All links resolve to actual departmental and verified institute destinations.
 */

export interface FooterLink {
  title: string;
  href: string;
  isExternal?: boolean;
}

export interface FooterGroup {
  heading: string;
  links: FooterLink[];
}

export const FOOTER_GROUPS: FooterGroup[] = [
  {
    heading: "Department",
    links: [
      { title: "About Overview", href: "/about" },
      { title: "Our History since 1954", href: "/about#history" },
      { title: "Vision & Mission", href: "/about#vision" },
      { title: "Administration", href: "/about#administration" },
      { title: "Department Achievements", href: "/about#achievements" },
      { title: "Contact Department", href: "/contact" },
    ],
  },
  {
    heading: "Academics",
    links: [
      { title: "Academic Programs", href: "/academics" },
      { title: "B.Tech Program", href: "/academics#undergraduate" },
      { title: "M.Tech Specializations", href: "/academics#postgraduate" },
      { title: "Ph.D. Doctoral Studies", href: "/academics#doctoral" },
      { title: "Course Catalog", href: "/academics#courses" },
      { title: "Academic Resources", href: "/academics#resources" },
    ],
  },
  {
    heading: "Research",
    links: [
      { title: "Research Areas", href: "/research" },
      { title: "Physical Metallurgy", href: "/research#pillars" },
      { title: "Energy Materials", href: "/research#pillars" },
      { title: "Processing & Modelling", href: "/research#pillars" },
      { title: "Sponsored Projects", href: "/research#projects" },
      { title: "Recent Publications", href: "/research#publications" },
    ],
  },
  {
    heading: "People",
    links: [
      { title: "Faculty Directory", href: "/people?role=faculty" },
      { title: "Research Scholars", href: "/people?role=scholar" },
      { title: "Technical Staff", href: "/people?role=staff" },
      { title: "Alumni Network", href: "/people#alumni" },
    ],
  },
  {
    heading: "Facilities",
    links: [
      { title: "Laboratories Directory", href: "/facilities" },
      { title: "Electron Microscopy & XRD", href: "/facilities#characterization" },
      { title: "Gleeble 3800 Simulator", href: "/facilities#mechanical" },
      { title: "Melting & Casting Lab", href: "/facilities#processing" },
      { title: "Virtual Lab Tour & Videos", href: "/facilities#virtual-tour" },
    ],
  },
  {
    heading: "Institution",
    links: [
      { title: "IIT Kharagpur Main Site", href: "https://www.iitkgp.ac.in", isExternal: true },
      { title: "Mining Engineering Dept", href: "https://mining.iitkgp.ac.in/#/", isExternal: true },
      { title: "Central Library IIT KGP", href: "http://www.library.iitkgp.ac.in", isExternal: true },
      { title: "IIT KGP ERP Portal", href: "https://erp.iitkgp.ac.in", isExternal: true },
      { title: "Institute Campus Map", href: "https://www.iitkgp.ac.in/how-to-reach", isExternal: true },
    ],
  },
];

