import "dotenv/config";
import { ApprovalStatus, PersonRole, PhotoSource, PrismaClient, StudentProgram } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Migrates legacy PersonRole.SCHOLAR rows in FacultyMember into the dedicated Student
 * (PHD_SCHOLAR) table and provisions default FacultyAccount links for FacultyMember rows.
 */
async function main() {
  const legacyScholars = await prisma.facultyMember.findMany({
    where: { role: PersonRole.SCHOLAR },
    include: {
      researchInterests: { orderBy: { sortOrder: "asc" } },
      areasOfSpecialization: { orderBy: { sortOrder: "asc" } },
    },
  });

  console.log(`Found ${legacyScholars.length} legacy SCHOLAR rows in FacultyMember.`);

  for (let i = 0; i < legacyScholars.length; i++) {
    const s = legacyScholars[i];
    const roll = `PHD-${s.slug.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10)}`;
    await prisma.student.upsert({
      where: { email: s.email },
      update: {
        name: s.name,
        programType: StudentProgram.PHD_SCHOLAR,
        researchTopic: s.researchInterests.map((r) => r.topic).join(", ") || null,
        skillsOrInterests: s.areasOfSpecialization.map((a) => a.area),
        image: s.image,
        posterImage: s.posterImage,
        isPublished: s.isPublished,
        approvalStatus: ApprovalStatus.APPROVED,
      },
      create: {
        rollNumber: roll,
        name: s.name,
        email: s.email,
        programType: StudentProgram.PHD_SCHOLAR,
        batchYear: String(new Date().getFullYear() - 2),
        researchTopic: s.researchInterests.map((r) => r.topic).join(", ") || null,
        bio: s.designation,
        skillsOrInterests: s.areasOfSpecialization.map((a) => a.area),
        image: s.image,
        posterImage: s.posterImage,
        photoSource: s.image.startsWith("/api/media/uploads/")
          ? PhotoSource.LOCAL
          : s.image.includes("res.cloudinary.com")
            ? PhotoSource.CLOUDINARY
            : PhotoSource.EXTERNAL,
        isPublished: s.isPublished,
        approvalStatus: ApprovalStatus.APPROVED,
        sortOrder: i,
      },
    });
  }

  // Provision FacultyAccount rows for existing FACULTY members
  const facultyRows = await prisma.facultyMember.findMany({
    where: { role: PersonRole.FACULTY },
    select: { id: true, email: true, name: true },
  });

  let provisioned = 0;
  for (const f of facultyRows) {
    const cleanEmail = f.email.trim().toLowerCase();
    if (!cleanEmail) continue;
    const existing = await prisma.facultyAccount.findFirst({
      where: {
        OR: [{ facultyMemberId: f.id }, { email: cleanEmail }],
      },
    });
    if (existing) {
      await prisma.facultyAccount.update({
        where: { id: existing.id },
        data: { email: cleanEmail, facultyMemberId: f.id },
      });
    } else {
      await prisma.facultyAccount.create({
        data: {
          email: cleanEmail,
          role: "FACULTY",
          facultyMemberId: f.id,
          isActive: true,
        },
      });
    }
    provisioned++;
  }

  console.log(`Provisioned/verified ${provisioned} FacultyAccount links.`);
}

main()
  .catch((err) => {
    console.error("Migration script failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
