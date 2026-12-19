import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cleanupOrphanedCloudinaryImages } from "@/lib/cloudinary-cleanup";
import type {
  AuthSession,
  BookingStatusCode,
  RoomBookingItem,
  RoomItem,
  RoomTypeCode,
} from "@/types";

const VALID_ROOM_TYPES = new Set<RoomTypeCode>([
  "SEMINAR_HALL",
  "CLASSROOM",
  "CONFERENCE_ROOM",
  "MEETING_ROOM",
  "LAB_DISCUSSION",
]);

const VALID_BOOKING_STATUSES = new Set<BookingStatusCode>([
  "CONFIRMED",
  "PENDING",
  "CANCELLED",
  "REJECTED",
]);

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function normalizeRoomType(raw: unknown): RoomTypeCode {
  if (typeof raw === "string") {
    const upper = raw.trim().toUpperCase() as RoomTypeCode;
    if (VALID_ROOM_TYPES.has(upper)) return upper;
  }
  return "CLASSROOM";
}

export function normalizeBookingStatus(raw: unknown): BookingStatusCode {
  if (typeof raw === "string") {
    const upper = raw.trim().toUpperCase() as BookingStatusCode;
    if (VALID_BOOKING_STATUSES.has(upper)) return upper;
  }
  return "CONFIRMED";
}

export function parseAmenities(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function isValidDateStr(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidTimeStr(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function mapRoom(row: {
  id: string;
  code: string;
  name: string;
  building: string;
  floor: string | null;
  capacity: number;
  roomType: RoomTypeCode;
  amenities: string[];
  description: string | null;
  image: string | null;
  requiresApproval: boolean;
  isActive: boolean;
  sortOrder: number;
}): RoomItem {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    building: row.building,
    floor: row.floor ?? undefined,
    capacity: row.capacity,
    roomType: row.roomType,
    amenities: row.amenities,
    description: row.description ?? undefined,
    image: row.image ?? undefined,
    requiresApproval: row.requiresApproval,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
  };
}

function isBookingOwner(
  booking: {
    facultyId: string | null;
    bookedByEmail: string;
    bookedByRole: "ADMIN" | "FACULTY";
  },
  session: AuthSession | null
): boolean {
  if (!session) return false;
  if (session.role === "ADMIN") {
    return booking.bookedByRole === "ADMIN";
  }
  if (session.facultyId && booking.facultyId === session.facultyId) {
    return true;
  }
  if (
    session.email &&
    booking.bookedByEmail.toLowerCase() === session.email.toLowerCase()
  ) {
    return true;
  }
  return false;
}

function mapBooking(
  row: {
    id: string;
    roomId: string;
    facultyId: string | null;
    bookedByEmail: string;
    bookedByName: string;
    bookedByRole: "ADMIN" | "FACULTY";
    title: string;
    purposeCategory: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    attendeesCount: number | null;
    notes: string | null;
    status: BookingStatusCode;
    createdAt: Date;
    room?: { code: string; name: string } | null;
  },
  session: AuthSession | null
): RoomBookingItem {
  const canSeePrivate = session !== null;
  return {
    id: row.id,
    roomId: row.roomId,
    roomCode: row.room?.code,
    roomName: row.room?.name,
    facultyId: canSeePrivate ? (row.facultyId ?? undefined) : undefined,
    bookedByEmail: canSeePrivate ? row.bookedByEmail : undefined,
    bookedByName: row.bookedByName,
    bookedByRole: row.bookedByRole,
    title: row.title,
    purposeCategory: row.purposeCategory,
    bookingDate: row.bookingDate,
    startTime: row.startTime,
    endTime: row.endTime,
    attendeesCount: row.attendeesCount ?? undefined,
    notes: canSeePrivate ? (row.notes ?? undefined) : undefined,
    status: row.status,
    isMine: isBookingOwner(row, session),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listRooms(includeInactive = false): Promise<RoomItem[]> {
  try {
    const rows = await prisma.room.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
    });
    return rows.map(mapRoom);
  } catch (error) {
    console.warn("listRooms fallback empty:", error);
    return [];
  }
}

export async function createOrUpdateRoom(
  input: Record<string, unknown>,
  existingId?: string
): Promise<RoomItem> {
  const code = typeof input.code === "string" ? input.code.trim() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (!code || !name) {
    throw new ServiceError("Room code and name are required.", 400);
  }

  const capacityNum = Number(input.capacity ?? 30);
  if (!Number.isFinite(capacityNum) || capacityNum < 1 || capacityNum > 2000) {
    throw new ServiceError("Capacity must be between 1 and 2000.", 400);
  }

  const sortOrderNum = Number(input.sortOrder ?? 0);
  const data = {
    code,
    name,
    building:
      typeof input.building === "string" && input.building.trim()
        ? input.building.trim()
        : "MME Main Building",
    floor:
      typeof input.floor === "string" && input.floor.trim()
        ? input.floor.trim()
        : null,
    capacity: Math.round(capacityNum),
    roomType: normalizeRoomType(input.roomType),
    amenities: parseAmenities(input.amenities),
    description:
      typeof input.description === "string" && input.description.trim()
        ? input.description.trim()
        : null,
    image:
      typeof input.image === "string" && input.image.trim()
        ? input.image.trim()
        : null,
    requiresApproval: Boolean(input.requiresApproval),
    isActive: input.isActive === undefined ? true : Boolean(input.isActive),
    sortOrder: Number.isFinite(sortOrderNum) ? Math.round(sortOrderNum) : 0,
  };

  try {
    if (existingId) {
      const prev = await prisma.room.findUnique({ where: { id: existingId } });
      if (!prev) {
        throw new ServiceError("Room not found.", 404);
      }
      const updated = await prisma.room.update({
        where: { id: existingId },
        data,
      });
      if (prev.image && prev.image !== updated.image) {
        await cleanupOrphanedCloudinaryImages([prev.image]);
      }
      revalidatePath("/rooms");
      revalidatePath("/admin");
      return mapRoom(updated);
    }

    const created = await prisma.room.create({ data });
    revalidatePath("/rooms");
    revalidatePath("/admin");
    return mapRoom(created);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new ServiceError(
        `A room with code "${code}" already exists.`,
        409
      );
    }
    throw err;
  }
}

export async function deleteRoom(id: string): Promise<void> {
  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Room not found.", 404);
  }
  await prisma.room.delete({ where: { id } });
  if (existing.image) {
    await cleanupOrphanedCloudinaryImages([existing.image]);
  }
  revalidatePath("/rooms");
  revalidatePath("/admin");
}

