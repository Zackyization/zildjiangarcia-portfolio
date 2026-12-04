import { Suspense } from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { WorksGrid } from "@/components/works/WorksGrid/WorksGrid";
import { generatePageMetadata } from "@/lib/metadata";
import { getAllPublishedWorks } from "@/lib/mdx-works";

export const metadata = generatePageMetadata({
  title: "Works",
  description:
    "Real products, UI/UX teardowns, and projects built by Zildjian Garcia.",
  path: "/works",
  keywords: [
    "Product Engineering",
    "UI/UX",
    "Case Studies",
    "Portfolio",
    "React",
    "Next.js",
  ],
});

export default function WorksPage() {
  const works = getAllPublishedWorks();

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-6 sm:px-10 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <FiArrowLeft size={15} aria-hidden="true" />
          <span>Back home</span>
        </Link>

        <Link
          href="/lab"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>Looking for smaller UI shots? Check UI Lab</span>
          <FiArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="max-w-3xl mb-12 space-y-4">
        <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink-primary)]">
          Things I designed and built
        </h1>
        <p className="text-base text-[var(--ink-secondary)] max-w-[60ch]">
          Shipped products and UI/UX teardowns where I got carried away
          cleaning up clunky apps.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="border-t border-[var(--hairline)] py-8 text-sm text-[var(--ink-muted)]">
            Loading works…
          </div>
        }
      >
        <WorksGrid works={works} itemsPerPage={6} />
      </Suspense>
    </div>
  );
}
