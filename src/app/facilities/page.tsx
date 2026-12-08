import React from "react";
import Image from "next/image";
import { getFacilities, getMediaItems } from "@/lib/cms";
import { VideoModal } from "@/components/media/VideoModal";

export const revalidate = 60;
import { CheckCircle2, MapPin, User, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Laboratories & Facilities | Characterization, Gleeble & Additive Labs",
  description:
    "Explore advanced research facilities at IIT Kharagpur MME: Field Emission TEM, FEG-SEM EBSD, Gleeble 3800 simulator, laser additive manufacturing, and high-performance computation.",
};

export default async function FacilitiesPage() {
  const [facilities, mediaItems] = await Promise.all([
    getFacilities(),
    getMediaItems(),
  ]);
  const tourMedia =
    mediaItems.find((m) => m.category === "tour") ?? mediaItems[0];

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
          LABORATORIES & FACILITIES
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-token-primary max-w-4xl leading-[1.12]">
          World-Class Characterization & Testing Infrastructure.
        </h1>
        <p className="font-sans text-lg sm:text-xl text-token-muted mt-4 max-w-3xl font-light leading-relaxed">
          Equipped with premier instrumentation for atomic-resolution electron microscopy, dynamic thermo-mechanical physical simulation, and advanced materials processing.
        </p>
      </div>

      {/* Virtual Lab Tour & Video Demonstration (Section 10) - Shade 2 Architectural Band */}
      <section id="virtual-tour" className="bg-surface-sunken py-16 sm:py-20 border-y border-token-subtle mb-20 sm:mb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
              ON-DEMAND REEL
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
              Virtual Laboratory Tour
            </h2>
          </div>

          <VideoModal
            title={
              tourMedia?.title ??
              "Inside MME Laboratories: High-Resolution Imaging & Thermo-Mechanical Testing"
            }
            poster={
              tourMedia?.poster ??
              tourMedia?.src ??
              "/media/facilities-advanced.jpg"
            }
            youtubeId={tourMedia?.youtubeId ?? "vBfnZ4s99Kk"}
            caption={
              tourMedia?.caption ??
              "Detailed walkthrough of the FEG-TEM, FEG-SEM, Gleeble 3800 simulator, and additive synthesis workstations."
            }
            className="shadow-xl"
          />
        </div>
      </section>

      {/* Facilities Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 sm:mb-28">
        <div className="space-y-16">
          {facilities.map((facility) => (
            <div
              key={facility.id}
              id={facility.slug}
              className="bg-surface-elevated border border-token-subtle overflow-hidden shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                {/* Image Frame */}
                <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] w-full bg-black/10">
                  <Image
                    src={facility.image}
                    alt={facility.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                  <div className="absolute top-4 left-4 bg-surface-elevated/90 px-3 py-1 font-mono text-xs font-bold text-token-accent border border-token-subtle">
                    {facility.category.toUpperCase()}
                  </div>
                </div>

                {/* Details */}
                <div className="lg:col-span-7 p-8 sm:p-12 space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
                      {facility.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-token-muted mt-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-token-accent" />
                        {facility.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-token-accent" />
                        In-Charge: {facility.facultyInCharge}
                      </span>
                    </div>
                  </div>

                  <p className="font-sans text-sm sm:text-base text-token-secondary leading-relaxed">
                    {facility.description}
                  </p>

                  {/* Key Equipment List */}
                  <div className="pt-2">
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-token-muted mb-2">
                      Major Instrumentation:
                    </h3>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-token-secondary">
                      {facility.keyEquipment.map((eq, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                          <span>{eq}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {facility.bookingPolicy && (
                    <div className="pt-3 border-t border-token-subtle text-xs text-token-muted flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-token-accent shrink-0" />
                      <span>{facility.bookingPolicy}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Equipment Booking & External Access Policy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="theme-dark bg-[#15212A] text-white p-8 sm:p-12 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
              Equipment Booking & External Usage
            </h3>
            <p className="font-sans text-sm sm:text-base text-white/70 mt-2 max-w-xl">
              Major facilities such as FEG-TEM, FEG-SEM, and Gleeble 3800 are accessible to researchers across India through the Central Research Facility (CRF) booking portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Button
              href="https://crf.iitkgp.ac.in"
              variant="primary"
              external
              withArrow
            >
              CRF Booking Portal
            </Button>
            <Button
              href="/contact"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
            >
              Lab In-Charge Contacts
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

