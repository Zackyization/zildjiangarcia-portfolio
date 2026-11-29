import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import type { WorkCategory } from "@/lib/mdx-works";

interface WorkCardProps {
  title: string;
  summary: string;
  image: string;
  tags: string[];
  category: WorkCategory;
  slug: string;
  datePublished?: string;
}

const CATEGORY_LABELS: Record<WorkCategory, string> = {
  product: "Product Build",
  "ui-ux": "UI/UX Study",
  hybrid: "Product + UI/UX",
};

export function WorkCard({
  title,
  summary,
  image,
  tags,
  category,
  slug,
  datePublished,
}: WorkCardProps) {
  return (
    <Link href={`/works/${slug}`} data-cursor="Inspect" className="block h-full">
      <LiquidGlassCard className="h-full p-4 sm:p-5">
        <div className="flex h-full flex-col">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--glass-border)] bg-black/20">
            <Image
              src={image}
              alt={title}
              width={640}
              height={400}
              className="h-full w-full object-cover transition-transform duration-500 group-hover/glass:scale-105"
            />
            <span className="absolute left-3 top-3 rounded-full liquid-glass-strong px-3 py-1 font-outfit text-[11px] font-bold uppercase tracking-wider text-primary">
              {CATEGORY_LABELS[category]}
            </span>
          </div>

          <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-outfit text-xl sm:text-2xl font-bold text-primary-text transition-colors group-hover/glass:text-primary">
                  {title}
                </h3>
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] text-secondary-text transition-colors group-hover/glass:border-primary/60 group-hover/glass:text-primary">
                  <FiArrowUpRight size={15} aria-hidden="true" />
                </span>
              </div>
              {summary && (
                <p className="mt-2 text-sm leading-relaxed text-secondary-text line-clamp-2">
                  {summary}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--glass-border)]">
              <div className="flex flex-wrap gap-1.5">
                {tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2.5 py-0.5 text-[11px] font-outfit font-semibold text-secondary-text"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {datePublished && (
                <span className="font-outfit text-[11px] text-muted-text">
                  {datePublished}
                </span>
              )}
            </div>
          </div>
        </div>
      </LiquidGlassCard>
    </Link>
  );
}
