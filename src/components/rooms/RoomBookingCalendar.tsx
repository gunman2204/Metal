"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { useModalLock } from "@/lib/useModalLock";
import type { RoomBookingItem, RoomItem, RoomTypeCode } from "@/types";

interface RoomBookingCalendarProps {
  initialRooms?: RoomItem[];
  initialBookings?: RoomBookingItem[];
  viewerRole?: "ADMIN" | "FACULTY" | null;
  viewerName?: string;
  viewerEmail?: string;
  embeddedInPortal?: boolean;
  onBookingMutated?: () => void;
}

const ROOM_TYPE_LABELS: Record<RoomTypeCode, string> = {
  SEMINAR_HALL: "Seminar Hall",
  CLASSROOM: "Classroom",
  CONFERENCE_ROOM: "Conference Room",
  MEETING_ROOM: "Meeting Room",
  LAB_DISCUSSION: "Lab Discussion",
};

const PURPOSE_OPTIONS = [
  { value: "SEMINAR", label: "Department Seminar / Colloquium" },
  { value: "LECTURE", label: "UG / PG Course Lecture" },
  { value: "THESIS_DEFENSE", label: "PhD Defense / Viva / RPS" },
  { value: "MEETING", label: "Committee / Faculty Meeting" },
  { value: "WORKSHOP", label: "Workshop / Guest Talk" },
  { value: "EXAM", label: "Quiz / Viva Examination" },
];

const TIMELINE_HOURS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

const TIME_SLOTS_30M: string[] = [];
for (let h = 7; h <= 21; h++) {
  const hh = String(h).padStart(2, "0");
  TIME_SLOTS_30M.push(`${hh}:00`);
  TIME_SLOTS_30M.push(`${hh}:30`);
}
TIME_SLOTS_30M.push("22:00");

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addHour(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(":");
  const nextH = Math.min(22, Number(hStr) + 1);
  return `${String(nextH).padStart(2, "0")}:${mStr || "00"}`;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: RoomBookingItem["status"] }) {
  if (status === "CONFIRMED") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" /> Confirmed
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300">
        <Clock className="w-3 h-3" /> Pending Approval
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3 h-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
      Cancelled
    </span>
  );
}