export async function listBookings(
  filters: {
    roomId?: string;
    month?: string;
    date?: string;
    status?: string;
    mineOnly?: boolean;
    includeCancelled?: boolean;
  },
  session: AuthSession | null
): Promise<RoomBookingItem[]> {
  const where: Prisma.RoomBookingWhereInput = {};

  if (filters.roomId && filters.roomId !== "ALL") {
    where.roomId = filters.roomId;
  }
  if (filters.date && isValidDateStr(filters.date)) {
    where.bookingDate = filters.date;
  } else if (filters.month && /^\d{4}-\d{2}$/.test(filters.month)) {
    where.bookingDate = { startsWith: filters.month };
  }

  if (filters.mineOnly) {
    if (!session) return [];
    if (session.role === "FACULTY") {
      const orConds: Prisma.RoomBookingWhereInput[] = [];
      if (session.facultyId) orConds.push({ facultyId: session.facultyId });
      if (session.email) {
        orConds.push({
          bookedByEmail: { equals: session.email, mode: "insensitive" },
        });
      }
      if (orConds.length === 0) return [];
      where.OR = orConds;
    } else {
      where.bookedByRole = "ADMIN";
    }
  }

  if (filters.status && VALID_BOOKING_STATUSES.has(filters.status as BookingStatusCode)) {
    where.status = filters.status as BookingStatusCode;
  } else if (!filters.includeCancelled) {
    where.status = { in: ["CONFIRMED", "PENDING"] };
  }

  try {
    const rows = await prisma.roomBooking.findMany({
      where,
      include: {
        room: { select: { code: true, name: true } },
      },
      orderBy: [{ bookingDate: "asc" }, { startTime: "asc" }],
    });
    return rows.map((row) => mapBooking(row, session));
  } catch (error) {
    console.warn("listBookings fallback empty:", error);
    return [];
  }
}

function validateBookingWindow(
  bookingDate: string,
  startTime: string,
  endTime: string
) {
  if (!isValidDateStr(bookingDate)) {
    throw new ServiceError("Invalid booking date (use YYYY-MM-DD).", 400);
  }
  if (!isValidTimeStr(startTime) || !isValidTimeStr(endTime)) {
    throw new ServiceError("Invalid start or end time (use HH:mm).", 400);
  }
  if (startTime >= endTime) {
    throw new ServiceError("End time must be after start time.", 400);
  }
  if (startTime < "07:00" || endTime > "22:00") {
    throw new ServiceError(
      "Room bookings are permitted between 07:00 and 22:00.",
      400
    );
  }
}

