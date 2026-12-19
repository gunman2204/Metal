"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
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
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import {
  ExcelGridEditor,
  type ExcelColumn,
} from "@/components/admin/ExcelGridEditor";
import {
  ViewModeToggle,
  type EditorViewMode,
} from "@/components/admin/ViewModeToggle";
import { RoomBookingCalendar } from "@/components/rooms/RoomBookingCalendar";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { RoomBookingItem, RoomItem, RoomTypeCode } from "@/types";

const BOOKINGS_PAGE_SIZE = 15;

interface AdminRoomsPanelProps {
  mode: "ADMIN" | "FACULTY";
  userName?: string;
  userEmail?: string;
}

type AdminSubTab = "calendar" | "approvals" | "rooms";

const ROOM_COLUMNS: ExcelColumn<RoomItem & Record<string, unknown>>[] = [
  {
    key: "code",
    label: "Code *",
    type: "text",
    widthClass: "w-28",
    placeholder: "MME-SH1",
  },
  {
    key: "name",
    label: "Room Name *",
    type: "text",
    widthClass: "w-56",
    placeholder: "Seminar Hall",
  },
  {
    key: "roomType",
    label: "Type",
    type: "select",
    widthClass: "w-40",
    options: [
      { value: "SEMINAR_HALL", label: "Seminar Hall" },
      { value: "CLASSROOM", label: "Classroom" },
      { value: "CONFERENCE_ROOM", label: "Conference Room" },
      { value: "MEETING_ROOM", label: "Meeting Room" },
      { value: "LAB_DISCUSSION", label: "Lab Discussion" },
    ],
  },
  {
    key: "building",
    label: "Building",
    type: "text",
    widthClass: "w-44",
    placeholder: "MME Main Building",
  },
  {
    key: "floor",
    label: "Floor",
    type: "text",
    widthClass: "w-28",
    placeholder: "1st Floor",
  },
  {
    key: "capacity",
    label: "Capacity",
    type: "number",
    widthClass: "w-24",
  },
  {
    key: "amenities",
    label: "Amenities (comma sep)",
    type: "tags",
    widthClass: "w-56",
    placeholder: "Projector, AC, Audio",
  },
  {
    key: "requiresApproval",
    label: "Needs Approval",
    type: "checkbox",
    widthClass: "w-28",
  },
  {
    key: "isActive",
    label: "Active",
    type: "checkbox",
    widthClass: "w-20",
  },
  {
    key: "sortOrder",
    label: "Order",
    type: "number",
    widthClass: "w-20",
  },
];

const BLANK_ROOM_FORM = {
  code: "",
  name: "",
  building: "MME Main Building",
  floor: "",
  capacity: 40,
  roomType: "CLASSROOM" as RoomTypeCode,
  amenitiesText: "4K Projector, Podium Audio, Central AC",
  description: "",
  image: "",
  requiresApproval: false,
  isActive: true,
  sortOrder: 0,
};

