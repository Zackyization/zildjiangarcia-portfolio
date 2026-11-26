"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CgFigma } from "react-icons/cg";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import type { LabItem, LabTag } from "@/content/lab/lab-items";

const FILTERS: Array<"All" | LabTag> = ["All", "Figma", "Micro-UI", "Concept"];

interface LabGridProps {
  items: LabItem[];
}

export function LabGrid({ items }: LabGridProps) {
  const [activeFilter, setActiveFilter] = useState<"All" | LabTag>("All");
  const [selected, setSelected] = useState<LabItem | null>(null);

  const visibleItems =
    activeFilter === "All"
      ? items
      : items.filter((item) => item.tag === activeFilter);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <>
      {/* Filter pills */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              type="button"
              key={filter}
              onClick={() => setActiveFilter(filter)}
              data-cursor="Filter"
              className={`rounded-full px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? "bg-primary text-white shadow-[0_8px_24px_var(--primary-glow)]"
                  : "liquid-glass text-secondary-text hover:border-primary/40 hover:text-primary-text"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        {visibleItems.map((item, idx) => {
          const spanClass =
            item.aspect === "wide" || idx % 3 === 0
              ? "md:col-span-4"
              : "md:col-span-2";
          return (
            <div key={item.id} className={spanClass}>
              <LiquidGlassCard className="h-full p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  data-cursor="Inspect"
                  className="flex h-full w-full flex-col text-left cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--glass-border)] bg-black/20">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover/glass:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full liquid-glass-strong px-3 py-1 font-outfit text-[11px] font-bold uppercase tracking-wider text-primary">
                      {item.tag}
                    </span>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-outfit text-lg sm:text-xl font-bold text-primary-text group-hover/glass:text-primary transition-colors">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-secondary-text line-clamp-2">
                        {item.frictionRemoved}
                      </p>
                    </div>
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] text-secondary-text group-hover/glass:border-primary/60 group-hover/glass:text-primary transition-colors">
                      <FiArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </LiquidGlassCard>
            </div>
          );
        })}
      </div>

      {/* Inspector Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl liquid-glass-strong p-5 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary/15 px-3 py-1 font-outfit text-[11px] font-bold uppercase tracking-wider text-primary border border-primary/30">
                    {selected.tag}
                  </span>
                  <span className="font-outfit text-xs text-muted-text">
                    {selected.year}
                  </span>
                </div>
                <h3 className="mt-2 font-outfit text-2xl font-bold text-primary-text">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close inspector"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--glass-border)] text-primary-text hover:border-primary/60 hover:text-primary cursor-pointer"
              >
                <FiX size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-5 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-black/30">
              <Image
                src={selected.image}
                alt={selected.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="mt-5 space-y-3">
              <p className="text-base leading-relaxed text-secondary-text">
                {selected.note}
              </p>
              <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-4 py-3">
                <p className="font-outfit text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  Friction Removed
                </p>
                <p className="mt-1 text-sm text-primary-text">
                  {selected.frictionRemoved}
                </p>
              </div>
            </div>

            {selected.figmaUrl && (
              <div className="mt-5 flex justify-end">
                <a
                  href={selected.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="Figma"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105"
                >
                  <CgFigma size={16} aria-hidden="true" />
                  <span>Open Figma File</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
