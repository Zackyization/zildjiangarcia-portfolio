"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiX } from "react-icons/fi";

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
      }
      if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  if (!images.length) return null;

  return (
    <div className="relative my-6">
      {/* Main Frame */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl liquid-glass p-1.5">
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-black/40">
          <Image
            src={images[currentIndex]}
            alt={`${alt} screenshot ${currentIndex + 1}`}
            fill
            className="object-cover"
          />
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          data-cursor="Zoom"
          aria-label="Open full-screen preview"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full liquid-glass-strong text-primary-text transition-transform hover:scale-105 hover:border-primary/50 cursor-pointer"
        >
          <FiMaximize2 size={15} aria-hidden="true" />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrevious}
              data-cursor="Prev"
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass-strong text-primary-text transition-transform hover:scale-105 hover:border-primary/50 cursor-pointer"
            >
              <FiChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              data-cursor="Next"
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass-strong text-primary-text transition-transform hover:scale-105 hover:border-primary/50 cursor-pointer"
            >
              <FiChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              type="button"
              key={image}
              onClick={() => setCurrentIndex(index)}
              data-cursor="View"
              className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                index === currentIndex
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-[var(--glass-border)] opacity-65 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt={`Thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl aspect-video overflow-hidden rounded-2xl liquid-glass-strong p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[currentIndex]}
              alt={`${alt} full view ${currentIndex + 1}`}
              fill
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close preview"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass-strong text-white hover:border-primary cursor-pointer"
            >
              <FiX size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
