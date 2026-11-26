"use client";

import { useState } from "react";
import Image from "next/image";
import { FiExternalLink, FiMove } from "react-icons/fi";
import { CgFigma } from "react-icons/cg";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  alt: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Before",
  afterLabel = "After",
  alt,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="my-8">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl liquid-glass p-1.5 select-none">
        <div className="relative h-full w-full overflow-hidden rounded-xl">
          <Image
            src={afterSrc}
            alt={`${alt} after`}
            fill
            className="object-cover"
          />

          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <Image
              src={beforeSrc}
              alt={`${alt} before`}
              fill
              className="object-cover"
            />
          </div>

          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 font-outfit text-xs font-bold text-white backdrop-blur-md">
            {beforeLabel}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-primary/90 px-3 py-1 font-outfit text-xs font-bold text-white backdrop-blur-md">
            {afterLabel}
          </span>

          {/* Divider line + handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary shadow-[0_0_14px_var(--primary-glow)]"
            style={{ left: `${position}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-lg">
              <FiMove size={15} />
            </div>
          </div>

          <input
            type="range"
            min={5}
            max={95}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            data-cursor="Drag"
            aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      </div>
      <p className="mt-2 text-center font-outfit text-xs text-muted-text">
        Drag the slider to compare {beforeLabel} and {afterLabel}
      </p>
    </div>
  );
}

interface FigmaEmbedProps {
  url: string;
  title?: string;
}

export function FigmaEmbed({ url, title = "Figma Prototype" }: FigmaEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const embedSrc = `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`;

  return (
    <LiquidGlassCard className="my-8 p-4 sm:p-5" interactive={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--glass-border)]">
        <div className="inline-flex items-center gap-2 font-outfit text-sm font-bold text-primary-text">
          <CgFigma size={18} className="text-primary" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Figma"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] px-3 py-1 font-outfit text-xs font-semibold text-secondary-text transition-colors hover:border-primary/50 hover:text-primary"
        >
          <span>Open in Figma</span>
          <FiExternalLink size={12} aria-hidden="true" />
        </a>
      </div>

      {loaded ? (
        <div className="mt-4 aspect-video w-full overflow-hidden rounded-xl border border-[var(--glass-border)] bg-black/30">
          <iframe
            title={title}
            src={embedSrc}
            className="h-full w-full"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="mt-4 flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--glass-border-strong)] bg-black/15 p-6 text-center">
          <p className="font-outfit text-sm text-secondary-text max-w-md">
            Load the interactive Figma canvas right here, or jump straight to the file.
          </p>
          <button
            type="button"
            onClick={() => setLoaded(true)}
            data-cursor="Load"
            className="rounded-full bg-primary px-5 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-white transition-transform hover:scale-105 cursor-pointer"
          >
            Load Interactive Canvas
          </button>
        </div>
      )}
    </LiquidGlassCard>
  );
}

interface UxCalloutProps {
  friction: string;
  fix: string;
  result: string;
}

export function UxCallout({ friction, fix, result }: UxCalloutProps) {
  const items = [
    { label: "The Friction", text: friction, accent: "text-primary" },
    { label: "The Fix", text: fix, accent: "text-primary-text" },
    { label: "What Changed", text: result, accent: "text-primary-text" },
  ];

  return (
    <div className="not-prose my-8 grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => (
        <LiquidGlassCard key={item.label} className="p-5">
          <p
            className={`font-outfit text-xs font-bold uppercase tracking-[0.18em] ${item.accent}`}
          >
            {item.label}
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-secondary-text">
            {item.text}
          </p>
        </LiquidGlassCard>
      ))}
    </div>
  );
}
