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
    <div className="relative z-10 min-h-screen px-4 sm:px-6 py-12 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          href="/"
          data-cursor="Back"
          className="inline-flex items-center gap-2 rounded-full liquid-glass px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-secondary-text transition-colors hover:border-primary/50 hover:text-primary"
        >
          <FiArrowLeft size={14} aria-hidden="true" />
          <span>Back Home</span>
        </Link>

        <Link
          href="/lab"
          data-cursor="Inspect"
          className="inline-flex items-center gap-1.5 font-outfit text-xs font-bold uppercase tracking-wider text-primary hover:underline"
        >
          <span>Looking for smaller UI shots? Check UI Lab</span>
          <FiArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="max-w-2xl mb-12">
        <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
          Selected Case Studies
        </p>
        <h1 className="mt-2 font-outfit text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-text tracking-tight">
          Things I designed and built
        </h1>
        <p className="mt-4 text-base sm:text-lg text-secondary-text leading-relaxed">
          Real products, UI/UX teardowns, and a couple of projects where I got
          carried away making things nicer to use.
        </p>
      </div>

      <WorksGrid works={works} itemsPerPage={6} />
    </div>
  );
}
