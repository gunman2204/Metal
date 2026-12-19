import {
  ApprovalStatus,
  AuthRole,
  BookingStatus,
  CourseLevel,
  FacilityCategory,
  ImpactArea,
  MediaCategory,
  MediaType,
  NewsType,
  PersonRole,
  PhotoSource,
  Prisma,
  PrismaClient,
  ProgramLevel,
  RoomType,
  StudentProgram,
} from "@prisma/client";
import { FACULTY_DATA } from "../src/content/faculty";
import { STUDENT_SEED_DATA } from "../src/content/students";
import { INITIAL_ROOMS } from "../src/content/rooms";
import { FACILITIES_DATA } from "../src/content/facilities";
import { RESEARCH_PILLARS, SPONSORED_PROJECTS, NOTABLE_PUBLICATIONS } from "../src/content/research";
import { SITE_CONFIG } from "../src/config/site";
import { HOMEPAGE_SECTIONS } from "../src/config/homepage";
import { ACADEMIC_PROGRAMS, CORE_COURSES } from "../src/content/academics";
import { NEWS_DATA } from "../src/content/news";
import { ALUMNI_STORIES } from "../src/content/alumni";
import { MEDIA_DATA } from "../src/content/media";

const prisma = new PrismaClient();

function mapPersonRole(role: string): PersonRole {
  switch (role.toLowerCase()) {
    case "scholar":
      return PersonRole.SCHOLAR;
    case "staff":
      return PersonRole.STAFF;
    default:
      return PersonRole.FACULTY;
  }
}

function mapFacilityCategory(category: string): FacilityCategory {
  switch (category) {
    case "Mechanical Testing":
      return FacilityCategory.MECHANICAL_TESTING;
    case "Processing & Synthesis":
      return FacilityCategory.PROCESSING_SYNTHESIS;
    case "Computation":
      return FacilityCategory.COMPUTATION;
    default:
      return FacilityCategory.CHARACTERIZATION;
  }
}

function mapProgramLevel(level: string): ProgramLevel {
  switch (level) {
    case "Postgraduate":
      return ProgramLevel.POSTGRADUATE;
    case "Doctoral":
      return ProgramLevel.DOCTORAL;
    default:
      return ProgramLevel.UNDERGRADUATE;
  }
}

function mapImpactArea(area: string): ImpactArea {
  switch (area) {
    case "Academic Pioneering":
      return ImpactArea.ACADEMIC_PIONEERING;
    case "Research Breakthrough":
      return ImpactArea.RESEARCH_BREAKTHROUGH;
    default:
      return ImpactArea.INDUSTRY_LEADERSHIP;
  }
}

function mapNewsType(type: string): NewsType {
  switch (type) {
    case "EVENT":
      return NewsType.EVENT;
    case "ACHIEVEMENT":
      return NewsType.ACHIEVEMENT;
    default:
      return NewsType.NEWS;
  }
}

function mapMediaCategory(category: string): MediaCategory {
  switch (category) {
    case "research":
      return MediaCategory.RESEARCH;
    case "campus":
      return MediaCategory.CAMPUS;
    default:
      return MediaCategory.TOUR;
  }
}

function parseDisplayDate(dateStr: string): Date {
  const cleaned = dateStr.replace(/[–—]\d+/g, "");
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? new Date() : new Date(parsed);
}

