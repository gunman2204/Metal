"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";

interface HighlightsBandSectionProps {
  researchImage?: string;
  facilitiesImage?: string;
  campusImage?: string;
}

export function HighlightsBandSection({
  researchImage = "/media/research-spotlight.jpg",
  facilitiesImage = "/media/facilities-advanced.jpg",
  campusImage = "/media/building_image.jpeg",
}: HighlightsBandSectionProps) {
  const pillars = [
    {
      eyebrow: "RESEARCH",
      title: "Materials for Tomorrow",
      description:
        "High-entropy alloys, green hydrogen ironmaking, additive manufacturing, and multiscale computational modeling.",
      image: researchImage,
      href: "/research",
      cta: "Explore Research",
    },
    {
      eyebrow: "ACADEMICS",
      title: "Programs & Scholarship",
      description:
        "Rigorous B.Tech, Dual Degree, M.Tech, and Ph.D. programs preparing metallurgical and materials leaders worldwide.",
      image: campusImage,
      href: "/academics",
      cta: "View Programs",
    },
    {
      eyebrow: "FACILITIES",
      title: "Advanced Laboratories",
      description:
        "Atomic-scale FEG-TEM and EBSD microscopy, Gleeble 3800 simulation, and national characterization infrastructure.",
      image: facilitiesImage,
      href: "/facilities",
      cta: "Tour Laboratories",
    },
  ];

  const stats = [
    { value: "70+", label: "Years of Excellence" },
    { value: "30+", label: "Research Faculty" },
    { value: "₹40+ Cr", label: "Active Sponsored Grants" },
    { value: "3,500+", label: "Global Alumni Network" },
  ];

  return (
    <section className="theme-light bg-white text-slate-900 py-20 sm:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
        {/* Harvard-Style Centered / Editorial Intro */}
        <Reveal className="max-w-3xl mx-auto text-center space-y-3">
          <span className="font-mono text-xs font-bold tracking-[0.22em] uppercase text-[var(--color-brand-copper)] block">
            EXPLORE THE DEPARTMENT
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-[-0.015em] text-[#0F1B24] leading-[1.12]">
            Advancing metals, materials, and discovery.
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-600 leading-relaxed">
            Uniting foundational physical metallurgy with modern computational science, clean energy, and aerospace engineering at IIT Kharagpur.
          </p>
        </Reveal>

        {/* 3 Visual Editorial Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {pillars.map((item, idx) => (
            <Reveal key={item.title} index={idx} className="h-full">
              <Link
                href={item.href}
                className="group flex flex-col h-full bg-[#F8FAFC] border border-slate-200 hover:border-[var(--color-brand-copper)] transition-all duration-300 shadow-xs hover:shadow-lg overflow-hidden"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                </div>

                <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between space-y-4">
                  <div className="space-y-2.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-brand-copper)] block">
                      {item.eyebrow}
                    </span>
                    <h3 className="font-serif text-2xl font-normal text-[#0F1B24] group-hover:text-[var(--color-brand-copper)] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-sans text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F1B24] group-hover:text-[var(--color-brand-copper)] pt-2 border-t border-slate-200 transition-colors">
                    {item.cta}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Institutional Figures Bar */}
        <Reveal
          delay={0.12}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-10 border-t border-slate-200"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center space-y-1.5">
              <p className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#B84315]">
                {stat.value}
              </p>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
