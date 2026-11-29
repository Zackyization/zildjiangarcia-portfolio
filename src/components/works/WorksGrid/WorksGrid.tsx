"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight, FiGrid, FiList } from "react-icons/fi";
import { WorkCard } from "../WorkCard/WorkCard";
import { Pagination } from "../Pagination/Pagination";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import type { WorkCategory, WorkFrontmatter } from "@/lib/mdx-works";

interface WorksGridProps {
  works: WorkFrontmatter[];
  itemsPerPage?: number;
}

const FILTER_OPTIONS: Array<{ value: "all" | WorkCategory; label: string }> = [
  { value: "all", label: "All Works" },
  { value: "hybrid", label: "Product + UI/UX" },
  { value: "ui-ux", label: "UI/UX Design" },
  { value: "product", label: "Product Builds" },
];

export function WorksGrid({ works, itemsPerPage = 6 }: WorksGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<"all" | WorkCategory>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [hoveredWork, setHoveredWork] = useState<WorkFrontmatter | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const filtered =
    filter === "all"
      ? works
      : works.filter(
          (w) =>
            w.category === filter ||
            (filter === "ui-ux" && w.category === "hybrid") ||
            (filter === "product" && w.category === "hybrid"),
        );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentWorks = filtered.slice(startIndex, startIndex + itemsPerPage);

  const handleListMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!previewRef.current) return;
    previewRef.current.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 90}px, 0)`;
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => {
                  setFilter(opt.value);
                  setCurrentPage(1);
                }}
                data-cursor="Filter"
                className={`rounded-full px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-[0_8px_24px_var(--primary-glow)]"
                    : "liquid-glass text-secondary-text hover:border-primary/40 hover:text-primary-text"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full liquid-glass p-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-primary text-white"
                : "text-secondary-text hover:text-primary-text"
            }`}
          >
            <FiGrid size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view with hover preview"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
              viewMode === "list"
                ? "bg-primary text-white"
                : "text-secondary-text hover:text-primary-text"
            }`}
          >
            <FiList size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {currentWorks.length === 0 ? (
        <LiquidGlassCard className="p-10 text-center" interactive={false}>
          <p className="font-outfit text-lg font-bold text-primary-text">
            Nothing published in this filter yet.
          </p>
          <p className="mt-2 text-sm text-secondary-text">
            Switch filters above or peek at the UI Lab for smaller experiments.
          </p>
        </LiquidGlassCard>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentWorks.map((work) => (
            <WorkCard
              key={work.slug}
              title={work.title}
              summary={work.summary}
              image={work.coverImage}
              tags={work.tags}
              category={work.category}
              slug={work.slug}
              datePublished={work.datePublished}
            />
          ))}
        </div>
      ) : (
        <div onPointerMove={handleListMove} className="relative space-y-3">
          {currentWorks.map((work) => (
            <Link
              key={work.slug}
              href={`/works/${work.slug}`}
              data-cursor="Open"
              onMouseEnter={() => setHoveredWork(work)}
              onMouseLeave={() => setHoveredWork(null)}
              className="block"
            >
              <LiquidGlassCard className="px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-outfit text-xl sm:text-2xl font-bold text-primary-text group-hover/glass:text-primary transition-colors">
                      {work.title}
                    </h3>
                    <p className="mt-1 text-sm text-secondary-text">
                      {work.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-outfit text-xs text-muted-text">
                      {work.datePublished}
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)] text-secondary-text group-hover/glass:border-primary/60 group-hover/glass:text-primary transition-colors">
                      <FiArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </LiquidGlassCard>
            </Link>
          ))}

          {/* Floating cursor preview on desktop list hover */}
          <div
            ref={previewRef}
            aria-hidden="true"
            className={`pointer-events-none fixed left-0 top-0 z-50 hidden lg:block w-72 overflow-hidden rounded-2xl liquid-glass-strong p-1.5 transition-opacity duration-200 ${
              hoveredWork ? "opacity-100" : "opacity-0"
            }`}
          >
            {hoveredWork && (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                <Image
                  src={hoveredWork.coverImage}
                  alt=""
                  fill
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={safePage}
          onPageChange={setCurrentPage}
        />
      )}
    </>
  );
}
