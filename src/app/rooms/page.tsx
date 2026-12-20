import React from "react";
import Link from "next/link";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { getCurrentSession, verifyActiveSession } from "@/lib/admin-auth";
import { listBookings, listRooms } from "@/lib/rooms-service";
import { RoomBookingCalendar } from "@/components/rooms/RoomBookingCalendar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Faculty Room Allotment & Booking Calendar | MME IIT Kharagpur",
  description:
    "Restricted faculty and administrator portal for booking seminar halls, classrooms, and conference rooms in the Department of Metallurgical & Materials Engineering.",
  robots: { index: false, follow: false },
};

export default async function RoomsPage() {
  const rawSession = await getCurrentSession();
  const session = await verifyActiveSession(rawSession);

  // Strictly block unauthenticated visitors from reading room schedules or bookings
  if (!session) {
    return (
      <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
        <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
              RESTRICTED FACULTY PORTAL
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
              Department Room Allotment & Booking
            </h1>
          </div>
        </section>

        <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
          <div className="bg-white border border-slate-300 border-t-4 border-t-[var(--color-brand-copper)] p-8 sm:p-10 shadow-sm text-center space-y-5">
            <div className="w-12 h-12 mx-auto bg-slate-100 border border-slate-300 flex items-center justify-center">
              <Lock className="w-6 h-6 text-[#0F1B24]" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl text-slate-900">
                Faculty & Admin Access Only
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Room availability and hall booking are strictly restricted to authorized{" "}
                <strong className="text-slate-900">IIT Kharagpur MME Faculty</strong>{" "}
                (<span className="font-mono text-xs">@iitkgp.ac.in</span>) and Department Administrators.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/admin"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-brand-copper)] hover:bg-[#9A3412] text-white text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto"
              >
                <ShieldCheck className="w-4 h-4" />
                Sign In to Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;

  const [rooms, bookings] = await Promise.all([
    listRooms(false),
    listBookings({ month: currentMonth }, session),
  ]);

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            FACULTY & ADMIN PORTAL
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
            Department Room Allotment & Booking Calendar
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-4 max-w-3xl font-light leading-relaxed">
            Reserve seminar halls, smart classrooms, and committee conference rooms. Signed in as{" "}
            <span className="font-mono text-sm text-amber-300">
              {session.email || session.name}
            </span>.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RoomBookingCalendar
          initialRooms={rooms}
          initialBookings={bookings}
          viewerRole={session.role}
          viewerName={session.name}
          viewerEmail={session.email}
        />
      </div>
    </main>
  );
}