async function main() {
  console.log("Seeding Neon Postgres via Prisma...");

  // 1. Seed Laboratory Facilities first so FacultyLaboratory can link when names match
  const facilityByName = new Map<string, string>();
  for (let i = 0; i < FACILITIES_DATA.length; i++) {
    const f = FACILITIES_DATA[i];
    const saved = await prisma.laboratoryFacility.upsert({
      where: { slug: f.slug },
      update: {
        name: f.name,
        category: mapFacilityCategory(f.category),
        description: f.description,
        facultyInCharge: f.facultyInCharge,
        location: f.location,
        image: f.image,
        bookingPolicy: f.bookingPolicy ?? null,
        sortOrder: i,
        keyEquipment: {
          deleteMany: {},
          create: f.keyEquipment.map((eq, idx) => ({
            name: eq,
            sortOrder: idx,
          })),
        },
      },
      create: {
        id: f.id,
        slug: f.slug,
        name: f.name,
        category: mapFacilityCategory(f.category),
        description: f.description,
        facultyInCharge: f.facultyInCharge,
        location: f.location,
        image: f.image,
        bookingPolicy: f.bookingPolicy ?? null,
        sortOrder: i,
        keyEquipment: {
          create: f.keyEquipment.map((eq, idx) => ({
            name: eq,
            sortOrder: idx,
          })),
        },
      },
    });
    facilityByName.set(saved.name.toLowerCase(), saved.id);
  }

  // 2. Seed Faculty Members (preserving any uploaded Cloudinary/local photos)
  const existingFaculty = await prisma.facultyMember.findMany({
    select: { slug: true, image: true, posterImage: true },
  });
  const existingMediaBySlug = new Map(
    existingFaculty.map((f) => [f.slug, f])
  );
  const facultyByName = new Map<string, string>();
  const facultyBySlug = new Map<string, string>();
  for (let i = 0; i < FACULTY_DATA.length; i++) {
    const m = FACULTY_DATA[i];
    const prevMedia = existingMediaBySlug.get(m.slug);
    const preserveImage =
      prevMedia?.image &&
      (prevMedia.image.includes("res.cloudinary.com") ||
        prevMedia.image.startsWith("/api/media/uploads/"))
        ? prevMedia.image
        : m.image;
    const preservePoster = prevMedia?.posterImage || m.posterImage || null;

    const saved = await prisma.facultyMember.upsert({
      where: { slug: m.slug },
      update: {
        name: m.name,
        designation: m.designation,
        role: mapPersonRole(m.role),
        email: m.email,
        phone: m.phone ?? null,
        office: m.office ?? null,
        image: preserveImage,
        posterImage: preservePoster,
        profileUrl: m.profileUrl ?? null,
        linkedinId: m.linkedinId ?? null,
        socialLinks: (m.socialLinks ?? {}) as Prisma.InputJsonValue,
        sortOrder: i,
        education: {
          deleteMany: {},
          create: m.education.map((deg, idx) => ({
            degree: deg,
            sortOrder: idx,
          })),
        },
        researchInterests: {
          deleteMany: {},
          create: m.researchInterests.map((topic, idx) => ({
            topic,
            sortOrder: idx,
          })),
        },
        areasOfSpecialization: {
          deleteMany: {},
          create: m.areasOfSpecialization.map((area, idx) => ({
            area,
            sortOrder: idx,
          })),
        },
        selectedPublications: {
          deleteMany: {},
          create: (m.selectedPublications ?? []).map((pub, idx) => ({
            title: pub.title,
            journal: pub.journal,
            year: pub.year,
            doi: pub.doi ?? null,
            sortOrder: idx,
          })),
        },
        coursesTaught: {
          deleteMany: {},
          create: (m.coursesTaught ?? []).map((title, idx) => ({
            title,
            sortOrder: idx,
          })),
        },
        laboratories: {
          deleteMany: {},
          create: (m.laboratories ?? []).map((labName, idx) => ({
            name: labName,
            facilityId: facilityByName.get(labName.toLowerCase()) ?? null,
            sortOrder: idx,
          })),
        },
      },
      create: {
        id: m.id,
        slug: m.slug,
        name: m.name,
        designation: m.designation,
        role: mapPersonRole(m.role),
        email: m.email,
        phone: m.phone ?? null,
        office: m.office ?? null,
        image: m.image,
        posterImage: m.posterImage ?? null,
        profileUrl: m.profileUrl ?? null,
        linkedinId: m.linkedinId ?? null,
        socialLinks: (m.socialLinks ?? {}) as Prisma.InputJsonValue,
        sortOrder: i,
        education: {
          create: m.education.map((deg, idx) => ({
            degree: deg,
            sortOrder: idx,
          })),
        },
        researchInterests: {
          create: m.researchInterests.map((topic, idx) => ({
            topic,
            sortOrder: idx,
          })),
        },
        areasOfSpecialization: {
          create: m.areasOfSpecialization.map((area, idx) => ({
            area,
            sortOrder: idx,
          })),
        },
        selectedPublications: {
          create: (m.selectedPublications ?? []).map((pub, idx) => ({
            title: pub.title,
            journal: pub.journal,
            year: pub.year,
            doi: pub.doi ?? null,
            sortOrder: idx,
          })),
        },
        coursesTaught: {
          create: (m.coursesTaught ?? []).map((title, idx) => ({
            title,
            sortOrder: idx,
          })),
        },
        laboratories: {
          create: (m.laboratories ?? []).map((labName, idx) => ({
            name: labName,
            facilityId: facilityByName.get(labName.toLowerCase()) ?? null,
            sortOrder: idx,
          })),
        },
      },
    });
    facultyByName.set(saved.name.toLowerCase(), saved.id);
    facultyBySlug.set(saved.slug, saved.id);
  }

  // 3. Seed Research Pillars
  for (let i = 0; i < RESEARCH_PILLARS.length; i++) {
    const r = RESEARCH_PILLARS[i];
    await prisma.researchArea.upsert({
      where: { slug: r.slug },
      update: {
        number: r.number,
        title: r.title,
        tagline: r.tagline,
        description: r.description,
        image: r.image,
        sortOrder: i,
        topics: {
          deleteMany: {},
          create: r.topics.map((t, idx) => ({ title: t, sortOrder: idx })),
        },
        highlightedProjects: {
          deleteMany: {},
          create: (r.highlightedProjects ?? []).map((p, idx) => ({
            title: p,
            sortOrder: idx,
          })),
        },
        leadFaculty: {
          deleteMany: {},
          create: r.leadFaculty.map((name, idx) => ({
            facultyName: name,
            facultyId: facultyByName.get(name.toLowerCase()) ?? null,
            sortOrder: idx,
          })),
        },
      },
      create: {
        id: r.id,
        slug: r.slug,
        number: r.number,
        title: r.title,
        tagline: r.tagline,
        description: r.description,
        image: r.image,
        sortOrder: i,
        topics: {
          create: r.topics.map((t, idx) => ({ title: t, sortOrder: idx })),
        },
        highlightedProjects: {
          create: (r.highlightedProjects ?? []).map((p, idx) => ({
            title: p,
            sortOrder: idx,
          })),
        },
        leadFaculty: {
          create: r.leadFaculty.map((name, idx) => ({
            facultyName: name,
            facultyId: facultyByName.get(name.toLowerCase()) ?? null,
            sortOrder: idx,
          })),
        },
      },
    });
  }

  // 4. Seed Academic Programs
  for (let i = 0; i < ACADEMIC_PROGRAMS.length; i++) {
    const p = ACADEMIC_PROGRAMS[i];
    await prisma.academicProgram.upsert({
      where: { slug: p.slug },
      update: {
        code: p.code,
        title: p.title,
        level: mapProgramLevel(p.level),
        duration: p.duration,
        degree: p.degree,
        description: p.description,
        eligibility: p.eligibility,
        admissionPathway: p.admissionPathway,
        sortOrder: i,
        curriculumHighlights: {
          deleteMany: {},
          create: p.curriculumHighlights.map((h, idx) => ({
            title: h,
            sortOrder: idx,
          })),
        },
      },
      create: {
        id: p.id,
        slug: p.slug,
        code: p.code,
        title: p.title,
        level: mapProgramLevel(p.level),
        duration: p.duration,
        degree: p.degree,
        description: p.description,
        eligibility: p.eligibility,
        admissionPathway: p.admissionPathway,
        sortOrder: i,
        curriculumHighlights: {
          create: p.curriculumHighlights.map((h, idx) => ({
            title: h,
            sortOrder: idx,
          })),
        },
      },
    });
  }

  // 5. Seed Courses
  for (let i = 0; i < CORE_COURSES.length; i++) {
    const c = CORE_COURSES[i];
    await prisma.course.upsert({
      where: { code: c.code },
      update: {
        title: c.title,
        credits: c.credits,
        level: c.level === "PG" ? CourseLevel.PG : CourseLevel.UG,
        semester: c.semester,
        description: c.description,
        sortOrder: i,
      },
      create: {
        code: c.code,
        title: c.title,
        credits: c.credits,
        level: c.level === "PG" ? CourseLevel.PG : CourseLevel.UG,
        semester: c.semester,
        description: c.description,
        sortOrder: i,
      },
    });
  }

  // 6. Seed News & Events
  for (const n of NEWS_DATA) {
    await prisma.newsItem.upsert({
      where: { slug: n.slug },
      update: {
        type: mapNewsType(n.type),
        title: n.title,
        date: n.date,
        publishedAt: parseDisplayDate(n.date),
        speakerOrAuthor: n.speakerOrAuthor ?? null,
        location: n.location ?? null,
        summary: n.summary,
        link: n.link ?? null,
        featured: Boolean(n.featured),
        content: {
          deleteMany: {},
          create: (n.content ?? []).map((body, idx) => ({
            body,
            sortOrder: idx,
          })),
        },
      },
      create: {
        id: n.id,
        slug: n.slug,
        type: mapNewsType(n.type),
        title: n.title,
        date: n.date,
        publishedAt: parseDisplayDate(n.date),
        speakerOrAuthor: n.speakerOrAuthor ?? null,
        location: n.location ?? null,
        summary: n.summary,
        link: n.link ?? null,
        featured: Boolean(n.featured),
        content: {
          create: (n.content ?? []).map((body, idx) => ({
            body,
            sortOrder: idx,
          })),
        },
      },
    });
  }

  // 7. Seed Alumni Stories
  for (let i = 0; i < ALUMNI_STORIES.length; i++) {
    const a = ALUMNI_STORIES[i];
    await prisma.alumniStory.upsert({
      where: { id: a.id },
      update: {
        name: a.name,
        batch: a.batch,
        currentRole: a.currentRole,
        organization: a.organization,
        quote: a.quote,
        story: a.story,
        image: a.image,
        impactArea: mapImpactArea(a.impactArea),
        sortOrder: i,
      },
      create: {
        id: a.id,
        name: a.name,
        batch: a.batch,
        currentRole: a.currentRole,
        organization: a.organization,
        quote: a.quote,
        story: a.story,
        image: a.image,
        impactArea: mapImpactArea(a.impactArea),
        sortOrder: i,
      },
    });
  }

  // 8. Seed Media Items
  for (let i = 0; i < MEDIA_DATA.length; i++) {
    const m = MEDIA_DATA[i];
    await prisma.mediaItem.upsert({
      where: { id: m.id },
      update: {
        title: m.title,
        type: m.type === "image" ? MediaType.IMAGE : MediaType.VIDEO,
        src: m.src,
        poster: m.poster ?? null,
        youtubeId: m.youtubeId ?? null,
        caption: m.caption ?? null,
        category: mapMediaCategory(m.category),
        sortOrder: i,
      },
      create: {
        id: m.id,
        title: m.title,
        type: m.type === "image" ? MediaType.IMAGE : MediaType.VIDEO,
        src: m.src,
        poster: m.poster ?? null,
        youtubeId: m.youtubeId ?? null,
        caption: m.caption ?? null,
        category: mapMediaCategory(m.category),
        sortOrder: i,
      },
    });
  }

  // 9. Seed Sponsored Projects
  for (let i = 0; i < SPONSORED_PROJECTS.length; i++) {
    const p = SPONSORED_PROJECTS[i];
    await prisma.sponsoredProject.upsert({
      where: { title: p.title },
      update: {
        agency: p.agency,
        amount: p.amount,
        duration: p.duration,
        investigator: p.investigator,
        sortOrder: i,
      },
      create: {
        title: p.title,
        agency: p.agency,
        amount: p.amount,
        duration: p.duration,
        investigator: p.investigator,
        sortOrder: i,
      },
    });
  }

  // 10. Seed Notable Publications
  for (let i = 0; i < NOTABLE_PUBLICATIONS.length; i++) {
    const pub = NOTABLE_PUBLICATIONS[i];
    await prisma.notablePublication.upsert({
      where: { title: pub.title },
      update: {
        authors: pub.authors,
        journal: pub.journal,
        year: pub.year,
        citations: pub.citations ?? null,
        sortOrder: i,
      },
      create: {
        title: pub.title,
        authors: pub.authors,
        journal: pub.journal,
        year: pub.year,
        citations: pub.citations ?? null,
        sortOrder: i,
      },
    });
  }

  // 11. Seed Site Settings (preserve custom uploaded settings on re-seed)
  await prisma.siteSetting.upsert({
    where: { key: "site_config" },
    update: {},
    create: {
      key: "site_config",
      value: {
        name: SITE_CONFIG.name,
        shortName: SITE_CONFIG.shortName,
        email: SITE_CONFIG.contact.email,
        hodEmail: SITE_CONFIG.contact.hodEmail,
        phone: SITE_CONFIG.contact.phone,
        heroHeadline: "Materials that define the future.",
        heroSubtitle:
          "Advancing the science, engineering, and discovery of metals, alloys, and futuristic materials since 1954.",
        heroImage: "/media/hero-molten.jpg",
        facilitiesBannerImage: "/media/facilities-advanced.jpg",
        legacyImage: "/media/legacy-foundry.jpg",
        aboutHeroImage: "/media/building_image.jpeg",
        spotlightImage: "/media/research-spotlight.jpg",
      },
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "homepage_sections" },
    update: {},
    create: {
      key: "homepage_sections",
      value: HOMEPAGE_SECTIONS as unknown as Prisma.InputJsonValue,
    },
  });

  // 12. Seed Students & Research Scholars across cohorts
  for (let i = 0; i < STUDENT_SEED_DATA.length; i++) {
    const s = STUDENT_SEED_DATA[i];
    const supervisorId = s.supervisorSlug
      ? facultyBySlug.get(s.supervisorSlug) ?? null
      : null;
    const isPublic = s.programType === "PHD_SCHOLAR" && s.isPublished;

    await prisma.student.upsert({
      where: { rollNumber: s.rollNumber },
      update: {
        name: s.name,
        email: s.email,
        programType: s.programType as StudentProgram,
        batchYear: s.batchYear,
        hallOfResidence: s.hallOfResidence ?? null,
        fellowshipType: s.fellowshipType ?? null,
        researchTopic: s.researchTopic ?? null,
        thesisTitle: s.thesisTitle ?? null,
        bio: s.bio ?? null,
        skillsOrInterests: s.skillsOrInterests,
        image: s.image,
        posterImage: s.posterImage ?? null,
        photoSource: PhotoSource.EXTERNAL,
        socialLinks: (s.socialLinks ?? {}) as Prisma.InputJsonValue,
        supervisorId,
        isPublished: isPublic,
        approvalStatus: ApprovalStatus.APPROVED,
        sortOrder: i,
      },
      create: {
        rollNumber: s.rollNumber,
        name: s.name,
        email: s.email,
        programType: s.programType as StudentProgram,
        batchYear: s.batchYear,
        hallOfResidence: s.hallOfResidence ?? null,
        fellowshipType: s.fellowshipType ?? null,
        researchTopic: s.researchTopic ?? null,
        thesisTitle: s.thesisTitle ?? null,
        bio: s.bio ?? null,
        skillsOrInterests: s.skillsOrInterests,
        image: s.image,
        posterImage: s.posterImage ?? null,
        photoSource: PhotoSource.EXTERNAL,
        socialLinks: (s.socialLinks ?? {}) as Prisma.InputJsonValue,
        supervisorId,
        isPublished: isPublic,
        approvalStatus: ApprovalStatus.APPROVED,
        sortOrder: i,
      },
    });
  }

  // 13. Provision FacultyAccount logins for all seeded FACULTY profiles
  const allFaculty = await prisma.facultyMember.findMany({
    where: { role: PersonRole.FACULTY },
    select: { id: true, email: true },
  });
  for (const f of allFaculty) {
    const cleanEmail = f.email.trim().toLowerCase();
    if (!cleanEmail) continue;
    const existingAccount = await prisma.facultyAccount.findFirst({
      where: {
        OR: [{ facultyMemberId: f.id }, { email: cleanEmail }],
      },
    });
    if (existingAccount) {
      await prisma.facultyAccount.update({
        where: { id: existingAccount.id },
        data: {
          email: cleanEmail,
          facultyMemberId: f.id,
        },
      });
    } else {
      await prisma.facultyAccount.create({
        data: {
          email: cleanEmail,
          role: AuthRole.FACULTY,
          facultyMemberId: f.id,
          isActive: true,
        },
      });
    }
  }

  // 14. Seed default Student Intake Forms
  await prisma.studentIntakeForm.upsert({
    where: { token: "mme-phd-scholars-intake" },
    update: {},
    create: {
      token: "mme-phd-scholars-intake",
      title: "Ph.D. Research Scholars Profile Collection",
      description:
        "Submit your doctoral research topic, portrait photo, cover banner, and Google Scholar / ORCID / LinkedIn handles.",
      issuedByRole: AuthRole.ADMIN,
      allowedPrograms: [StudentProgram.PHD_SCHOLAR],
      requireKgpEmail: true,
      autoApprove: false,
      isActive: true,
    },
  });

  await prisma.studentIntakeForm.upsert({
    where: { token: "mme-student-directory-2026" },
    update: {},
    create: {
      token: "mme-student-directory-2026",
      title: "Department Student Directory Form (UG / PG / Dual Degree / 5-Year)",
      description:
        "Submit your academic batch details for the internal department records.",
      issuedByRole: AuthRole.ADMIN,
      allowedPrograms: [
        StudentProgram.UG,
        StudentProgram.PG,
        StudentProgram.FIVE_YEAR,
        StudentProgram.DUAL_DEGREE,
      ],
      defaultBatchYear: "2026",
      requireKgpEmail: true,
      autoApprove: false,
      isActive: true,
    },
  });

  // 14. Seed Department Rooms & Initial Calendar Bookings
  const roomIdByCode = new Map<string, string>();
  for (const r of INITIAL_ROOMS) {
    const upsertedRoom = await prisma.room.upsert({
      where: { code: r.code },
      update: {
        name: r.name,
        building: r.building,
        floor: r.floor,
        capacity: r.capacity,
        roomType: r.roomType as RoomType,
        amenities: r.amenities,
        description: r.description,
        image: r.image ?? null,
        requiresApproval: r.requiresApproval,
        isActive: r.isActive,
        sortOrder: r.sortOrder,
      },
      create: {
        code: r.code,
        name: r.name,
        building: r.building,
        floor: r.floor,
        capacity: r.capacity,
        roomType: r.roomType as RoomType,
        amenities: r.amenities,
        description: r.description,
        image: r.image ?? null,
        requiresApproval: r.requiresApproval,
        isActive: r.isActive,
        sortOrder: r.sortOrder,
      },
    });
    roomIdByCode.set(r.code, upsertedRoom.id);
  }

  const existingBookingCount = await prisma.roomBooking.count();
  if (existingBookingCount === 0) {
    const formatDateOffset = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const sbsId = facultyBySlug.get("shiv-brat-singh") ?? null;
    const indraniId = facultyBySlug.get("indrani-sen") ?? null;
    const sankhaId = facultyBySlug.get("sankha-mukherjee") ?? null;

    const sh1Id = roomIdByCode.get("MME-SH1");
    const cr101Id = roomIdByCode.get("MME-CR101");
    const confId = roomIdByCode.get("MME-CONF");
    const sem2Id = roomIdByCode.get("MME-SEM2");

    const sampleBookings = [
      sh1Id
        ? {
            roomId: sh1Id,
            facultyId: sbsId,
            bookedByEmail: "sbs22@metal.iitkgp.ac.in",
            bookedByName: "Prof. Shiv Brat Singh",
            bookedByRole: AuthRole.FACULTY,
            title: "Department Research Colloquium: High-Entropy Steels",
            purposeCategory: "SEMINAR",
            bookingDate: formatDateOffset(0),
            startTime: "11:00",
            endTime: "12:30",
            attendeesCount: 85,
            notes: "Dual projector & collar microphone setup requested.",
            status: BookingStatus.CONFIRMED,
          }
        : null,
      cr101Id
        ? {
            roomId: cr101Id,
            facultyId: indraniId,
            bookedByEmail: "indrani.sen@metal.iitkgp.ac.in",
            bookedByName: "Prof. Indrani Sen",
            bookedByRole: AuthRole.FACULTY,
            title: "MT3001 Mechanical Behaviour of Materials — Lecture",
            purposeCategory: "LECTURE",
            bookingDate: formatDateOffset(0),
            startTime: "14:00",
            endTime: "15:30",
            attendeesCount: 64,
            status: BookingStatus.CONFIRMED,
          }
        : null,
      sh1Id
        ? {
            roomId: sh1Id,
            facultyId: sankhaId,
            bookedByEmail: "sankha@metal.iitkgp.ac.in",
            bookedByName: "Prof. Sankha Mukherjee",
            bookedByRole: AuthRole.FACULTY,
            title: "Ph.D. Open Defense: Atomistic Simulation of Ti-Al Alloys",
            purposeCategory: "THESIS_DEFENSE",
            bookingDate: formatDateOffset(1),
            startTime: "15:00",
            endTime: "17:00",
            attendeesCount: 50,
            notes: "External examiner joining via hybrid conferencing.",
            status: BookingStatus.PENDING,
          }
        : null,
      confId
        ? {
            roomId: confId,
            facultyId: null,
            bookedByEmail: "admin@metal.iitkgp.ac.in",
            bookedByName: "Department Administrator",
            bookedByRole: AuthRole.ADMIN,
            title: "Department Faculty Board (DFB) Monthly Review",
            purposeCategory: "MEETING",
            bookingDate: formatDateOffset(2),
            startTime: "16:00",
            endTime: "17:30",
            attendeesCount: 20,
            status: BookingStatus.CONFIRMED,
          }
        : null,
      sem2Id
        ? {
            roomId: sem2Id,
            facultyId: indraniId,
            bookedByEmail: "indrani.sen@metal.iitkgp.ac.in",
            bookedByName: "Prof. Indrani Sen",
            bookedByRole: AuthRole.FACULTY,
            title: "EBSD & Fatigue Group Weekly Review",
            purposeCategory: "MEETING",
            bookingDate: formatDateOffset(1),
            startTime: "10:00",
            endTime: "11:30",
            attendeesCount: 14,
            status: BookingStatus.CONFIRMED,
          }
        : null,
    ].filter((b): b is NonNullable<typeof b> => b !== null);

    if (sampleBookings.length > 0) {
      await prisma.roomBooking.createMany({ data: sampleBookings });
    }
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
