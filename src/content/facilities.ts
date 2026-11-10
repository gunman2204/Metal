import { LaboratoryFacility } from "@/types";

export const FACILITIES_DATA: LaboratoryFacility[] = [
  {
    id: "electron-microscopy",
    slug: "electron-microscopy",
    name: "Advanced Electron Microscopy & XRD Facility",
    category: "Characterization",
    description:
      "A flagship facility offering atomic-resolution structural, crystallographic, and chemical characterization of metals, nanomaterials, and thin films.",
    keyEquipment: [
      "Field Emission Transmission Electron Microscope (FEG-TEM 200 kV)",
      "High-Resolution Field Emission Scanning Electron Microscope (FEG-SEM with EBSD and EDS)",
      "High-Resolution Powder X-Ray Diffractometer (XRD with temperature stage)",
      "Focused Ion Beam (FIB) Dual-Beam Sample Preparation System",
    ],
    facultyInCharge: "Prof. Rahul Mitra & Prof. Indrani Sen",
    location: "Central Characterization Complex, Ground Floor",
    image: "/media/facilities-advanced.jpg",
    bookingPolicy: "Available to departmental researchers and external academic/industrial users through CRF booking.",
  },
  {
    id: "thermo-mechanical",
    slug: "thermo-mechanical",
    name: "Thermo-Mechanical Physical Simulation Facility",
    category: "Mechanical Testing",
    description:
      "Houses the premier Gleeble 3800 system capable of dynamic hot-rolling, continuous casting, dynamic recrystallization, and HAZ welding simulations.",
    keyEquipment: [
      "Gleeble 3800 Thermo-Mechanical Simulator (Hydraulic 10-ton capability)",
      "Quenching and Deformation Dilatometers (DIL 805A)",
      "High-Temperature Compression and Tensile Units (up to 1600°C)",
    ],
    facultyInCharge: "Prof. Shiv Brat Singh",
    location: "Physical Simulation Hall, Room M-102",
    image: "/media/facilities-advanced.jpg",
    bookingPolicy: "Scheduled via faculty-in-charge after project review.",
  },
  {
    id: "small-scale-mechanics",
    slug: "small-scale-mechanics",
    name: "Small-Scale Mechanics & Nanoindentation Laboratory",
    category: "Mechanical Testing",
    description:
      "Pioneering micromechanical evaluation of localized phases, thin film adhesion, nano-hardness, micropillar compression, and high-cycle micro-fatigue.",
    keyEquipment: [
      "Keysight G200 Nanoindenter with Continuous Stiffness Measurement (CSM)",
      "High-Temperature Nanoindentation Stage (up to 800°C)",
      "MTS Bionix Servohydraulic Fatigue & Tensile Testing System (100 kN)",
      "In-situ SEM Tensile and Compression Stage",
    ],
    facultyInCharge: "Prof. Indrani Sen",
    location: "Mechanics Wing, Room M-108",
    image: "/media/microstructure-sem.jpg",
  },
  {
    id: "laser-processing",
    slug: "laser-processing",
    name: "Laser Processing & Additive Manufacturing Facility",
    category: "Processing & Synthesis",
    description:
      "Comprehensive research laboratory focused on laser cladding, surface modification, selective laser melting, and additive synthesis of functional alloys.",
    keyEquipment: [
      "2.5 kW High-Power Continuous Wave Diode Laser System",
      "Laser Cladding Multi-Axis CNC Workstation with Co-axial Powder Feeders",
      "Custom Laser Powder Bed Fusion (PBF) Additive Manufacturing Unit",
      "Surface Profilometry and Confocal Optical Microscopes",
    ],
    facultyInCharge: "Prof. Jyotsna Dutta Majumdar",
    location: "Laser Hall, Advanced Materials Block",
    image: "/media/facilities-advanced.jpg",
  },
  {
    id: "melting-casting",
    slug: "melting-casting",
    name: "Melting, Casting & Solidification Laboratory",
    category: "Processing & Synthesis",
    description:
      "Synthesis of high-purity master alloys, superalloys, and magnesium-aluminum composites under controlled atmospheres and vacuum conditions.",
    keyEquipment: [
      "Vacuum Induction Melting (VIM) Furnace (5 kg capacity)",
      "Vacuum Arc Remelting (VAR) System",
      "High-Temperature Directional Solidification Bridgman Furnace",
      "Ultrasonic Melt Treatment and Degassing Unit",
    ],
    facultyInCharge: "Prof. Karabi Das & Prof. Gour Gopal Roy",
    location: "Heavy Foundry & Solidification Bay",
    image: "/media/legacy-foundry.jpg",
  },
  {
    id: "computational-materials",
    slug: "computational-materials",
    name: "Computational Materials & Multi-Scale Modelling Lab",
    category: "Computation",
    description:
      "High-performance cluster computing facility for ab-initio DFT, molecular dynamics, phase-field simulations, and finite-element modeling.",
    keyEquipment: [
      "High-Performance Linux Compute Cluster (128 cores, 512 GB RAM)",
      "GPU Acceleration Nodes (NVIDIA A100 / RTX 4090)",
      "Software Suites: VASP, Quantum ESPRESSO, LAMMPS, Thermo-Calc & DICTRA, ABAQUS",
    ],
    facultyInCharge: "Prof. Sankha Mukherjee & Prof. Shiv Brat Singh",
    location: "Computation Hub, Room M-314",
    image: "/media/ebsd-orientation.jpg",
  },
];

