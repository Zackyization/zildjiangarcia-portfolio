"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import type { WorkCategory, WorkFrontmatter } from "@/lib/mdx-works";

const CATEGORY_LABELS: Record<WorkCategory, string> = {
  product: "Product build",
  "ui-ux": "UI/UX study",
  hybrid: "Product and UI/UX",
};

interface FeaturedWorksListProps {
  works: WorkFrontmatter[];
}

export function FeaturedWorksList({ works }: FeaturedWorksListProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(
    works[0]?.slug ?? null,
  );

  const activeWork =
    works.find((work) => work.slug === hoveredSlug) ?? works[0] ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-7 divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
        {works.map((work) => {
          const isHovered = activeWork?.slug === work.slug;
          return (
            <Link
              key={work.slug}
              href={`/works/${work.slug}`}
              onMouseEnter={() => setHoveredSlug(work.slug)}
              onFocus={() => setHoveredSlug(work.slug)}
              className="group block py-6 transition-[border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <h3
                    className={`font-[var(--font-display)] text-[28px] font-bold leading-tight transition-[color] duration-150 ${
                      isHovered
                        ? "text-[var(--accent)]"
                        : "text-[var(--ink-primary)] group-hover:text-[var(--accent)]"
                    }`}
                  >
                    {work.title}
                  </h3>
                  <p className="text-base text-[var(--ink-secondary)] max-w-[58ch]">
                    {work.summary}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] tabular-nums">
                    {CATEGORY_LABELS[work.category]} · {work.role} ·{" "}
                    {work.datePublished}
                  </p>
                </div>

                <span className="mt-1 inline-flex shrink-0 text-[var(--ink-muted)] transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]">
                  <FiArrowUpRight size={22} aria-hidden="true" />
                </span>
              </div>

              {/* Mobile inline image */}
              <div className="mt-4 lg:hidden relative aspect-[16/10] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
                <Image
                  src={work.coverImage}
                  alt={work.title}
                  fill
                  className="object-cover"
                />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Desktop frameless preview column */}
      {activeWork && (
        <div className="hidden lg:block lg:col-span-5">
          <Link
            href={`/works/${activeWork.slug}`}
            className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
              <Image
                src={activeWork.coverImage}
                alt={activeWork.title}
                fill
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-[var(--ink-muted)]">
              <span>{activeWork.tags.slice(0, 3).join(" / ")}</span>
              <span className="text-[var(--ink-primary)] font-medium group-hover:text-[var(--accent)]">
                Read case study
              </span>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
