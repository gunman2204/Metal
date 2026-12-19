"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Calendar, CheckCircle2, MapPin, Search, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { VideoModal } from "@/components/media/VideoModal";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { LaboratoryFacility, MediaItem } from "@/types";

type FacilitiesTab = "labs" | "tour";

const LABS_PAGE_SIZE = 4;

interface FacilitiesTabbedContentProps {
  facilities: LaboratoryFacility[];
  tourMedia?: MediaItem;
}

export function FacilitiesTabbedContent({
  facilities,
  tourMedia,
}: FacilitiesTabbedContentProps) {
  const [activeTab, setActiveTab] = useState<FacilitiesTab>("labs");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get("tab") as FacilitiesTab | null;
      if (qTab && ["labs", "tour"].includes(qTab)) {
        setActiveTab(qTab);
        return;
      }
      if (window.location.hash.toLowerCase() === "#virtual-tour") {
        setActiveTab("tour");
      }
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, []);

  function switchTab(next: FacilitiesTab) {
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    url.hash = "";
    window.history.replaceState(null, "", url.toString());
  }

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const f of facilities) if (f.category) set.add(f.category);
    return ["ALL", ...Array.from(set)];
  }, [facilities]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      if (categoryFilter !== "ALL" && f.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.facultyInCharge.toLowerCase().includes(q) ||
        f.keyEquipment.some((eq) => eq.toLowerCase().includes(q))
      );
    });
  }, [facilities, categoryFilter, search]);

  const pagedLabs = useMemo(() => {
    const start = (page - 1) * LABS_PAGE_SIZE;
    return filteredLabs.slice(start, start + LABS_PAGE_SIZE);
  }, [filteredLabs, page]);

  return (
    <div
      ref={topRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8"
    >
      <SectionTabs<FacilitiesTab>
        tabs={[
          { id: "labs", label: "Laboratories", count: facilities.length },
          { id: "tour", label: "Virtual Lab Tour & Booking" },
        ]}
        activeTab={activeTab}
        onChange={switchTab}
      />

      {activeTab === "labs" && (
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setPage(1);
                  }}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-[#0F1B24] text-white border-[#0F1B24]"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search lab or equipment..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {pagedLabs.length === 0 ? (
            <div className="bg-white border border-slate-300 p-10 text-center text-sm text-slate-500">
              No laboratories match your filter.
            </div>
          ) : (
            <div className="space-y-6">
              {pagedLabs.map((facility) => (
                <div
                  key={facility.id}
                  id={facility.slug}
                  className="bg-white border border-slate-300 overflow-hidden shadow-sm"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                    <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] w-full bg-slate-900">
                      <Image
                        src={facility.image}
                        alt={facility.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 40vw"
                      />
                      <div className="absolute top-4 left-4 bg-[#0F1B24]/90 px-3 py-1 font-mono text-xs font-bold text-[var(--color-brand-amber)] border border-white/15">
                        {facility.category.toUpperCase()}
                      </div>
                    </div>

                    <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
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

                      <ul className="space-y-1.5 text-xs sm:text-sm text-token-secondary">
                        {facility.keyEquipment.map((eq, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-token-accent shrink-0 mt-0.5" />
                            <span>{eq}</span>
                          </li>
                        ))}
                      </ul>

                      {facility.bookingPolicy && (
                        <div className="pt-3 border-t border-slate-200 text-xs text-token-muted flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-token-accent shrink-0" />
                          <span>{facility.bookingPolicy}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <PaginationControls
            currentPage={page}
            totalItems={filteredLabs.length}
            pageSize={LABS_PAGE_SIZE}
            itemLabel="laboratories"
            onPageChange={(p) => {
              setPage(p);
              topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </section>
      )}

      {activeTab === "tour" && (
        <section id="virtual-tour" className="space-y-8">
          <div className="bg-white border border-slate-300 p-4 sm:p-6 shadow-sm space-y-4">
            <div>
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
                ON-DEMAND REEL
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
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
              className="shadow-md"
            />
          </div>

          <div className="theme-dark bg-[#0F1B24] text-white p-8 sm:p-10 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="font-serif text-2xl text-white">
                Equipment Booking & External Usage
              </h3>
              <p className="font-sans text-sm text-slate-300 mt-2 max-w-xl">
                Major facilities such as FEG-TEM, FEG-SEM, and Gleeble 3800 are accessible to researchers across India through the Central Research Facility (CRF) portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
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
      )}
    </div>
  );
}