export function RoomBookingCalendar({
  initialRooms = [],
  initialBookings = [],
  viewerRole: initialViewerRole = null,
  viewerName: initialViewerName,
  viewerEmail: initialViewerEmail,
  embeddedInPortal = false,
  onBookingMutated,
}: RoomBookingCalendarProps) {
  const todayIso = useMemo(() => formatIsoDate(new Date()), []);
  const [currentMonth, setCurrentMonth] = useState<string>(() =>
    todayIso.slice(0, 7)
  );
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [rooms, setRooms] = useState<RoomItem[]>(initialRooms);
  const [bookings, setBookings] = useState<RoomBookingItem[]>(initialBookings);
  const [myBookings, setMyBookings] = useState<RoomBookingItem[]>([]);
  const [viewerRole, setViewerRole] = useState<"ADMIN" | "FACULTY" | null>(
    initialViewerRole
  );
  const [viewerName, setViewerName] = useState<string | undefined>(
    initialViewerName
  );
  const [viewerEmail, setViewerEmail] = useState<string | undefined>(
    initialViewerEmail
  );

  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialRooms[0]?.id ?? "ALL"
  );
  const [loading, setLoading] = useState<boolean>(initialRooms.length === 0);
  const [bannerMsg, setBannerMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Booking modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [formRoomId, setFormRoomId] = useState<string>(
    initialRooms[0]?.id ?? ""
  );
  const [formDate, setFormDate] = useState<string>(todayIso);
  const [formStartTime, setFormStartTime] = useState<string>("10:00");
  const [formEndTime, setFormEndTime] = useState<string>("11:00");
  const [formTitle, setFormTitle] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>("SEMINAR");
  const [formAttendees, setFormAttendees] = useState<string>("");
  const [formNotes, setFormNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const closeModal = useCallback(() => {
    setBookingModalOpen(false);
    setFormError(null);
  }, []);
  useModalLock(bookingModalOpen, closeModal);

  const fetchCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ month: currentMonth });
      const res = await fetch(`/api/rooms?${qs.toString()}`);
      const data = (await res.json()) as {
        ok: boolean;
        rooms?: RoomItem[];
        bookings?: RoomBookingItem[];
        viewer?: {
          authenticated: boolean;
          role?: "ADMIN" | "FACULTY";
          name?: string;
          email?: string;
        };
      };
      if (res.ok && data.ok) {
        const fetchedRooms = data.rooms ?? [];
        setRooms(fetchedRooms);
        setBookings(data.bookings ?? []);
        if (data.viewer?.authenticated && data.viewer.role) {
          setViewerRole(data.viewer.role);
          setViewerName(data.viewer.name);
          setViewerEmail(data.viewer.email);
        } else {
          setViewerRole(null);
        }
        setSelectedRoomId((prev) => {
          if (prev === "ALL") return "ALL";
          if (prev && fetchedRooms.some((r) => r.id === prev)) return prev;
          return fetchedRooms[0]?.id ?? "ALL";
        });
      }
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  const fetchMyBookings = useCallback(async () => {
    if (!viewerRole) {
      setMyBookings([]);
      return;
    }
    const res = await fetch("/api/rooms/bookings?mine=true&includeCancelled=true");
    const data = (await res.json()) as { ok: boolean; items?: RoomBookingItem[] };
    if (res.ok && data.ok && data.items) {
      setMyBookings(data.items);
    }
  }, [viewerRole]);

  useEffect(() => {
    void fetchCalendarData();
  }, [fetchCalendarData]);

  useEffect(() => {
    void fetchMyBookings();
  }, [fetchMyBookings]);

  const filteredRooms = useMemo(() => {
    if (typeFilter === "ALL") return rooms;
    return rooms.filter((r) => r.roomType === typeFilter);
  }, [rooms, typeFilter]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  const visibleBookings = useMemo(() => {
    if (selectedRoomId === "ALL") return bookings;
    return bookings.filter((b) => b.roomId === selectedRoomId);
  }, [bookings, selectedRoomId]);

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, RoomBookingItem[]>();
    for (const b of visibleBookings) {
      const list = map.get(b.bookingDate) ?? [];
      list.push(b);
      map.set(b.bookingDate, list);
    }
    return map;
  }, [visibleBookings]);

  const dayBookings = useMemo(
    () =>
      (bookingsByDate.get(selectedDate) ?? []).sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      ),
    [bookingsByDate, selectedDate]
  );

  // Calendar grid generation (Mon-first)
  const calendarDays = useMemo(() => {
    const [year, month] = currentMonth.split("-").map(Number);
    const firstOfMonth = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    // Convert JS Sunday=0..Saturday=6 into Mon=0..Sun=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${currentMonth}-${String(d).padStart(2, "0")}`;
      cells.push({ iso, dayNum: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ iso: null, dayNum: null });
    }
    return cells;
  }, [currentMonth]);

  const monthTitle = useMemo(() => {
    const [year, month] = currentMonth.split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [currentMonth]);

  function shiftMonth(delta: number) {
    const [year, month] = currentMonth.split("-").map(Number);
    const next = new Date(year, month - 1 + delta, 1);
    const nextMonthStr = `${next.getFullYear()}-${String(
      next.getMonth() + 1
    ).padStart(2, "0")}`;
    setCurrentMonth(nextMonthStr);
    if (!selectedDate.startsWith(nextMonthStr)) {
      setSelectedDate(`${nextMonthStr}-01`);
    }
  }

  function openQuickBook(presetStart?: string) {
    const defaultRoom =
      selectedRoom?.id ?? filteredRooms[0]?.id ?? rooms[0]?.id ?? "";
    setFormRoomId(defaultRoom);
    setFormDate(selectedDate);
    const start = presetStart ?? "10:00";
    setFormStartTime(start);
    setFormEndTime(addHour(start));
    setFormTitle("");
    setFormCategory("SEMINAR");
    setFormAttendees("");
    setFormNotes("");
    setFormError(null);
    setBookingModalOpen(true);
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!formRoomId) {
      setFormError("Please select a room.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiMutate("/api/rooms/bookings", "POST", {
        roomId: formRoomId,
        bookingDate: formDate,
        startTime: formStartTime,
        endTime: formEndTime,
        title: formTitle,
        purposeCategory: formCategory,
        attendeesCount: formAttendees ? Number(formAttendees) : null,
        notes: formNotes,
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        item?: RoomBookingItem;
      };
      if (!res.ok || !data.ok) {
        setFormError(data.error || "Could not complete room booking.");
        return;
      }
      setBookingModalOpen(false);
      setBannerMsg({
        type: "success",
        text:
          data.item?.status === "PENDING"
            ? `Booking request submitted for ${data.item.bookingDate} (${data.item.startTime}–${data.item.endTime}). Pending Department Admin approval.`
            : `Room booked and confirmed for ${data.item?.bookingDate} (${data.item?.startTime}–${data.item?.endTime}).`,
      });
      setSelectedDate(formDate);
      if (!formDate.startsWith(currentMonth)) {
        setCurrentMonth(formDate.slice(0, 7));
      }
      await Promise.all([fetchCalendarData(), fetchMyBookings()]);
      onBookingMutated?.();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAction(
    bookingId: string,
    action: "cancel" | "approve" | "reject"
  ) {
    const labels: Record<typeof action, string> = {
      cancel: "Cancel this room booking?",
      approve: "Approve and confirm this room allotment?",
      reject: "Reject this room booking request?",
    };
    if (!confirm(labels[action])) return;

    const res = await apiMutate(`/api/rooms/bookings/${bookingId}`, "PATCH", {
      action,
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setBannerMsg({
        type: "error",
        text: data.error || "Action failed.",
      });
      return;
    }
    setBannerMsg({
      type: "success",
      text:
        action === "approve"
          ? "Booking approved and confirmed."
          : action === "reject"
            ? "Booking request rejected."
            : "Booking cancelled.",
    });
    await Promise.all([fetchCalendarData(), fetchMyBookings()]);
    onBookingMutated?.();
  }

  const formSelectedRoom = rooms.find((r) => r.id === formRoomId) ?? null;

  return (
    <div className="space-y-8">
      {/* Status / Auth Strip */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5 text-amber-800" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {viewerRole
                ? `Signed in as ${viewerName || viewerEmail} (${viewerRole === "ADMIN" ? "Department Admin" : "Faculty"})`
                : "Viewing Live Room Availability"}
            </p>
            <p className="text-xs text-slate-500">
              {viewerRole
                ? "Select any room and click an available time slot on the calendar to allot it."
                : "Faculty members (@iitkgp.ac.in) and Administrators can sign in to reserve seminar halls and classrooms."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {viewerRole ? (
            <>
              <button
                type="button"
                onClick={() => openQuickBook()}
                disabled={rooms.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Book a Room
              </button>
              {!embeddedInPortal && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Open Portal
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-800"
            >
              <Lock className="w-3.5 h-3.5" /> Faculty / Admin Sign In to Book
            </Link>
          )}
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`p-3.5 border text-xs font-medium flex items-center justify-between gap-3 ${
            bannerMsg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <span>{bannerMsg.text}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Room Filter + Room Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-slate-900">
            Department Spaces & Seminar Halls
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ALL", label: "All Spaces" },
              { id: "SEMINAR_HALL", label: "Seminar Halls" },
              { id: "CLASSROOM", label: "Classrooms" },
              { id: "CONFERENCE_ROOM", label: "Conference" },
              { id: "MEETING_ROOM", label: "Meeting" },
              { id: "LAB_DISCUSSION", label: "Lab Discussion" },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setTypeFilter(chip.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  typeFilter === chip.id
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedRoomId("ALL")}
            className={`min-w-[180px] text-left p-4 border transition-all shrink-0 cursor-pointer ${
              selectedRoomId === "ALL"
                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest opacity-70 block">
              COMBINED VIEW
            </span>
            <p className="font-serif text-lg mt-1">All Rooms</p>
            <p className="text-xs opacity-75 mt-1">
              {rooms.length} active department rooms
            </p>
          </button>

          {filteredRooms.map((room) => {
            const active = selectedRoomId === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedRoomId(room.id)}
                className={`min-w-[260px] max-w-[280px] text-left border transition-all shrink-0 overflow-hidden cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-md"
                    : "bg-white text-slate-900 border-slate-200 hover:border-amber-600/60"
                }`}
              >
                {room.image && (
                  <div className="relative h-24 w-full bg-slate-100">
                    <Image
                      src={room.image}
                      alt={room.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-950/85 text-white">
                      {room.code}
                    </span>
                  </div>
                )}
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    {!room.image && (
                      <span
                        className={`font-mono text-[11px] font-bold px-1.5 py-0.5 ${
                          active
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-amber-50 text-amber-900 border border-amber-200"
                        }`}
                      >
                        {room.code}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        active ? "text-amber-300" : "text-slate-500"
                      }`}
                    >
                      {ROOM_TYPE_LABELS[room.roomType]}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        active ? "text-slate-200" : "text-slate-600"
                      }`}
                    >
                      <Users className="w-3 h-3" /> {room.capacity}
                    </span>
                  </div>

                  <p className="font-serif text-base leading-snug line-clamp-1">
                    {room.name}
                  </p>
                  <p
                    className={`text-[11px] flex items-center gap-1 line-clamp-1 ${
                      active ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    {room.building}
                    {room.floor ? `, ${room.floor}` : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Room Details Banner */}
        {selectedRoom && (
          <div className="bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-900 text-white">
                  {selectedRoom.code}
                </span>
                <h3 className="font-serif text-lg text-slate-900">
                  {selectedRoom.name}
                </h3>
                {selectedRoom.requiresApproval ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900">
                    <ShieldAlert className="w-3 h-3" /> Approval Required
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900">
                    <CheckCircle2 className="w-3 h-3" /> Instant Allotment
                  </span>
                )}
              </div>
              {selectedRoom.description && (
                <p className="text-xs text-slate-600">
                  {selectedRoom.description}
                </p>
              )}
              {selectedRoom.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedRoom.amenities.map((am) => (
                    <span
                      key={am}
                      className="px-2 py-0.5 text-[11px] bg-white border border-slate-200 text-slate-600"
                    >
                      {am}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {viewerRole && (
              <button
                type="button"
                onClick={() => openQuickBook()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-800 shrink-0 self-start sm:self-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Reserve {selectedRoom.code}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Split View: Monthly Calendar (Left) + Daily Schedule Timeline (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar */}
        <div className="lg:col-span-6 bg-white border border-slate-200 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block">
                AVAILABILITY CALENDAR
              </span>
              <h3 className="font-serif text-xl text-slate-900">
                {monthTitle}
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(todayIso.slice(0, 7));
                  setSelectedDate(todayIso);
                }}
                className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="p-1.5 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="p-1.5 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 pt-4 pb-2 text-center">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div
                key={day}
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.iso || cell.dayNum === null) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-16 bg-slate-50/40" />;
              }
              const items = bookingsByDate.get(cell.iso) ?? [];
              const isSelected = selectedDate === cell.iso;
              const isToday = todayIso === cell.iso;
              const confirmedCount = items.filter(
                (i) => i.status === "CONFIRMED"
              ).length;
              const pendingCount = items.filter(
                (i) => i.status === "PENDING"
              ).length;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso!)}
                  className={`h-14 sm:h-16 p-1.5 border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : isToday
                        ? "bg-amber-50/70 text-slate-900 border-amber-400"
                        : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <span
                    className={`text-xs font-semibold ${
                      isSelected
                        ? "text-white"
                        : isToday
                          ? "text-amber-800"
                          : "text-slate-700"
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  {items.length > 0 && (
                    <div className="flex flex-wrap gap-1 items-center">
                      {confirmedCount > 0 && (
                        <span
                          className={`px-1 py-0 text-[10px] font-bold leading-tight ${
                            isSelected
                              ? "bg-emerald-500 text-white"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {confirmedCount}
                        </span>
                      )}
                      {pendingCount > 0 && (
                        <span
                          className={`px-1 py-0 text-[10px] font-bold leading-tight ${
                            isSelected
                              ? "bg-amber-400 text-slate-950"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {pendingCount}P
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-500 inline-block" /> Confirmed bookings
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-amber-400 inline-block" /> Pending approval (P)
            </span>
          </div>
        </div>

        {/* Selected Date Hourly Schedule */}
        <div className="lg:col-span-6 bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block">
                DAILY TIMELINE {selectedRoom ? `· ${selectedRoom.code}` : "· ALL ROOMS"}
              </span>
              <h3 className="font-serif text-xl text-slate-900">
                {formatReadableDate(selectedDate)}
              </h3>
            </div>
            {viewerRole && (
              <button
                type="button"
                onClick={() => openQuickBook()}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" /> Add Booking
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading room schedule...
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {TIMELINE_HOURS.map((hour) => {
                const nextHour = addHour(hour);
                const matching = dayBookings.filter(
                  (b) => b.startTime < nextHour && b.endTime > hour
                );

                return (
                  <div
                    key={hour}
                    className="grid grid-cols-[64px_1fr] gap-3 items-stretch"
                  >
                    <div className="text-xs font-mono text-slate-500 pt-2">
                      {hour}
                    </div>
                    {matching.length === 0 ? (
                      viewerRole ? (
                        <button
                          type="button"
                          onClick={() => openQuickBook(hour)}
                          className="min-h-[42px] px-3 py-2 border border-dashed border-slate-200 hover:border-amber-600 hover:bg-amber-50/40 text-left text-xs text-slate-400 hover:text-amber-800 transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Available ({hour} – {nextHour})</span>
                          <span className="font-semibold text-[11px]">
                            + Book Slot
                          </span>
                        </button>
                      ) : (
                        <div className="min-h-[42px] px-3 py-2 border border-dashed border-slate-200 text-xs text-slate-400 flex items-center">
                          Available ({hour} – {nextHour})
                        </div>
                      )
                    ) : (
                      <div className="space-y-1.5">
                        {matching.map((b) => (
                          <div
                            key={`${hour}-${b.id}`}
                            className={`p-3 border ${
                              b.status === "PENDING"
                                ? "bg-amber-50/70 border-amber-300"
                                : "bg-slate-50 border-slate-200"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] font-bold text-slate-700">
                                  {b.startTime}–{b.endTime}
                                </span>
                                {selectedRoomId === "ALL" && b.roomCode && (
                                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-slate-900 text-white">
                                    {b.roomCode}
                                  </span>
                                )}
                                <StatusBadge status={b.status} />
                              </div>

                              <div className="flex items-center gap-1.5">
                                {viewerRole === "ADMIN" &&
                                  b.status === "PENDING" && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAction(b.id, "approve")
                                        }
                                        className="px-2 py-0.5 bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800 cursor-pointer"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAction(b.id, "reject")
                                        }
                                        className="px-2 py-0.5 bg-rose-700 text-white text-[11px] font-semibold hover:bg-rose-800 cursor-pointer"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}
                                {(b.isMine || viewerRole === "ADMIN") &&
                                  (b.status === "CONFIRMED" ||
                                    b.status === "PENDING") && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAction(b.id, "cancel")
                                      }
                                      className="inline-flex items-center gap-1 px-2 py-0.5 border border-rose-200 bg-white text-rose-700 text-[11px] font-semibold hover:bg-rose-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" /> Cancel
                                    </button>
                                  )}
                              </div>
                            </div>

                            <p className="font-semibold text-sm text-slate-900 mt-1">
                              {b.title}
                            </p>
                            <p className="text-xs text-slate-600">
                              Booked by {b.bookedByName} · {b.purposeCategory}
                              {b.attendeesCount
                                ? ` · ~${b.attendeesCount} attendees`
                                : ""}
                            </p>
                            {b.notes && (
                              <p className="text-[11px] text-slate-500 mt-1">
                                Note: {b.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* My Bookings Strip */}
      {viewerRole && myBookings.length > 0 && (
        <div className="bg-white border border-slate-200 p-5 space-y-3">
          <h3 className="font-serif text-xl text-slate-900">
            My Room Bookings & Requests
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {myBookings.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className="p-3.5 border border-slate-200 bg-slate-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-700">
                    {b.roomCode || "ROOM"} · {b.bookingDate}
                  </span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="font-semibold text-sm text-slate-900 line-clamp-1">
                  {b.title}
                </p>
                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <span className="font-mono">
                    {b.startTime}–{b.endTime}
                  </span>
                  {(b.status === "CONFIRMED" || b.status === "PENDING") && (
                    <button
                      type="button"
                      onClick={() => handleAction(b.id, "cancel")}
                      className="text-rose-700 font-semibold hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-amber-800 block">
                  ROOM ALLOTMENT REQUEST
                </span>
                <h3 className="font-serif text-xl text-slate-900">
                  Reserve Department Space
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                {formError}
              </div>
            )}

            <form onSubmit={submitBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Room *
                </label>
                <select
                  required
                  value={formRoomId}
                  onChange={(e) => setFormRoomId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 bg-white text-sm"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} — {r.name} (Cap: {r.capacity})
                    </option>
                  ))}
                </select>
                {formSelectedRoom?.requiresApproval &&
                  viewerRole !== "ADMIN" && (
                    <p className="text-[11px] text-amber-800 mt-1">
                      Note: This hall requires Department Office approval before final confirmation.
                    </p>
                  )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event / Lecture / Meeting Title *
                </label>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. MT3001 Physical Metallurgy Lecture / PhD Viva"
                  className="w-full px-3 py-2.5 border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Time *
                  </label>
                  <select
                    value={formStartTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormStartTime(val);
                      if (formEndTime <= val) {
                        setFormEndTime(addHour(val));
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {TIME_SLOTS_30M.slice(0, -1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Time *
                  </label>
                  <select
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {TIME_SLOTS_30M.filter((t) => t > formStartTime).map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Purpose Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {PURPOSE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expected Attendees
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={formSelectedRoom?.capacity ?? 500}
                    value={formAttendees}
                    onChange={(e) => setFormAttendees(e.target.value)}
                    placeholder={
                      formSelectedRoom
                        ? `Max ${formSelectedRoom.capacity}`
                        : "Optional"
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Notes / AV Setup (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Need podium mic, HDMI adapter, or VC setup"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? "Checking Availability..."
                    : "Confirm Reservation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
