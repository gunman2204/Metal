"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { useModalLock } from "@/lib/useModalLock";
import type { RoomBookingItem, RoomItem, RoomTypeCode } from "@/types";

interface AdminRoomsPanelProps {
  mode: "ADMIN" | "FACULTY";
  userName?: string;
  userEmail?: string;
}

type SimpleRoomTab = "rooms" | "bookings";

const BLANK_ROOM_FORM = {
  code: "",
  name: "",
  building: "MME Main Building",
  floor: "",
  capacity: 40,
  roomType: "CLASSROOM" as RoomTypeCode,
  amenitiesText: "Projector, Audio, AC",
  description: "",
  requiresApproval: false,
  isActive: true,
};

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

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
}

function addOneHour(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const nextH = Math.min(23, (h || 0) + 1);
  return `${String(nextH).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function AdminRoomsPanel({
  mode,
  userName,
  userEmail,
}: AdminRoomsPanelProps) {
  const isAdmin = mode === "ADMIN";
  const [tab, setTab] = useState<SimpleRoomTab>("bookings");
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [bookings, setBookings] = useState<RoomBookingItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [roomFilterId, setRoomFilterId] = useState<string>("ALL");
  const [selectedStartHour, setSelectedStartHour] = useState<string | null>(
    null
  );
  const [selectedEndHour, setSelectedEndHour] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Add/Edit Room modal
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);
  const [roomForm, setRoomForm] = useState(BLANK_ROOM_FORM);
  const [savingRoom, setSavingRoom] = useState(false);

  // Add Booking modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    roomId: "",
    title: "",
    purposeCategory: "Lecture / Class",
    bookedByName: userName || "",
    bookedByEmail: userEmail || "",
    bookingDate: todayIso(),
    startTime: "10:00",
    endTime: "11:00",
    notes: "",
  });
  const [savingBooking, setSavingBooking] = useState(false);

  const closeModals = useCallback(() => {
    setRoomModalOpen(false);
    setBookingModalOpen(false);
    setEditingRoom(null);
  }, []);
  useModalLock(roomModalOpen || bookingModalOpen, closeModals);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const roomsUrl = isAdmin
        ? "/api/rooms?includeInactive=true&includeBookings=false"
        : "/api/rooms?includeBookings=false";
      const [roomsRes, bookingsRes] = await Promise.all([
        fetch(roomsUrl),
        fetch("/api/rooms/bookings?includeCancelled=true"),
      ]);
      const roomsData = (await roomsRes.json()) as {
        ok: boolean;
        rooms?: RoomItem[];
      };
      const bookingsData = (await bookingsRes.json()) as {
        ok: boolean;
        items?: RoomBookingItem[];
      };
      if (roomsRes.ok && roomsData.ok && roomsData.rooms) {
        setRooms(roomsData.rooms);
      }
      if (bookingsRes.ok && bookingsData.ok && bookingsData.items) {
        setBookings(bookingsData.items);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status !== "CANCELLED" && b.status !== "REJECTED"
      ),
    [bookings]
  );

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === "PENDING").length,
    [bookings]
  );

  // Count active bookings per date (respecting room filter)
  const bookingsByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of activeBookings) {
      if (roomFilterId !== "ALL" && b.roomId !== roomFilterId) continue;
      map.set(b.bookingDate, (map.get(b.bookingDate) ?? 0) + 1);
    }
    return map;
  }, [activeBookings, roomFilterId]);

  const dayBookings = useMemo(() => {
    return bookings
      .filter((b) => b.bookingDate === selectedDate)
      .filter((b) => roomFilterId === "ALL" || b.roomId === roomFilterId)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [bookings, selectedDate, roomFilterId]);

  const dayActiveBookings = useMemo(
    () =>
      dayBookings.filter(
        (b) => b.status === "CONFIRMED" || b.status === "PENDING"
      ),
    [dayBookings]
  );

  // Compute busy hours set for multi-hour contiguous selection
  const busyHoursSet = useMemo(() => {
    const busy = new Set<string>();
    for (const hour of TIMELINE_HOURS) {
      const slotStart = timeToMinutes(hour);
      const slotEnd = slotStart + 60;
      const hasBooking = dayActiveBookings.some((b) => {
        const bs = timeToMinutes(b.startTime);
        const be = timeToMinutes(b.endTime);
        return bs < slotEnd && be > slotStart;
      });
      if (hasBooking) busy.add(hour);
    }
    return busy;
  }, [dayActiveBookings]);

  const selectedRange = useMemo(() => {
    if (!selectedStartHour) return null;
    const endH = selectedEndHour || selectedStartHour;
    const i1 = TIMELINE_HOURS.indexOf(selectedStartHour);
    const i2 = TIMELINE_HOURS.indexOf(endH);
    if (i1 === -1 || i2 === -1) return null;
    const lo = Math.min(i1, i2);
    const hi = Math.max(i1, i2);
    return {
      lo,
      hi,
      startTime: TIMELINE_HOURS[lo],
      endTime: addOneHour(TIMELINE_HOURS[hi]),
      hoursCount: hi - lo + 1,
    };
  }, [selectedStartHour, selectedEndHour]);

  function clearSelectedHours() {
    setSelectedStartHour(null);
    setSelectedEndHour(null);
  }

  function handleTimelineHourClick(hour: string) {
    if (!selectedStartHour) {
      setSelectedStartHour(hour);
      setSelectedEndHour(hour);
      return;
    }
    // Toggle off if clicking the sole selected hour
    if (selectedStartHour === hour && (!selectedEndHour || selectedEndHour === hour)) {
      clearSelectedHours();
      return;
    }
    const i1 = TIMELINE_HOURS.indexOf(selectedStartHour);
    const i2 = TIMELINE_HOURS.indexOf(hour);
    const lo = Math.min(i1, i2);
    const hi = Math.max(i1, i2);
    // Check that no hour in between is already booked
    const hasConflict = TIMELINE_HOURS.slice(lo, hi + 1).some((h) =>
      busyHoursSet.has(h)
    );
    if (hasConflict) {
      setMsg({
        type: "err",
        text: "Selected range includes a booked hour. Starting a new selection from " + hour + ".",
      });
      setSelectedStartHour(hour);
      setSelectedEndHour(hour);
      return;
    }
    setMsg(null);
    setSelectedStartHour(TIMELINE_HOURS[lo]);
    setSelectedEndHour(TIMELINE_HOURS[hi]);
  }

  // Build calendar grid
  const monthLabel = useMemo(() => {
    return new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleString(
      "en-IN",
      { month: "long", year: "numeric" }
    );
  }, [calendarMonth]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(
      calendarMonth.year,
      calendarMonth.month,
      1
    ).getDay();
    const daysInMonth = new Date(
      calendarMonth.year,
      calendarMonth.month + 1,
      0
    ).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: toIsoDate(calendarMonth.year, calendarMonth.month, d),
      });
    }
    return cells;
  }, [calendarMonth]);

  function shiftMonth(delta: number) {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function openCreateRoom() {
    setEditingRoom(null);
    setRoomForm(BLANK_ROOM_FORM);
    setRoomModalOpen(true);
  }

  function openEditRoom(room: RoomItem) {
    setEditingRoom(room);
    setRoomForm({
      code: room.code,
      name: room.name,
      building: room.building,
      floor: room.floor ?? "",
      capacity: room.capacity,
      roomType: room.roomType,
      amenitiesText: room.amenities.join(", "),
      description: room.description ?? "",
      requiresApproval: room.requiresApproval,
      isActive: room.isActive,
    });
    setRoomModalOpen(true);
  }

  function openCreateBooking(opts?: {
    roomId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
  }) {
    const activeRooms = rooms.filter((r) => r.isActive);
    const defaultRoomId =
      opts?.roomId ||
      (roomFilterId !== "ALL" ? roomFilterId : activeRooms[0]?.id) ||
      rooms[0]?.id ||
      "";
    const startTime = opts?.startTime || "10:00";
    setBookingForm({
      roomId: defaultRoomId,
      title: "",
      purposeCategory: "Lecture / Class",
      bookedByName: userName || "",
      bookedByEmail: userEmail || "",
      bookingDate: opts?.date || selectedDate || todayIso(),
      startTime,
      endTime: opts?.endTime || addOneHour(startTime),
      notes: "",
    });
    setBookingModalOpen(true);
  }

  async function saveRoom(e: React.FormEvent) {
    e.preventDefault();
    setSavingRoom(true);
    setMsg(null);
    try {
      const payload = {
        ...roomForm,
        capacity: Number(roomForm.capacity),
        amenities: roomForm.amenitiesText,
      };
      const res = editingRoom
        ? await apiMutate(`/api/rooms/${editingRoom.id}`, "PATCH", payload)
        : await apiMutate("/api/rooms", "POST", payload);
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMsg({ type: "err", text: data.error || "Failed to save room." });
        return;
      }
      setRoomModalOpen(false);
      setEditingRoom(null);
      setMsg({
        type: "ok",
        text: editingRoom ? "Room updated." : "Room added.",
      });
      await loadData();
    } finally {
      setSavingRoom(false);
    }
  }

  async function deleteRoom(room: RoomItem) {
    if (!window.confirm(`Delete "${room.name}" (${room.code})?`)) return;
    const res = await apiMutate(`/api/rooms/${room.id}`, "DELETE");
    if (res.ok) {
      setMsg({ type: "ok", text: `Deleted ${room.code}.` });
      await loadData();
    }
  }

  async function saveBooking(e: React.FormEvent) {
    e.preventDefault();
    setSavingBooking(true);
    setMsg(null);
    try {
      const res = await apiMutate("/api/rooms/bookings", "POST", bookingForm);
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMsg({
          type: "err",
          text: data.error || "Could not create booking.",
        });
        return;
      }
      setSelectedDate(bookingForm.bookingDate);
      clearSelectedHours();
      setBookingModalOpen(false);
      setTab("bookings");
      setMsg({ type: "ok", text: "Booking saved." });
      await loadData();
    } finally {
      setSavingBooking(false);
    }
  }

  async function handleBookingDecision(
    id: string,
    action: "approve" | "reject" | "cancel" | "delete"
  ) {
    if (action === "delete") {
      if (!window.confirm("Delete this booking?")) return;
      await apiMutate(`/api/rooms/bookings/${id}`, "DELETE");
    } else {
      await apiMutate(`/api/rooms/bookings/${id}`, "PATCH", { action });
    }
    await loadData();
  }

  const today = todayIso();

  return (
    <div className="space-y-4">
      {/* Only 2 simple tabs + 1 primary button */}
      <div className="bg-white border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("rooms")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
              tab === "rooms"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Rooms ({rooms.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
              tab === "bookings"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Bookings ({activeBookings.length})
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-amber-500 text-slate-950 font-bold">
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        {tab === "rooms" && isAdmin ? (
          <button
            type="button"
            onClick={openCreateRoom}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Room
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openCreateBooking({ date: selectedDate })}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Booking
          </button>
        )}
      </div>

      {msg && (
        <div
          className={`px-4 py-2.5 border text-xs font-medium flex items-center justify-between ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TAB 1: ROOMS */}
      {tab === "rooms" && (
        <div className="bg-white border border-slate-200">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading rooms...
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No rooms added yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="border border-slate-200 p-4 flex flex-col justify-between gap-4 hover:border-slate-400 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-slate-900 text-white">
                        {room.code}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 border ${
                          room.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}
                      >
                        {room.isActive ? "Available" : "Inactive"}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg text-slate-900">
                      {room.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {room.building}
                      {room.floor ? ` · ${room.floor}` : ""} ·{" "}
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3" /> {room.capacity} seats
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setRoomFilterId(room.id);
                        setTab("bookings");
                      }}
                      className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                    >
                      View Schedule
                    </button>
                    {isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditRoom(room)}
                          className="p-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                          title="Edit room"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteRoom(room)}
                          className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BOOKINGS — Left: Day Timeline (Booked & Free), Right: Monthly Calendar */}
      {tab === "bookings" && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
          {/* LEFT: Selected Date Timeline + Bookings */}
          <div className="bg-white border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg text-slate-900">
                  {selectedDate}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {dayActiveBookings.length} booked slot
                  {dayActiveBookings.length === 1 ? "" : "s"} · Click one hour or
                  two free hours to select a multi-hour range
                </p>
              </div>
              <select
                value={roomFilterId}
                onChange={(e) => {
                  setRoomFilterId(e.target.value);
                  clearSelectedHours();
                }}
                className="h-8 px-2.5 border border-slate-300 bg-white text-xs"
              >
                <option value="ALL">All Rooms</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} — {r.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-Hour Selection Action Bar */}
            {selectedRange && (
              <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-amber-950 font-medium">
                  Selected:{" "}
                  <strong className="font-mono">
                    {selectedRange.startTime} – {selectedRange.endTime}
                  </strong>{" "}
                  ({selectedRange.hoursCount} hour
                  {selectedRange.hoursCount === 1 ? "" : "s"})
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearSelectedHours}
                    className="px-2.5 py-1.5 bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openCreateBooking({
                        date: selectedDate,
                        startTime: selectedRange.startTime,
                        endTime: selectedRange.endTime,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Book {selectedRange.startTime}–{selectedRange.endTime}
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading schedule...
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {TIMELINE_HOURS.map((hour, idx) => {
                  const slotStart = timeToMinutes(hour);
                  const slotEnd = slotStart + 60;
                  const matching = dayActiveBookings.filter((b) => {
                    const bs = timeToMinutes(b.startTime);
                    const be = timeToMinutes(b.endTime);
                    return bs < slotEnd && be > slotStart;
                  });
                  const isFree = matching.length === 0;
                  const isSelected = Boolean(
                    selectedRange &&
                      idx >= selectedRange.lo &&
                      idx <= selectedRange.hi
                  );

                  return (
                    <div
                      key={hour}
                      className={`px-4 py-2.5 flex items-start gap-4 ${
                        isSelected
                          ? "bg-amber-50/70"
                          : isFree
                            ? "hover:bg-emerald-50/40"
                            : "bg-slate-50/60"
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-semibold w-14 shrink-0 pt-1 ${
                          isSelected ? "text-amber-900" : "text-slate-500"
                        }`}
                      >
                        {hour}
                      </span>

                      {isFree ? (
                        <button
                          type="button"
                          onClick={() => handleTimelineHourClick(hour)}
                          className={`flex-1 text-left py-1.5 px-3 border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? "border-amber-600 bg-amber-100 text-amber-950 font-semibold"
                              : "border-dashed border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          <span>
                            {isSelected
                              ? `Selected (${hour}–${addOneHour(hour)}) — Click another free hour to extend`
                              : "Available — Click to select"}
                          </span>
                          {isSelected ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-800" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      ) : (
                        <div className="flex-1 space-y-2">
                          {matching.map((b) => (
                            <div
                              key={b.id}
                              className="p-2.5 bg-white border border-slate-200 border-l-4 border-l-slate-900 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-slate-900 text-white">
                                    {b.roomCode || "ROOM"}
                                  </span>
                                  <span className="font-mono text-[11px] text-slate-600">
                                    {b.startTime}–{b.endTime}
                                  </span>
                                  {b.status === "CONFIRMED" ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                      <CheckCircle2 className="w-3 h-3" />{" "}
                                      Confirmed
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800">
                                      <Clock className="w-3 h-3" /> Pending
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-slate-900 mt-0.5">
                                  {b.title}{" "}
                                  <span className="font-normal text-slate-500">
                                    · {b.bookedByName}
                                  </span>
                                </p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {isAdmin && b.status === "PENDING" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleBookingDecision(
                                          b.id,
                                          "approve"
                                        )
                                      }
                                      className="px-2 py-1 bg-emerald-700 text-white text-[10px] font-bold uppercase cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleBookingDecision(
                                          b.id,
                                          "reject"
                                        )
                                      }
                                      className="px-2 py-1 bg-red-700 text-white text-[10px] font-bold uppercase cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleBookingDecision(b.id, "cancel")
                                  }
                                  className="px-2 py-1 border border-slate-300 bg-white text-[10px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleBookingDecision(b.id, "delete")
                                    }
                                    className="p-1 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Cancelled/Rejected toggle summary if any exist on this day */}
            {dayBookings.some(
              (b) => b.status === "CANCELLED" || b.status === "REJECTED"
            ) && (
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <XCircle className="w-3.5 h-3.5" />
                {
                  dayBookings.filter(
                    (b) => b.status === "CANCELLED" || b.status === "REJECTED"
                  ).length
                }{" "}
                cancelled/rejected booking(s) on this date.
              </div>
            )}
          </div>

          {/* RIGHT: Interactive Monthly Calendar */}
          <aside className="bg-white border border-slate-200 p-4 space-y-4 lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="p-1.5 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-serif text-base text-slate-900">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="p-1.5 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono uppercase text-slate-400">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.iso) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const count = bookingsByDate.get(cell.iso) ?? 0;
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === today;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(cell.iso!);
                      clearSelectedHours();
                    }}
                    className={`h-9 relative flex flex-col items-center justify-center text-xs font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900"
                        : isToday
                          ? "bg-amber-50 text-amber-900 border-amber-300"
                          : "bg-white text-slate-700 border-slate-100 hover:border-slate-300"
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 && (
                      <span
                        className={`absolute bottom-0.5 w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-amber-400" : "bg-amber-700"
                        }`}
                        title={`${count} booking(s)`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-[11px] text-slate-500">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-700" />
                  Has Bookings
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCalendarMonth({
                      year: now.getFullYear(),
                      month: now.getMonth(),
                    });
                    setSelectedDate(todayIso());
                  }}
                  className="text-amber-800 font-semibold hover:underline cursor-pointer"
                >
                  Jump to Today
                </button>
              </div>
              <p>
                Click any date to see booked slots vs free hours on the timeline.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* ADD / EDIT ROOM MODAL */}
      {roomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModals();
          }}
        >
          <form
            onSubmit={saveRoom}
            className="bg-white border border-slate-300 w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-serif text-xl text-slate-900">
                {editingRoom ? "Edit Room" : "Add Room"}
              </h3>
              <button type="button" onClick={closeModals}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Room Code *
                </label>
                <input
                  required
                  value={roomForm.code}
                  onChange={(e) =>
                    setRoomForm((f) => ({ ...f, code: e.target.value }))
                  }
                  placeholder="MME-CR101"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Capacity *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={roomForm.capacity}
                  onChange={(e) =>
                    setRoomForm((f) => ({
                      ...f,
                      capacity: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Room Name *
              </label>
              <input
                required
                value={roomForm.name}
                onChange={(e) =>
                  setRoomForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Smart Lecture Hall 101"
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Floor
                </label>
                <input
                  value={roomForm.floor}
                  onChange={(e) =>
                    setRoomForm((f) => ({ ...f, floor: e.target.value }))
                  }
                  placeholder="1st Floor"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Type
                </label>
                <select
                  value={roomForm.roomType}
                  onChange={(e) =>
                    setRoomForm((f) => ({
                      ...f,
                      roomType: e.target.value as RoomTypeCode,
                    }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                >
                  <option value="SEMINAR_HALL">Seminar Hall</option>
                  <option value="CLASSROOM">Classroom</option>
                  <option value="CONFERENCE_ROOM">Conference Room</option>
                  <option value="MEETING_ROOM">Meeting Room</option>
                  <option value="LAB_DISCUSSION">Lab Discussion</option>
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={roomForm.requiresApproval}
                onChange={(e) =>
                  setRoomForm((f) => ({
                    ...f,
                    requiresApproval: e.target.checked,
                  }))
                }
              />
              Requires admin approval for bookings
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={closeModals}
                className="px-4 py-2 border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRoom}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                {savingRoom ? "Saving..." : "Save Room"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD BOOKING MODAL */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModals();
          }}
        >
          <form
            onSubmit={saveBooking}
            className="bg-white border border-slate-300 w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-serif text-xl text-slate-900">
                Add Booking
              </h3>
              <button type="button" onClick={closeModals}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Room *
              </label>
              <select
                required
                value={bookingForm.roomId}
                onChange={(e) =>
                  setBookingForm((f) => ({ ...f, roomId: e.target.value }))
                }
                className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
              >
                {rooms
                  .filter((r) => r.isActive)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} — {r.name} ({r.capacity} seats)
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Title / Event *
              </label>
              <input
                required
                value={bookingForm.title}
                onChange={(e) =>
                  setBookingForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="e.g. MT30001 Mid-Sem Review"
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.bookingDate}
                  onChange={(e) =>
                    setBookingForm((f) => ({
                      ...f,
                      bookingDate: e.target.value,
                    }))
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Start *
                </label>
                <input
                  type="time"
                  required
                  value={bookingForm.startTime}
                  onChange={(e) =>
                    setBookingForm((f) => ({ ...f, startTime: e.target.value }))
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  End *
                </label>
                <input
                  type="time"
                  required
                  value={bookingForm.endTime}
                  onChange={(e) =>
                    setBookingForm((f) => ({ ...f, endTime: e.target.value }))
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={closeModals}
                className="px-4 py-2 border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingBooking}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                {savingBooking ? "Saving..." : "Save Booking"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
