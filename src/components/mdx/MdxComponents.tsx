"use client";

import { useState } from "react";
import Image from "next/image";
import { FiExternalLink, FiMove } from "react-icons/fi";
import { CgFigma } from "react-icons/cg";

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
    <div className="not-prose my-10">
      <div className="relative aspect-video w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)] select-none">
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

        {/* Divider line + handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[var(--accent)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-[var(--accent)] text-white">
            <FiMove size={15} />
          </div>
        </div>

        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-sm text-[var(--ink-muted)]">
        <span>{beforeLabel}</span>
        <span>Drag slider to compare</span>
        <span>{afterLabel}</span>
      </div>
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
    <div className="not-prose my-10 border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--hairline)]">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
          <CgFigma size={18} className="text-[var(--accent)]" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-[var(--hairline)] px-3 py-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>Open in Figma</span>
          <FiExternalLink size={13} aria-hidden="true" />
        </a>
      </div>

      {loaded ? (
        <div className="mt-4 aspect-video w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-base)]">
          <iframe
            title={title}
            src={embedSrc}
            className="h-full w-full"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="mt-4 flex aspect-video w-full flex-col items-center justify-center gap-4 border border-dashed border-[var(--hairline-strong)] bg-[var(--bg-base)] p-6 text-center">
          <p className="text-sm text-[var(--ink-secondary)] max-w-md">
            Load the interactive Figma canvas right here, or open the file
            directly.
          </p>
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-base)] transition-[background-color,color] duration-150 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            Load interactive canvas
          </button>
        </div>
      )}
    </div>
  );
}

interface UxCalloutProps {
  friction: string;
  fix: string;
  result: string;
}

export function UxCallout({ friction, fix, result }: UxCalloutProps) {
  const items = [
    { label: "The friction", text: friction, accent: true },
    { label: "The fix", text: fix, accent: false },
    { label: "What changed", text: result, accent: false },
  ];

  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-3 border-t border-b border-[var(--hairline)] divide-y md:divide-y-0 md:divide-x divide-[var(--hairline)]">
      {items.map((item) => (
        <div key={item.label} className="py-5 md:px-5 first:md:pl-0 last:md:pr-0">
          <p
            className={`text-sm font-semibold ${
              item.accent ? "text-[var(--accent)]" : "text-[var(--ink-primary)]"
            }`}
          >
            {item.label}
          </p>
          <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
            {item.text}
          </p>
        </div>
      ))}
    </div>
  );
}
