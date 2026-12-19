/**
 * FOOTER LINK CONFIGURATION
 * Intentionally minimal: portals and institute essentials without repeating Navbar links.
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
    heading: "Department Portals",
    links: [
      { title: "Room Allotment & Calendar", href: "/rooms" },
      { title: "Faculty & Admin Portal", href: "/admin" },
      { title: "Contact Office", href: "/contact" },
    ],
  },
  {
    heading: "IIT Kharagpur",
    links: [
      { title: "IIT Kharagpur Home", href: "https://www.iitkgp.ac.in", isExternal: true },
      { title: "IIT KGP ERP", href: "https://erp.iitkgp.ac.in", isExternal: true },
      { title: "Central Library", href: "https://library.iitkgp.ac.in", isExternal: true },
    ],
  },
];
