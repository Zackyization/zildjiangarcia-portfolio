"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CgFigma } from "react-icons/cg";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import type { LabItem, LabTag } from "@/content/lab/lab-items";

const FILTERS: Array<"All" | LabTag> = ["All", "System", "Figma", "Concept"];

function normalizeTag(raw: string | null): "All" | LabTag {
  if (raw === "System" || raw === "Figma" || raw === "Concept") return raw;
  return "All";
}

interface LabGridProps {
  items: LabItem[];
}

export function LabGrid({ items }: LabGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeFilter = normalizeTag(searchParams.get("tag"));

  const [selected, setSelected] = useState<LabItem | null>(null);

  const setFilter = useCallback(
    (nextTag: "All" | LabTag) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextTag === "All") {
        params.delete("tag");
      } else {
        params.set("tag", nextTag);
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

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
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[var(--hairline)] py-4">
        <div
          role="tablist"
          aria-label="Filter UI Lab experiments"
          className="inline-flex flex-wrap border border-[var(--hairline)] divide-x divide-[var(--hairline)]"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                key={filter}
                onClick={() => setFilter(filter)}
                className={`px-4 py-2 text-sm font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  isActive
                    ? "bg-[var(--ink-primary)] text-[var(--bg-base)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
        <span className="text-sm text-[var(--ink-muted)] tabular-nums">
          {visibleItems.length} {visibleItems.length === 1 ? "study" : "studies"}
        </span>
      </div>

      {/* Modular Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-x-8 gap-y-12">
        {visibleItems.map((item, idx) => {
          const spanClass =
            item.aspect === "wide" || idx % 3 === 0
              ? "md:col-span-4"
              : "md:col-span-2";
          return (
            <div key={item.id} className={spanClass}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="group flex h-full w-full flex-col border-t border-[var(--hairline)] pt-4 text-left transition-[border-color] duration-150 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>

                <div className="mt-4 flex w-full items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-[var(--font-display)] text-base font-bold text-[var(--ink-primary)] transition-[color] duration-150 group-hover:text-[var(--accent)]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {item.frictionRemoved}
                    </p>
                    <p className="text-sm text-[var(--ink-muted)] tabular-nums">
                      {item.tag} · {item.year}
                    </p>
                  </div>
                  <span className="mt-0.5 inline-flex shrink-0 text-[var(--ink-muted)] transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]">
                    <FiArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>
              </button>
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
          className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overscroll-contain border border-[var(--hairline-strong)] bg-[var(--bg-base)] p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
              <div>
                <p className="text-sm text-[var(--ink-muted)] tabular-nums">
                  {selected.tag} · {selected.year}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-[28px] font-bold leading-tight text-[var(--ink-primary)]">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close inspector"
                className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-primary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                <FiX size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-6 aspect-video w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
              <Image
                src={selected.image}
                alt={selected.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="mt-6 space-y-4">
              <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
                {selected.note}
              </p>
              <div className="border-t border-b border-[var(--hairline)] py-4">
                <p className="text-sm font-semibold text-[var(--accent)]">
                  Friction removed
                </p>
                <p className="mt-1 text-base text-[var(--ink-primary)]">
                  {selected.frictionRemoved}
                </p>
              </div>
            </div>

            {selected.figmaUrl && (
              <div className="mt-6 flex justify-end">
                <a
                  href={selected.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-base)] transition-[background-color,color] duration-150 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <CgFigma size={16} aria-hidden="true" />
                  <span>Open Figma file</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