export async function createBooking(
  input: Record<string, unknown>,
  session: AuthSession
): Promise<RoomBookingItem> {
  const roomId = typeof input.roomId === "string" ? input.roomId.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const bookingDate =
    typeof input.bookingDate === "string" ? input.bookingDate.trim() : "";
  const startTime =
    typeof input.startTime === "string" ? input.startTime.trim() : "";
  const endTime = typeof input.endTime === "string" ? input.endTime.trim() : "";

  if (!roomId || !title) {
    throw new ServiceError("Room and event/class title are required.", 400);
  }

  validateBookingWindow(bookingDate, startTime, endTime);

  const attendeesRaw =
    input.attendeesCount === undefined ||
    input.attendeesCount === null ||
    input.attendeesCount === ""
      ? null
      : Number(input.attendeesCount);
  if (
    attendeesRaw !== null &&
    (!Number.isFinite(attendeesRaw) || attendeesRaw < 1)
  ) {
    throw new ServiceError("Attendees count must be at least 1.", 400);
  }

  const purposeCategory =
    typeof input.purposeCategory === "string" && input.purposeCategory.trim()
      ? input.purposeCategory.trim().toUpperCase()
      : "SEMINAR";
  const notes =
    typeof input.notes === "string" && input.notes.trim()
      ? input.notes.trim()
      : null;

  const created = await prisma.$transaction(async (tx) => {
    const room = await tx.room.findUnique({ where: { id: roomId } });
    if (!room || !room.isActive) {
      throw new ServiceError("Selected room is unavailable.", 404);
    }

    if (attendeesRaw !== null && attendeesRaw > room.capacity) {
      throw new ServiceError(
        `Attendees (${attendeesRaw}) exceed room capacity (${room.capacity}).`,
        400
      );
    }

    const conflict = await tx.roomBooking.findFirst({
      where: {
        roomId,
        bookingDate,
        status: { in: ["CONFIRMED", "PENDING"] },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      orderBy: { startTime: "asc" },
    });

    if (conflict) {
      throw new ServiceError(
        `Conflicts with "${conflict.title}" (${conflict.startTime}–${conflict.endTime}).`,
        409
      );
    }

    const status: BookingStatusCode =
      session.role === "ADMIN"
        ? "CONFIRMED"
        : room.requiresApproval
          ? "PENDING"
          : "CONFIRMED";

    let facultyId: string | null =
      session.role === "FACULTY" ? (session.facultyId ?? null) : null;
    if (
      session.role === "ADMIN" &&
      typeof input.facultyId === "string" &&
      input.facultyId.trim()
    ) {
      facultyId = input.facultyId.trim();
    }

    const bookedByEmail =
      session.email ||
      (session.role === "ADMIN"
        ? "admin@metal.iitkgp.ac.in"
        : "faculty@iitkgp.ac.in");
    const bookedByName =
      typeof input.bookedByName === "string" &&
      session.role === "ADMIN" &&
      input.bookedByName.trim()
        ? input.bookedByName.trim()
        : session.name || bookedByEmail;

    return tx.roomBooking.create({
      data: {
        roomId,
        facultyId,
        bookedByEmail,
        bookedByName,
        bookedByRole: session.role,
        title,
        purposeCategory,
        bookingDate,
        startTime,
        endTime,
        attendeesCount: attendeesRaw !== null ? Math.round(attendeesRaw) : null,
        notes,
        status,
      },
      include: {
        room: { select: { code: true, name: true } },
      },
    });
  });

  revalidatePath("/rooms");
  return mapBooking(created, session);
}

export async function mutateBooking(
  id: string,
  methodOrAction: "PATCH" | "DELETE" | string,
  body: Record<string, unknown>,
  session: AuthSession
): Promise<RoomBookingItem | { deleted: true }> {
  const existing = await prisma.roomBooking.findUnique({
    where: { id },
    include: { room: true },
  });

  if (!existing) {
    throw new ServiceError("Booking not found.", 404);
  }

  const isAdmin = session.role === "ADMIN";
  const isOwner = isBookingOwner(existing, session);
  if (!isAdmin && !isOwner) {
    throw new ServiceError(
      "You do not have permission to modify this booking.",
      403
    );
  }

  const action =
    typeof body.action === "string"
      ? body.action.trim().toLowerCase()
      : methodOrAction === "DELETE"
        ? isAdmin
          ? "delete"
          : "cancel"
        : "patch";

  if (action === "delete") {
    await prisma.roomBooking.delete({ where: { id } });
    revalidatePath("/rooms");
    return { deleted: true };
  }

  if (action === "cancel") {
    const cancelled = await prisma.roomBooking.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: { room: { select: { code: true, name: true } } },
    });
    revalidatePath("/rooms");
    return mapBooking(cancelled, session);
  }

  if (action === "approve" || action === "reject") {
    if (!isAdmin) {
      throw new ServiceError(
        "Only administrators can approve or reject room requests.",
        403
      );
    }

    if (action === "reject") {
      const rejected = await prisma.roomBooking.update({
        where: { id },
        data: { status: "REJECTED" },
        include: { room: { select: { code: true, name: true } } },
      });
      revalidatePath("/rooms");
      return mapBooking(rejected, session);
    }

    const approved = await prisma.$transaction(async (tx) => {
      const conflict = await tx.roomBooking.findFirst({
        where: {
          id: { not: id },
          roomId: existing.roomId,
          bookingDate: existing.bookingDate,
          status: "CONFIRMED",
          startTime: { lt: existing.endTime },
          endTime: { gt: existing.startTime },
        },
      });
      if (conflict) {
        throw new ServiceError(
          `Cannot approve: overlaps with confirmed booking "${conflict.title}" (${conflict.startTime}–${conflict.endTime}).`,
          409
        );
      }
      return tx.roomBooking.update({
        where: { id },
        data: { status: "CONFIRMED" },
        include: { room: { select: { code: true, name: true } } },
      });
    });

    revalidatePath("/rooms");
    return mapBooking(approved, session);
  }

  // Generic patch update
  const nextTitle =
    typeof body.title === "string" && body.title.trim()
      ? body.title.trim()
      : existing.title;
  const nextDate =
    typeof body.bookingDate === "string" && body.bookingDate.trim()
      ? body.bookingDate.trim()
      : existing.bookingDate;
  const nextStart =
    typeof body.startTime === "string" && body.startTime.trim()
      ? body.startTime.trim()
      : existing.startTime;
  const nextEnd =
    typeof body.endTime === "string" && body.endTime.trim()
      ? body.endTime.trim()
      : existing.endTime;

  validateBookingWindow(nextDate, nextStart, nextEnd);

  const nextStatus: BookingStatusCode =
    isAdmin && body.status !== undefined
      ? normalizeBookingStatus(body.status)
      : !isAdmin &&
          existing.room.requiresApproval &&
          (nextDate !== existing.bookingDate ||
            nextStart !== existing.startTime ||
            nextEnd !== existing.endTime)
        ? "PENDING"
        : existing.status;

  const updated = await prisma.$transaction(async (tx) => {
    if (nextStatus === "CONFIRMED" || nextStatus === "PENDING") {
      const conflict = await tx.roomBooking.findFirst({
        where: {
          id: { not: id },
          roomId: existing.roomId,
          bookingDate: nextDate,
          status: { in: ["CONFIRMED", "PENDING"] },
          startTime: { lt: nextEnd },
          endTime: { gt: nextStart },
        },
      });
      if (conflict) {
        throw new ServiceError(
          `Conflicts with "${conflict.title}" (${conflict.startTime}–${conflict.endTime}).`,
          409
        );
      }
    }

    return tx.roomBooking.update({
      where: { id },
      data: {
        title: nextTitle,
        purposeCategory:
          typeof body.purposeCategory === "string" &&
          body.purposeCategory.trim()
            ? body.purposeCategory.trim().toUpperCase()
            : existing.purposeCategory,
        bookingDate: nextDate,
        startTime: nextStart,
        endTime: nextEnd,
        attendeesCount:
          body.attendeesCount !== undefined
            ? body.attendeesCount === null || body.attendeesCount === ""
              ? null
              : Math.round(Number(body.attendeesCount))
            : existing.attendeesCount,
        notes:
          body.notes !== undefined
            ? typeof body.notes === "string" && body.notes.trim()
              ? body.notes.trim()
              : null
            : existing.notes,
        status: nextStatus,
      },
      include: { room: { select: { code: true, name: true } } },
    });
  });

  revalidatePath("/rooms");
  return mapBooking(updated, session);
}
