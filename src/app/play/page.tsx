import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { MultiverGame } from "@/components/game/MultiverGame";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "Multiver & the Hippodogs",
  description:
    "Play Multiver and the Hippodogs, a quirky mini-game on Zildjian Garcia's portfolio.",
  path: "/play",
  keywords: ["Interactive Game", "Multiver", "Hippodogs", "Portfolio Game"],
});

export default function PlayPage() {
  return (
    <div className="relative z-10 min-h-screen px-4 sm:px-6 py-12 max-w-5xl mx-auto">
      <Link
        href="/"
        data-cursor="Back"
        className="inline-flex items-center gap-2 rounded-full liquid-glass px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-secondary-text transition-colors hover:border-primary/50 hover:text-primary mb-8"
      >
        <FiArrowLeft size={14} aria-hidden="true" />
        <span>Back Home</span>
      </Link>

      <div className="max-w-2xl mb-8">
        <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
          Mini Arcade
        </p>
        <h1 className="mt-2 font-outfit text-4xl sm:text-5xl font-bold text-primary-text tracking-tight">
          Multiver &amp; the Hippodogs
        </h1>
        <p className="mt-3 text-base sm:text-lg text-secondary-text leading-relaxed">
          Meet Multiver and the hippodogs. Help them catch clean UI pills and
          dodge Scope Creep across the glass arena.
        </p>
      </div>

      <MultiverGame />
    </div>
  );
}
