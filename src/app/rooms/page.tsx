import React from "react";
import { getCurrentSession } from "@/lib/admin-auth";
import { listBookings, listRooms } from "@/lib/rooms-service";
import { RoomBookingCalendar } from "@/components/rooms/RoomBookingCalendar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Room Allotment & Booking Calendar | MME IIT Kharagpur",
  description:
    "Interactive room allotment and calendar booking system for seminar halls, lecture classrooms, and conference rooms in the Department of Metallurgical & Materials Engineering.",
};

export default async function RoomsPage() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;

  const session = await getCurrentSession();
  const [rooms, bookings] = await Promise.all([
    listRooms(false),
    listBookings({ month: currentMonth }, session),
  ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          SPACE & VENUE ALLOTMENT
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          Department Room Allotment & Booking Calendar
        </h1>
        <p className="font-sans text-base sm:text-lg text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          View live schedules for seminar halls, smart classrooms, and committee conference rooms. Faculty members with{" "}
          <span className="font-mono text-sm">@iitkgp.ac.in</span> credentials and administrators can reserve open time slots directly on the calendar.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RoomBookingCalendar
          initialRooms={rooms}
          initialBookings={bookings}
          viewerRole={session?.role ?? null}
          viewerName={session?.name}
          viewerEmail={session?.email}
        />
      </div>
    </main>
  );
}
