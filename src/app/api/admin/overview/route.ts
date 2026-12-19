import { NextRequest, NextResponse } from "next/server";
import {
  ApprovalStatus,
  BookingStatus,
  InquiryStatus,
  StudentProgram,
} from "@prisma/client";
import { isAdminRequest } from "@/lib/admin-auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { getStorageDriver } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured } from "@/lib/smtp";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      people,
      facilities,
      research,
      news,
      programs,
      courses,
      alumni,
      media,
      projects,
      publications,
      inquiriesTotal,
      inquiriesNew,
      studentsTotal,
      studentsPending,
      scholarsPublished,
      intakeForms,
      roomsCount,
      roomBookingsPending,
      recentInquiries,
    ] = await Promise.all([
      prisma.facultyMember.count(),
      prisma.laboratoryFacility.count(),
      prisma.researchArea.count(),
      prisma.newsItem.count(),
      prisma.academicProgram.count(),
      prisma.course.count(),
      prisma.alumniStory.count(),
      prisma.mediaItem.count(),
      prisma.sponsoredProject.count(),
      prisma.notablePublication.count(),
      prisma.contactInquiry.count(),
      prisma.contactInquiry.count({ where: { status: InquiryStatus.NEW } }),
      prisma.student.count(),
      prisma.student.count({ where: { approvalStatus: ApprovalStatus.PENDING_REVIEW } }),
      prisma.student.count({
        where: {
          programType: StudentProgram.PHD_SCHOLAR,
          approvalStatus: ApprovalStatus.APPROVED,
          isPublished: true,
        },
      }),
      prisma.studentIntakeForm.count({ where: { isActive: true } }),
      prisma.room.count({ where: { isActive: true } }),
      prisma.roomBooking.count({ where: { status: BookingStatus.PENDING } }),
      prisma.contactInquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          name: true,
          subject: true,
          category: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      counts: {
        people,
        facilities,
        research,
        news,
        programs,
        courses,
        alumni,
        media,
        projects,
        publications,
        inquiriesTotal,
        inquiriesNew,
        studentsTotal,
        studentsPending,
        scholarsPublished,
        intakeForms,
        roomsCount,
        roomBookingsPending,
      },
      recentInquiries,
      services: {
        database: true,
        cloudinary: isCloudinaryConfigured(),
        storageDriver: getStorageDriver(),
        smtp: isSmtpConfigured(),
      },
    });
  } catch (error) {
    console.error("Failed to fetch admin overview:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load overview" },
      { status: 500 }
    );
  }
}