export function AdminRoomsPanel({
  mode,
  userName,
  userEmail,
}: AdminRoomsPanelProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>("calendar");
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [allBookings, setAllBookings] = useState<RoomBookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [bookingPage, setBookingPage] = useState(1);
  const [viewMode, setViewMode] = useState<EditorViewMode>("normal");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Room modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);
  const [form, setForm] = useState(BLANK_ROOM_FORM);
  const [saving, setSaving] = useState(false);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingRoom(null);
  }, []);
  useModalLock(modalOpen, closeModal);

  const loadAdminRoomData = useCallback(async () => {
    if (mode !== "ADMIN") return;
    setLoading(true);
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        fetch("/api/rooms?includeInactive=true&includeBookings=false"),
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
        setAllBookings(bookingsData.items);
      }
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void loadAdminRoomData();
  }, [loadAdminRoomData]);

  const pendingCount = useMemo(
    () => allBookings.filter((b) => b.status === "PENDING").length,
    [allBookings]
  );

  const filteredBookings = useMemo(() => {
    if (statusFilter === "ALL") return allBookings;
    return allBookings.filter((b) => b.status === statusFilter);
  }, [allBookings, statusFilter]);

  const pagedBookings = useMemo(() => {
    const start = (bookingPage - 1) * BOOKINGS_PAGE_SIZE;
    return filteredBookings.slice(start, start + BOOKINGS_PAGE_SIZE);
  }, [filteredBookings, bookingPage]);

  if (mode === "FACULTY") {
    return (
      <RoomBookingCalendar
        embeddedInPortal
        viewerRole="FACULTY"
        viewerName={userName}
        viewerEmail={userEmail}
      />
    );
  }

  function openCreateRoom() {
    setEditingRoom(null);
    setForm({
      ...BLANK_ROOM_FORM,
      sortOrder: rooms.length + 1,
    });
    setModalOpen(true);
  }

  function openEditRoom(room: RoomItem) {
    setEditingRoom(room);
    setForm({
      code: room.code,
      name: room.name,
      building: room.building,
      floor: room.floor ?? "",
      capacity: room.capacity,
      roomType: room.roomType,
      amenitiesText: room.amenities.join(", "),
      description: room.description ?? "",
      image: room.image ?? "",
      requiresApproval: room.requiresApproval,
      isActive: room.isActive,
      sortOrder: room.sortOrder,
    });
    setModalOpen(true);
  }

  async function saveRoomModal(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        code: form.code,
        name: form.name,
        building: form.building,
        floor: form.floor,
        capacity: Number(form.capacity),
        roomType: form.roomType,
        amenities: form.amenitiesText,
        description: form.description,
        image: form.image,
        requiresApproval: form.requiresApproval,
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder),
      };

      const res = editingRoom
        ? await apiMutate(`/api/rooms/${editingRoom.id}`, "PATCH", payload)
        : await apiMutate("/api/rooms", "POST", payload);
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        alert(data.error || "Failed to save room.");
        return;
      }
      setModalOpen(false);
      setMsg(
        editingRoom
          ? `Updated room "${form.code} — ${form.name}".`
          : `Added new room "${form.code} — ${form.name}".`
      );
      await loadAdminRoomData();
    } finally {
      setSaving(false);
    }
  }

  async function removeRoom(room: RoomItem) {
    if (
      !confirm(
        `Delete room "${room.code} — ${room.name}"? All associated bookings will also be deleted.`
      )
    ) {
      return;
    }
    const res = await apiMutate(`/api/rooms/${room.id}`, "DELETE");
    if (res.ok) {
      setMsg(`Deleted room "${room.code}".`);
      await loadAdminRoomData();
    }
  }

  async function handleBookingDecision(
    id: string,
    action: "approve" | "reject" | "cancel" | "delete"
  ) {
    const res =
      action === "delete"
        ? await apiMutate(`/api/rooms/bookings/${id}`, "DELETE", {
            action: "delete",
          })
        : await apiMutate(`/api/rooms/bookings/${id}`, "PATCH", { action });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      alert(data.error || "Could not update booking.");
      return;
    }
    setMsg(`Booking updated (${action}).`);
    await loadAdminRoomData();
  }

  return (
    <div className="space-y-6">
      {/* Admin Sub-Tabs */}
      <div className="bg-white border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("calendar")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              subTab === "calendar"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" /> Booking Calendar
          </button>

          <button
            type="button"
            onClick={() => setSubTab("approvals")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              subTab === "approvals"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" /> All Bookings & Approvals
            {pendingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab("rooms")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              subTab === "rooms"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Manage Rooms ({rooms.length})
          </button>
        </div>

        {subTab === "rooms" && (
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle mode={viewMode} onChange={setViewMode} />
            <button
              type="button"
              onClick={openCreateRoom}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Room
            </button>
          </div>
        )}
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center justify-between">
          <span>{msg}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="text-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {subTab === "calendar" && (
        <RoomBookingCalendar
          embeddedInPortal
          viewerRole="ADMIN"
          viewerName={userName || "Department Administrator"}
          viewerEmail={userEmail}
          onBookingMutated={() => void loadAdminRoomData()}
        />
      )}

      {subTab === "approvals" && (
        <div className="bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-slate-900">
                Room Allotment Log & Approval Queue
              </h2>
              <p className="text-xs text-slate-500">
                Review faculty requests for approval-gated halls or manage upcoming allotments.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "PENDING", "CONFIRMED", "CANCELLED", "REJECTED"].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setBookingPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                      statusFilter === st
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Loading bookings...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200">
              No room bookings match this filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200">
              {pagedBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-900 text-white">
                        {b.roomCode || "ROOM"}
                      </span>
                      <span className="font-mono text-xs text-slate-700 font-semibold">
                        {b.bookingDate} · {b.startTime}–{b.endTime}
                      </span>
                      {b.status === "CONFIRMED" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> CONFIRMED
                        </span>
                      ) : b.status === "PENDING" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                          <Clock className="w-3 h-3" /> PENDING APPROVAL
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          <XCircle className="w-3 h-3" /> {b.status}
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-sm text-slate-900">
                      {b.title}{" "}
                      <span className="font-normal text-xs text-slate-500">
                        ({b.roomName})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Requested by <strong>{b.bookedByName}</strong>{" "}
                      {b.bookedByEmail ? `(${b.bookedByEmail})` : ""} ·{" "}
                      {b.purposeCategory}
                    </p>
                    {b.notes && (
                      <p className="text-xs text-slate-500">Notes: {b.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleBookingDecision(b.id, "approve")
                          }
                          className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleBookingDecision(b.id, "reject")
                          }
                          className="px-3 py-1.5 bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {(b.status === "CONFIRMED" || b.status === "PENDING") && (
                      <button
                        type="button"
                        onClick={() => handleBookingDecision(b.id, "cancel")}
                        className="px-3 py-1.5 border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel Slot
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Permanently remove this booking log?")) {
                          void handleBookingDecision(b.id, "delete");
                        }
                      }}
                      className="p-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <PaginationControls
            currentPage={bookingPage}
            totalItems={filteredBookings.length}
            pageSize={BOOKINGS_PAGE_SIZE}
            itemLabel="bookings"
            onPageChange={(p) => setBookingPage(p)}
          />
        </div>
      )}

      {subTab === "rooms" && (
        <>
          {viewMode === "excel" ? (
            <ExcelGridEditor<RoomItem & Record<string, unknown>>
              title="Rooms & Venues — Excel Sheet Mode"
              subtitle="Edit room codes, capacities, amenities, and approval rules inline, then save all changes in one click."
              columns={ROOM_COLUMNS}
              rows={rooms as Array<RoomItem & Record<string, unknown>>}
              getRowId={(r) => r.id}
              createEmptyRow={() => ({
                ...BLANK_ROOM_FORM,
                amenities: ["Projector", "AC"],
                sortOrder: rooms.length + 1,
              })}
              onOpenFullEditor={(row) => openEditRoom(row)}
              onDeleteRow={(row) => void removeRoom(row)}
              onSaveChanges={async (changes) => {
                let saved = 0;
                let failed = 0;
                const errors: string[] = [];
                for (const { row, isNew } of changes) {
                  const res = isNew
                    ? await apiMutate("/api/rooms", "POST", row)
                    : await apiMutate(`/api/rooms/${row.id}`, "PATCH", row);
                  const data = (await res.json()) as {
                    ok: boolean;
                    error?: string;
                  };
                  if (res.ok && data.ok) {
                    saved++;
                  } else {
                    failed++;
                    errors.push(data.error || `Failed row ${row.code}`);
                  }
                }
                await loadAdminRoomData();
                return { saved, failed, errors };
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-900 text-white">
                        {room.code}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!room.isActive && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700">
                            INACTIVE
                          </span>
                        )}
                        {room.requiresApproval && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-900">
                            APPROVAL
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="font-serif text-lg text-slate-900">
                      {room.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {room.building}
                      {room.floor ? ` · ${room.floor}` : ""} ·{" "}
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 inline" /> {room.capacity}{" "}
                        seats
                      </span>
                    </p>
                    {room.description && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {room.description}
                      </p>
                    )}
                    {room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {room.amenities.slice(0, 4).map((a) => (
                          <span
                            key={a}
                            className="px-2 py-0.5 text-[10px] bg-slate-50 border border-slate-200 text-slate-600"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openEditRoom(room)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRoom(room)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Room Create/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-serif text-xl text-slate-900">
                {editingRoom ? `Edit Room: ${editingRoom.code}` : "Add New Department Room"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveRoomModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room Code *
                  </label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="MME-SH1"
                    className="w-full px-3 py-2 border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Prof. B. R. Nijhawan Seminar Hall"
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room Type
                  </label>
                  <select
                    value={form.roomType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        roomType: e.target.value as RoomTypeCode,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    <option value="SEMINAR_HALL">Seminar Hall</option>
                    <option value="CLASSROOM">Classroom</option>
                    <option value="CONFERENCE_ROOM">Conference Room</option>
                    <option value="MEETING_ROOM">Meeting Room</option>
                    <option value="LAB_DISCUSSION">Lab Discussion</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Capacity (Seats)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    required
                    value={form.capacity}
                    onChange={(e) =>
                      setForm({ ...form, capacity: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Building
                  </label>
                  <input
                    value={form.building}
                    onChange={(e) =>
                      setForm({ ...form, building: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Floor / Wing
                  </label>
                  <input
                    value={form.floor}
                    onChange={(e) =>
                      setForm({ ...form, floor: e.target.value })
                    }
                    placeholder="1st Floor, East Wing"
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amenities (comma separated)
                </label>
                <input
                  value={form.amenitiesText}
                  onChange={(e) =>
                    setForm({ ...form, amenitiesText: e.target.value })
                  }
                  placeholder="4K Projector, Podium Mic, Video Conferencing, Central AC"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Usage Notes
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <CloudinaryImageUpload
                label="Room Photo (Optional)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="rooms"
              />

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.requiresApproval}
                    onChange={(e) =>
                      setForm({ ...form, requiresApproval: e.target.checked })
                    }
                  />
                  Require Admin approval for faculty bookings
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                  />
                  Active & visible in calendar
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Saving..."
                    : editingRoom
                      ? "Save Changes"
                      : "Create Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
