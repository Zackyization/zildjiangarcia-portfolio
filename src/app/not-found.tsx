import Link from "next/link";
import Image from "next/image";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "Page Not Found",
  description:
    "Looks like that page does not exist. Head back home or play Multiver Snake.",
  path: "/404",
  keywords: ["404", "Page Not Found"],
  noIndex: true,
});

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-8 h-48 w-full max-w-md relative border border-[var(--hairline)] bg-[#f7f7f8]">
        <Image
          src="/assets/error_hippo_dogs.svg"
          alt="Multiver and his fellow hippodogs"
          fill
          loading="eager"
          className="object-contain p-4"
        />
      </div>

      <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold text-[var(--ink-primary)]">
        404 · Nothing lives here
      </h1>
      <p className="mt-3 text-base text-[var(--ink-secondary)]">
        Multiver and his fellow hippodogs searched the place and found zero
        pages.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="bg-[var(--ink-primary)] px-6 py-3 text-sm font-semibold text-[var(--bg-base)] transition-[background-color,color] duration-150 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Back home
        </Link>
        <Link
          href="/play"
          className="border border-[var(--hairline)] px-6 py-3 text-sm font-medium text-[var(--ink-primary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Play Multiver Snake
        </Link>
      </div>
    </div>
  );
}
