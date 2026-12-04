import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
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
  product: "Product build",
  "ui-ux": "UI/UX study",
  hybrid: "Product and UI/UX",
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
    <Link
      href={`/works/${slug}`}
      className="group block border-t border-[var(--hairline)] pt-5 transition-[border-color] duration-150 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
        <Image
          src={image}
          alt={title}
          width={640}
          height={400}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-[var(--font-display)] text-[28px] font-bold leading-tight text-[var(--ink-primary)] transition-[color] duration-150 group-hover:text-[var(--accent)]">
            {title}
          </h3>
          <span className="mt-1.5 inline-flex shrink-0 text-[var(--ink-muted)] transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]">
            <FiArrowUpRight size={20} aria-hidden="true" />
          </span>
        </div>

        {summary && (
          <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
            {summary}
          </p>
        )}

        <p className="pt-1 text-sm text-[var(--ink-muted)] tabular-nums">
          {CATEGORY_LABELS[category]}
          {tags.length > 0 ? ` · ${tags.slice(0, 3).join(", ")}` : ""}
          {datePublished ? ` · ${datePublished}` : ""}
        </p>
      </div>
    </Link>
  );
}
