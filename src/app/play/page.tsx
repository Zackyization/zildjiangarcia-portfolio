import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { MultiverGame } from "@/components/game/MultiverGame";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "Multiver Snake",
  description:
    "Play Multiver Snake and climb the global nickname leaderboard on Zildjian Garcia's portfolio.",
  path: "/play",
  keywords: ["Snake Game", "Leaderboard", "Multiver", "Portfolio Game"],
});

export default function PlayPage() {
  return (
    <div className="mx-auto min-h-screen max-w-7xl px-6 sm:px-10 py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] mb-10"
      >
        <FiArrowLeft size={15} aria-hidden="true" />
        <span>Back home</span>
      </Link>

      <div className="max-w-3xl mb-10 space-y-4">
        <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink-primary)]">
          Multiver Snake
        </h1>
        <p className="text-base text-[var(--ink-secondary)] max-w-[60ch]">
          Guide Multiver around the grid, eat hippodog snacks and Clean UI
          pills, and post your nickname on the global leaderboard.
        </p>
      </div>

      <MultiverGame />
    </div>
  );
}
