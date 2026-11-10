"use client";

import React, { useState } from "react";
import { Play, X } from "lucide-react";
import Image from "next/image";

interface VideoModalProps {
  title: string;
  poster: string;
  youtubeId?: string;
  videoSrc?: string;
  caption?: string;
  className?: string;
}

export function VideoModal({
  title,
  poster,
  youtubeId = "dQw4w9WgXcQ",
  caption,
  className = "",
}: VideoModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <div
        className={`group relative overflow-hidden bg-black aspect-video cursor-pointer border border-token-subtle ${className}`}
        onClick={() => setIsPlaying(true)}
        role="button"
        tabIndex={0}
        aria-label={`Play video: ${title}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsPlaying(true);
          }
        }}
      >
        <Image
          src={poster}
          alt={title}
          fill
          className="object-cover opacity-85 group-hover:opacity-95 group-hover:scale-105 transition-all duration-700 ease-out"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 60vw"
        />

        {/* Cinematic gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40 pointer-events-none" />

        {/* Centered Large Play Button (Matching Slide 10) */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[var(--color-brand-copper)] text-white flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#B34E22]">
            <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-current ml-1" />
          </div>
        </div>

        {/* Video Bottom Title Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white pointer-events-none">
          <span className="font-sans text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-brand-amber)] block mb-1">
            FEATURED VIDEO
          </span>
          <h3 className="font-sans text-base sm:text-xl font-bold uppercase tracking-wider text-white">
            {title}
          </h3>
          {caption && (
            <p className="text-xs sm:text-sm text-white/80 line-clamp-1 mt-1 font-light">
              {caption}
            </p>
          )}
        </div>
      </div>

      {/* Accessible Interactive Video Modal */}
      {isPlaying && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setIsPlaying(false)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black rounded-none border border-white/20 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsPlaying(false)}
              className="absolute top-3 right-3 z-10 p-2 bg-black/80 hover:bg-black text-white rounded-none border border-white/20 transition-colors focus-ring"
              aria-label="Close video player"
            >
              <X className="w-5 h-5" />
            </button>

            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </>
  );
}

