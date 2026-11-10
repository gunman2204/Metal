"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/motion/Reveal";

interface DirectoryCardProps {
  number: string;
  title: string;
  description: string;
  image: string;
  href: string;
  index: number;
}

function DirectoryCard({
  number,
  title,
  description,
  image,
  href,
  index,
}: DirectoryCardProps) {
  return (
    <Reveal index={index} className="h-full">
      <Link
        href={href}
        className="group flex flex-col h-full bg-surface-elevated border border-token-subtle overflow-hidden transition-all duration-300 hover:shadow-lg focus-ring"
      >
        {/* Top Image Frame with Hover Zoom */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute top-3 right-3 bg-surface-elevated/90 backdrop-blur-sm p-1.5 rounded-none border border-token-subtle">
            <ArrowUpRight className="w-4 h-4 text-token-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-7 flex flex-col justify-between flex-1 border-t border-token-subtle">
          <div>
            <span className="font-mono text-xs font-bold text-token-accent tracking-widest block mb-2">
              {number}
            </span>
            <h3 className="font-sans text-base sm:text-lg font-bold uppercase tracking-[0.08em] text-token-primary transition-transform duration-300 group-hover:translate-x-1.5">
              {title}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-token-muted mt-2 font-normal leading-relaxed">
              {description}
            </p>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export function ExploreSection() {
  const cards = [
    {
      number: "01",
      title: "OUR PEOPLE",
      description: "Faculty, researchers and staff",
      image: "/media/people-overview.jpg",
      href: "/people",
    },
    {
      number: "02",
      title: "RESEARCH",
      description: "Projects, discoveries and publications",
      image: "/media/microstructure-sem.jpg",
      href: "/research",
    },
    {
      number: "03",
      title: "ACADEMICS",
      description: "Programs, courses and resources",
      image: "/media/nanomaterials.jpg",
      href: "/academics",
    },
  ];

  return (
    <section className="theme-light bg-surface-base text-token-primary py-20 sm:py-28 border-b border-token-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header telemetry and title (Slide 3) */}
        <Reveal className="mb-12 sm:mb-16">
          <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-token-accent block mb-3">
            EXPLORE
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.015em] text-token-primary">
            Explore the department
          </h2>
          <p className="font-sans text-base sm:text-lg text-token-muted mt-3 max-w-2xl font-normal leading-relaxed">
            Clear destinations. Strong academic identity. Minimal distractions.
          </p>
        </Reveal>

        {/* 3 Directory Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {cards.map((card, idx) => (
            <DirectoryCard
              key={card.number}
              index={idx}
              number={card.number}
              title={card.title}
              description={card.description}
              image={card.image}
              href={card.href}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

