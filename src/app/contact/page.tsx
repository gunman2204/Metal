import React from "react";
import { SITE_CONFIG } from "@/config/site";
import { getSiteConfigSetting } from "@/lib/cms";
import { ContactInquiryForm } from "@/components/contact/ContactInquiryForm";
import { MapPin, Phone, Mail, Train, Plane, Car, ExternalLink } from "lucide-react";

export const revalidate = 60;

export const metadata = {
  title: "Contact Us & Directions | MME IIT Kharagpur",
  description:
    "Official contact information, physical location, campus directions, and communication channels for the Department of Metallurgical & Materials Engineering, IIT Kharagpur.",
};

export default async function ContactPage() {
  const siteSettings = await getSiteConfigSetting();

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pb-20">
      {/* Page Header */}
      <section className="theme-dark bg-[#0F1B24] text-white pt-28 sm:pt-36 pb-12 sm:pb-14 border-b border-white/10 mb-14 sm:mb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[var(--color-brand-amber)] block mb-3">
            CONTACT US
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white max-w-4xl leading-[1.12]">
            Get in Touch & Visit Us.
          </h1>
          <p className="font-sans text-base sm:text-lg text-slate-300 mt-4 max-w-3xl font-light leading-relaxed">
            Reach out to the Head of Department, faculty principal investigators, or administrative staff for academic inquiries, industrial research collaborations, and campus visits.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column (5 cols): Contact Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Postal Address */}
            <div className="p-6 sm:p-8 bg-surface-elevated border border-token-subtle shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-token-accent mb-2">
                <MapPin className="w-5 h-5" />
                <span className="font-sans text-xs font-bold uppercase tracking-wider">
                  Physical Address
                </span>
              </div>
              <p className="font-sans text-sm sm:text-base text-token-primary font-semibold">
                {SITE_CONFIG.address.department}
              </p>
              <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed">
                {SITE_CONFIG.address.institute}
                <br />
                {SITE_CONFIG.address.street}, {SITE_CONFIG.address.city}
                <br />
                {SITE_CONFIG.address.state} - {SITE_CONFIG.address.postalCode}, {SITE_CONFIG.address.country}
              </p>
            </div>

            {/* Electronic Contacts */}
            <div className="p-6 sm:p-8 bg-surface-elevated border border-token-subtle shadow-sm space-y-4">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-token-accent block">
                Direct Communications
              </span>

              <div className="space-y-3 text-xs sm:text-sm text-token-secondary">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-token-accent shrink-0" />
                  <div>
                    <span className="block text-token-muted text-[11px]">Department Office:</span>
                    <a href={`mailto:${siteSettings.email}`} className="text-token-primary font-medium hover:underline">
                      {siteSettings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-token-accent shrink-0" />
                  <div>
                    <span className="block text-token-muted text-[11px]">Head of Department:</span>
                    <a href={`mailto:${siteSettings.hodEmail}`} className="text-token-primary font-medium hover:underline">
                      {siteSettings.hodEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-token-accent shrink-0" />
                  <div>
                    <span className="block text-token-muted text-[11px]">Telephone / PBX:</span>
                    <span className="text-token-primary font-medium">
                      {siteSettings.phone}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="p-6 bg-surface-sunken border border-token-subtle space-y-3">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-token-primary block">
                Institute Portals
              </span>
              <div className="space-y-2 text-xs">
                <a
                  href={SITE_CONFIG.links.iitkgp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-token-secondary hover:text-token-accent"
                >
                  <span>IIT Kharagpur Main Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SITE_CONFIG.links.erp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-token-secondary hover:text-token-accent"
                >
                  <span>ERP Academic System</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SITE_CONFIG.links.centralLibrary}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-token-secondary hover:text-token-accent"
                >
                  <span>Central Library Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): How to Reach Directions */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-surface-elevated border border-token-subtle p-8 sm:p-10 shadow-sm space-y-6">
              <div>
                <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
                  TRAVEL GUIDE
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
                  How to Reach IIT Kharagpur
                </h2>
                <p className="font-sans text-sm text-token-muted mt-2">
                  Kharagpur is well connected to Kolkata and all major metropolitan cities across India by express trains and highway corridors.
                </p>
              </div>

              <div className="space-y-6 divide-y divide-token-subtle pt-2">
                {/* Train */}
                <div className="pt-4 first:pt-0 flex items-start gap-4">
                  <div className="p-3 bg-surface-sunken border border-token-subtle text-token-accent rounded-none shrink-0">
                    <Train className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-sans text-base font-bold text-token-primary">
                      By Train (Kharagpur Junction - KGP)
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed">
                      Kharagpur Railway Junction is one of the largest railway junctions in India, connected directly to Howrah / Kolkata (approx. 1.5 to 2 hours via express EMU and Shatabdi trains). Taxis, autorickshaws, and e-rickshaws are readily available from the station to the IIT Kharagpur main campus gate (5 km).
                    </p>
                  </div>
                </div>

                {/* Air */}
                <div className="pt-6 flex items-start gap-4">
                  <div className="p-3 bg-surface-sunken border border-token-subtle text-token-accent rounded-none shrink-0">
                    <Plane className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-sans text-base font-bold text-token-primary">
                      By Air (Kolkata Airport - CCU)
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed">
                      The nearest major airport is Netaji Subhash Chandra Bose International Airport (CCU) in Kolkata, situated approximately 140 km from the campus. Pre-paid airport taxis take around 2.5 to 3 hours via NH-16 (Kona Expressway - NH-6).
                    </p>
                  </div>
                </div>

                {/* Road */}
                <div className="pt-6 flex items-start gap-4">
                  <div className="p-3 bg-surface-sunken border border-token-subtle text-token-accent rounded-none shrink-0">
                    <Car className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-sans text-base font-bold text-token-primary">
                      By Road (From Kolkata / Howrah)
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-token-secondary leading-relaxed">
                      Follow NH-16 straight towards Kharagpur / Medinipur. Take the exit ramp at Chowringhee roundabout towards IIT Kharagpur campus.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Campus Visitor Instructions */}
            <div className="p-6 bg-[#15212A] text-white border border-white/10 shadow-md space-y-3">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--color-brand-amber)]">
                Campus Entry Guidelines
              </span>
              <p className="font-sans text-xs sm:text-sm text-white/80 leading-relaxed">
                Visitors are requested to carry valid government-issued photo identification (Aadhaar / Voter ID / Passport) for registration at the institute security entry gates (Main Gate or Puri Gate).
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <ContactInquiryForm />
        </div>
      </div>
    </main>
  );
}
