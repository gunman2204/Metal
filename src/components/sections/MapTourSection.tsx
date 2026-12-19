"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { Reveal } from "@/motion/Reveal";
import { VideoModal } from "@/components/media/VideoModal";
import { SITE_CONFIG } from "@/config/site";
import type { MediaItem } from "@/types";

interface MapTourSectionProps {
  mediaItems?: MediaItem[];
}

export function MapTourSection({ mediaItems = [] }: MapTourSectionProps) {
  const primaryTour =
    mediaItems.find((m) => m.category === "tour") ?? mediaItems[0];

  const googleMapsUrl =
    "https://www.google.com/maps/search/?api=1&query=Department+of+Metallurgical+and+Materials+Engineering+IIT+Kharagpur";
  const googleEmbedUrl =
    "https://maps.google.com/maps?q=Department+of+Metallurgical+and+Materials+Engineering,+IIT+Kharagpur&t=&z=16&ie=UTF8&iwloc=&output=embed";

  return (
    <section className="theme-light bg-surface-sunken text-token-primary py-16 sm:py-24 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 sm:mb-12">
          <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-token-accent block mb-2">
            CAMPUS LOCATION & VIRTUAL TOUR
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-token-primary">
            Visit & Explore Our Department
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column (6 cols): Interactive Campus Map */}
          <Reveal className="lg:col-span-6 flex flex-col bg-surface-base border border-token-subtle shadow-sm overflow-hidden">
            <div className="relative w-full h-[290px] sm:h-[340px] bg-slate-200 border-b border-token-subtle">
              <iframe
                title="Department of Metallurgical and Materials Engineering, IIT Kharagpur Map"
                src={googleEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-1">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-token-accent">
                  <MapPin className="w-3.5 h-3.5 shrink-0" /> Campus Location
                </div>
                <p className="font-serif text-lg text-token-primary">
                  MME Main Academic Complex
                </p>
                <p className="text-xs text-token-muted">
                  {SITE_CONFIG.address.institute}, {SITE_CONFIG.address.city},{" "}
                  {SITE_CONFIG.address.state} {SITE_CONFIG.address.postalCode}
                </p>
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-surface-elevated border border-token-subtle hover:border-token-accent text-xs font-bold uppercase tracking-wider text-token-primary hover:text-token-accent transition-colors shrink-0 self-start sm:self-center"
              >
                Directions <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </Reveal>

          {/* Right Column (6 cols): Department Tour Video */}
          <Reveal delay={0.1} className="lg:col-span-6 flex flex-col bg-surface-base border border-token-subtle shadow-sm overflow-hidden">
            <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between">
              <VideoModal
                title={
                  primaryTour?.title ?? "Department & Laboratory Virtual Tour"
                }
                poster={
                  primaryTour?.poster ??
                  primaryTour?.src ??
                  "/media/lab-tour.jpg"
                }
                youtubeId={primaryTour?.youtubeId ?? "vBfnZ4s99Kk"}
                caption={
                  primaryTour?.caption ??
                  "Take a guided walk through IIT Kharagpur’s electron microscopy, Gleeble thermo-mechanical, and foundry facilities."
                }
                className="border-0 shadow-none"
              />
            </div>

            <div className="px-5 py-4 border-t border-token-subtle bg-surface-elevated/60 flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-token-accent block">
                  ON-DEMAND REEL
                </span>
                <p className="font-serif text-base text-token-primary">
                  Inside the MME Laboratories
                </p>
              </div>
              <Link
                href="/facilities"
                className="px-4 py-2 bg-surface-base border border-token-subtle hover:border-token-accent text-xs font-bold uppercase tracking-wider text-token-primary hover:text-token-accent transition-colors shrink-0"
              >
                Explore Labs
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
