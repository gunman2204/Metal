"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  aspectRatio?: string;
  category?: string;
}

interface LightboxProps {
  images: GalleryImage[];
  className?: string;
}

export function ImageGalleryWithLightbox({ images, className = "" }: LightboxProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setSelectedIndex(index);
  const closeLightbox = () => setSelectedIndex(null);

  const prevImage = useCallback(() => {
    setSelectedIndex((current) =>
      current !== null ? (current > 0 ? current - 1 : images.length - 1) : null
    );
  }, [images.length]);

  const nextImage = useCallback(() => {
    setSelectedIndex((current) =>
      current !== null ? (current < images.length - 1 ? current + 1 : 0) : null
    );
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") prevImage();
      else if (e.key === "ArrowRight") nextImage();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, prevImage, nextImage]);

  return (
    <>
      {/* Gallery Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
        {images.map((item, idx) => (
          <div
            key={idx}
            onClick={() => openLightbox(idx)}
            className="group relative cursor-pointer overflow-hidden bg-surface-elevated border border-token-subtle shadow-sm hover:border-token-accent transition-all duration-300 focus-ring"
            role="button"
            tabIndex={0}
            aria-label={`View image: ${item.alt}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openLightbox(idx);
              }
            }}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/10">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="p-2.5 bg-black/80 border border-white/20 text-white rounded-none">
                  <ZoomIn className="w-5 h-5" />
                </div>
              </div>
              {item.category && (
                <div className="absolute top-2 left-2 bg-surface-elevated/90 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-token-accent border border-token-subtle">
                  {item.category}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-token-subtle bg-surface-elevated">
              <p className="font-sans text-xs sm:text-sm font-medium text-token-primary line-clamp-1">
                {item.caption}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Accessible Lightbox Modal */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Image Preview Lightbox"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-50 p-2.5 rounded-none border border-white/20 bg-black/80 hover:bg-black text-white transition-colors focus-ring"
            aria-label="Close image lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Left / Prev Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            className="absolute left-4 z-50 p-2.5 rounded-none border border-white/20 bg-black/80 hover:bg-black text-white transition-colors focus-ring"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right / Next Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            className="absolute right-4 z-50 p-2.5 rounded-none border border-white/20 bg-black/80 hover:bg-black text-white transition-colors focus-ring"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Main Image Container */}
          <div
            className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[65vh] max-h-[700px]">
              <Image
                src={images[selectedIndex].src}
                alt={images[selectedIndex].alt}
                fill
                className="object-contain"
                sizes="(max-width: 1200px) 100vw, 1200px"
                priority
              />
            </div>
            <div className="mt-4 text-center max-w-2xl text-white">
              <p className="font-sans text-sm sm:text-base font-medium">
                {images[selectedIndex].caption}
              </p>
              <p className="font-mono text-xs text-white/60 mt-1">
                Image {selectedIndex + 1} of {images.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
