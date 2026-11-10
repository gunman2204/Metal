import { ResearchArea } from "@/types";

export const RESEARCH_PILLARS: ResearchArea[] = [
  {
    id: "physical-metallurgy",
    slug: "physical-metallurgy",
    number: "01",
    title: "PHYSICAL METALLURGY",
    tagline: "Alloys · Microstructure · Properties",
    description:
      "Investigating the fundamental relationships between atomic arrangement, phase transformation kinetics, defect physics, and macroscopic mechanical behavior across advanced steel alloys, titanium, and high-entropy systems.",
    image: "/media/microstructure-sem.jpg",
    topics: [
      "Advanced High Strength Steels (AHSS & Medium-Mn)",
      "High-Entropy & Multi-Principal Component Alloys",
      "Phase Transformation Kinetics & Quenching-Partitioning",
      "Small-Scale Micromechanics & Nanoindentation",
      "High-Temperature Superalloys & Intermetallics",
    ],
    leadFaculty: ["Prof. Rahul Mitra", "Prof. Shiv Brat Singh", "Prof. Indrani Sen"],
    highlightedProjects: [
      "Development of Third-Generation Advanced High Strength Steels for Automotive Safety (SERB)",
      "Creep and Fatigue Behavior of Refractory Intermetallics for Aerospace Engines (DRDO)",
    ],
  },
  {
    id: "energy-materials",
    slug: "energy-materials",
    number: "02",
    title: "ENERGY MATERIALS",
    tagline: "Storage · Functional materials",
    description:
      "Engineering next-generation materials for electrochemical energy storage, solid-state batteries, fuel cells, supercapacitors, and photovoltaic devices using both experiment and atomic-scale theoretical modeling.",
    image: "/media/nanomaterials.jpg",
    topics: [
      "Solid-State Lithium & Sodium Ion Battery Electrolytes",
      "2D MXenes, Graphene & Transition Metal Dichalcogenides",
      "Electrocatalysts for Hydrogen Generation & Fuel Cells",
      "Functional Thermoelectric & Magnetocaloric Materials",
    ],
    leadFaculty: ["Prof. Sankha Mukherjee", "Prof. Indrani Sen", "Prof. Gour Gopal Roy"],
    highlightedProjects: [
      "Atomistic Design of Stable Interface Solid Electrolytes for Fast-Charging Batteries (DST-SERB)",
      "Electrochemical Recycling of Spent Cathode Materials from Lithium-Ion Cells (MoE)",
    ],
  },
  {
    id: "processing-modelling",
    slug: "processing-modelling",
    number: "03",
    title: "PROCESSING & MODELLING",
    tagline: "Manufacturing · Computation",
    description:
      "Integrating advanced manufacturing processes—such as laser additive manufacturing, friction stir processing, and vacuum induction melting—with computational multi-scale simulations, finite element modeling, and machine learning.",
    image: "/media/ebsd-orientation.jpg",
    topics: [
      "Laser Powder Bed Fusion & Direct Energy Deposition Additive Manufacturing",
      "Computational Fluid Dynamics & Solidification Simulations",
      "Thermo-Mechanical Controlled Rolling & Simulation (Gleeble 3800)",
      "First-Principles Density Functional Theory (DFT) & Molecular Dynamics",
      "Decarbonized Ironmaking & Hydrogen Metallurgy",
    ],
    leadFaculty: ["Prof. Jyotsna Dutta Majumdar", "Prof. Gour Gopal Roy", "Prof. Karabi Das", "Prof. Sankha Mukherjee"],
    highlightedProjects: [
      "Laser Surface Cladding and Additive Manufacturing of Graded Titanium Implants (ICMR)",
      "Decarbonization of Blast Furnace Operations via Hydrogen Injection Modelling (Tata Steel)",
    ],
  },
];

export const SPONSORED_PROJECTS = [
  {
    title: "Decarbonized Hydrogen Plasma Smelting of Iron Ores",
    agency: "Ministry of Steel & Tata Steel",
    amount: "₹ 4.85 Crores",
    duration: "2023 - 2026",
    investigator: "Prof. Gour Gopal Roy",
  },
  {
    title: "Development of High-Performance Titanium Alloys for Cryogenic Spacecraft Tanks",
    agency: "ISRO - Indian Space Research Organisation",
    amount: "₹ 2.10 Crores",
    duration: "2022 - 2025",
    investigator: "Prof. Indrani Sen & Prof. Rahul Mitra",
  },
  {
    title: "Computational Design of Functional 2D Heterostructures for Energy Conversion",
    agency: "Science and Engineering Research Board (SERB)",
    amount: "₹ 1.45 Crores",
    duration: "2023 - 2026",
    investigator: "Prof. Sankha Mukherjee",
  },
  {
    title: "Laser Cladding of Corrosion-Resistant High-Entropy Coatings on Turbine Blades",
    agency: "DRDO - Naval Research Board",
    amount: "₹ 1.78 Crores",
    duration: "2024 - 2027",
    investigator: "Prof. Jyotsna Dutta Majumdar",
  },
];

export const NOTABLE_PUBLICATIONS = [
  {
    title: "Microstructural evolution and mechanical properties of spark plasma sintered Mo-Si-B alloys",
    authors: "R. Mitra, et al.",
    journal: "Acta Materialia",
    year: 2023,
    citations: "48+",
  },
  {
    title: "Direct reduction of hematite pellets using hydrogen in a shaft furnace: Kinetics and reaction modeling",
    authors: "G. G. Roy, et al.",
    journal: "Metallurgical and Materials Transactions B",
    year: 2024,
    citations: "32+",
  },
  {
    title: "Phase transformation and strain-hardening behavior in high-entropy alloys during cold rolling",
    authors: "I. Sen, S. B. Singh, et al.",
    journal: "Materials Science and Engineering: A",
    year: 2024,
    citations: "26+",
  },
];

