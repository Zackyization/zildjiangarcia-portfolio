"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiArrowUpRight, FiGrid, FiList } from "react-icons/fi";
import { WorkCard } from "../WorkCard/WorkCard";
import { Pagination } from "../Pagination/Pagination";
import type { WorkCategory, WorkFrontmatter } from "@/lib/mdx-works";

interface WorksGridProps {
  works: WorkFrontmatter[];
  itemsPerPage?: number;
}

const FILTER_OPTIONS: Array<{ value: "all" | WorkCategory; label: string }> = [
  { value: "all", label: "All" },
  { value: "hybrid", label: "Product and UI/UX" },
  { value: "ui-ux", label: "UI/UX" },
  { value: "product", label: "Product builds" },
];

function normalizeCategory(raw: string | null): "all" | WorkCategory {
  if (raw === "hybrid" || raw === "ui-ux" || raw === "product") return raw;
  return "all";
}

export function WorksGrid({ works, itemsPerPage = 6 }: WorksGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filter = normalizeCategory(searchParams.get("category"));
  const viewMode = searchParams.get("view") === "list" ? "list" : "grid";
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredWork, setHoveredWork] = useState<WorkFrontmatter | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const updateParams = useCallback(
    (nextCategory: "all" | WorkCategory, nextView: "grid" | "list") => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextCategory === "all") {
        params.delete("category");
      } else {
        params.set("category", nextCategory);
      }
      if (nextView === "grid") {
        params.delete("view");
      } else {
        params.set("view", nextView);
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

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
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[var(--hairline)] py-4">
        <div
          role="tablist"
          aria-label="Filter works by category"
          className="inline-flex flex-wrap border border-[var(--hairline)] divide-x divide-[var(--hairline)]"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={active}
                key={opt.value}
                onClick={() => {
                  updateParams(opt.value, viewMode);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-base)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex border border-[var(--hairline)] divide-x divide-[var(--hairline)]">
          <button
            type="button"
            onClick={() => updateParams(filter, "grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            className={`inline-flex h-9 w-9 items-center justify-center transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
              viewMode === "grid"
                ? "bg-[var(--ink-primary)] text-[var(--bg-base)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <FiGrid size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => updateParams(filter, "list")}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            className={`inline-flex h-9 w-9 items-center justify-center transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
              viewMode === "list"
                ? "bg-[var(--ink-primary)] text-[var(--bg-base)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <FiList size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {currentWorks.length === 0 ? (
        <div className="border border-[var(--hairline)] p-10 text-center">
          <p className="font-[var(--font-display)] text-base font-bold text-[var(--ink-primary)]">
            Nothing published in this filter yet.
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Switch categories above or check out the UI Lab for smaller studies.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div
          className={`grid grid-cols-1 gap-10 ${
            currentWorks.length === 1
              ? "md:grid-cols-1 max-w-2xl"
              : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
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
        <div
          onPointerMove={handleListMove}
          className="relative divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]"
        >
          {currentWorks.map((work) => (
            <Link
              key={work.slug}
              href={`/works/${work.slug}`}
              onMouseEnter={() => setHoveredWork(work)}
              onMouseLeave={() => setHoveredWork(null)}
              className="group block py-6 transition-[color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-[var(--font-display)] text-[28px] font-bold leading-tight text-[var(--ink-primary)] transition-[color] duration-150 group-hover:text-[var(--accent)]">
                    {work.title}
                  </h3>
                  <p className="mt-1 text-base text-[var(--ink-secondary)]">
                    {work.summary}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-sm text-[var(--ink-muted)] tabular-nums">
                    {work.datePublished}
                  </span>
                  <span className="inline-flex text-[var(--ink-muted)] transition-[color] duration-150 group-hover:text-[var(--accent)]">
                    <FiArrowUpRight size={20} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {/* Floating preview */}
          <div
            ref={previewRef}
            aria-hidden="true"
            className={`pointer-events-none fixed left-0 top-0 z-50 hidden lg:block w-72 border border-[var(--hairline-strong)] bg-[var(--bg-base)] transition-[opacity] duration-150 ${
              hoveredWork ? "opacity-100" : "opacity-0"
            }`}
          >
            {hoveredWork && (
              <div className="relative aspect-[16/10] w-full overflow-hidden">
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
