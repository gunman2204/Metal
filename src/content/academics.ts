import { AcademicProgram, Course } from "@/types";

export const ACADEMIC_PROGRAMS: AcademicProgram[] = [
  {
    id: "undergraduate",
    slug: "undergraduate",
    code: "01",
    title: "UNDERGRADUATE",
    level: "Undergraduate",
    duration: "4 Years (8 Semesters)",
    degree: "Bachelor of Technology (B.Tech) in Metallurgical & Materials Engineering",
    description:
      "A comprehensive foundational and advanced curriculum covering thermodynamics, physical metallurgy, mechanical behavior, transport phenomena, characterization, and computational materials science.",
    admissionPathway: "Joint Entrance Examination (JEE Advanced)",
    eligibility: "Top rankers in JEE Advanced with 10+2 Science stream.",
    curriculumHighlights: [
      "Fundamentals of Materials Science and Engineering",
      "Metallurgical Thermodynamics and Kinetics",
      "Physical Metallurgy & Phase Transformations",
      "Mechanical Behavior, Fatigue & Fracture",
      "Materials Characterization by Electron & X-Ray Methods",
      "Hands-on Senior Capstone Research Project",
    ],
  },
  {
    id: "postgraduate",
    slug: "postgraduate",
    code: "02",
    title: "POSTGRADUATE",
    level: "Postgraduate",
    duration: "2 Years (4 Semesters)",
    degree: "Master of Technology (M.Tech) in Metallurgical & Materials Engineering",
    description:
      "Advanced learning and specialized research training designed for careers in R&D laboratories, aerospace, automotive, energy sectors, and advanced fabrication industries.",
    admissionPathway: "Graduate Aptitude Test in Engineering (GATE - MT / ME / PH / CH)",
    eligibility: "Bachelor's degree in Metallurgical / Mechanical / Materials / Chemical / Physics with valid GATE score.",
    curriculumHighlights: [
      "Advanced Physical Metallurgy & Alloy Design",
      "Computational Materials Science & Modelling",
      "Laser & Additive Processing of Advanced Materials",
      "Corrosion, Surface Engineering & Degradation",
      "One-Year Independent Thesis Research",
    ],
  },
  {
    id: "doctoral",
    slug: "doctoral",
    code: "03",
    title: "RESEARCH DEGREES",
    level: "Doctoral",
    duration: "4 - 5 Years",
    degree: "Doctor of Philosophy (Ph.D.) in Metallurgical & Materials Engineering",
    description:
      "Intensive doctoral research leading to original scholarly breakthroughs in experimental, theoretical, or computational materials engineering under faculty mentorship.",
    admissionPathway: "Departmental Written Test & Interview (GATE / CSIR-UGC NET / Institute Fellowship)",
    eligibility: "M.Tech / M.E. or exceptional B.Tech in relevant disciplines with high academic standing.",
    curriculumHighlights: [
      "Doctoral Coursework in Advanced Characterization & Physics of Solids",
      "Comprehensive Examination & State-of-the-Art Seminar",
      "Independent Research with Access to Central Research Facilities",
      "Publications in Premier Peer-Reviewed Journals & International Conferences",
      "Doctoral Dissertation Defense",
    ],
  },
];

export const CORE_COURSES: Course[] = [
  {
    code: "MT21101",
    title: "Introduction to Materials Science and Engineering",
    credits: "3-1-0 (4)",
    level: "UG",
    semester: "Autumn (3rd Semester)",
    description: "Atomic structure, crystal systems, point and line defects, diffusion, and phase diagrams.",
  },
  {
    code: "MT21102",
    title: "Metallurgical Thermodynamics and Kinetics",
    credits: "3-1-0 (4)",
    level: "UG",
    semester: "Spring (4th Semester)",
    description: "Laws of thermodynamics, free energy-composition curves, solution thermodynamics, Ellingham diagrams.",
  },
  {
    code: "MT31003",
    title: "Phase Transformations and Heat Treatment",
    credits: "3-0-0 (3)",
    level: "UG",
    semester: "Autumn (5th Semester)",
    description: "Nucleation and growth kinetics, spinodal decomposition, pearlite, bainite, and martensitic transformations.",
  },
  {
    code: "MT31005",
    title: "Mechanical Behavior of Materials",
    credits: "3-1-0 (4)",
    level: "UG",
    semester: "Autumn (5th Semester)",
    description: "Dislocation theory, plastic deformation, strengthening mechanisms, creep, fracture, and fatigue.",
  },
  {
    code: "MT60002",
    title: "Advanced Materials Characterization",
    credits: "3-0-0 (3)",
    level: "PG",
    semester: "Autumn (1st Semester)",
    description: "Transmission electron microscopy, diffraction contrast, high-resolution imaging, EDS, EBSD, and XPS.",
  },
  {
    code: "MT60004",
    title: "Computational Materials Engineering",
    credits: "3-0-0 (3)",
    level: "PG",
    semester: "Spring (2nd Semester)",
    description: "Density functional theory, molecular dynamics, phase-field simulations, and CALPHAD modeling.",
  },
];

