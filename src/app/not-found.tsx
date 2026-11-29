import Link from "next/link";
import Image from "next/image";
import { generatePageMetadata } from "@/lib/metadata";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { MagneticButton } from "@/components/motion/MagneticButton";

export const metadata = generatePageMetadata({
  title: "Page Not Found",
  description:
    "Looks like that page does not exist. Head back home or hang out with Multiver.",
  path: "/404",
  keywords: ["404", "Page Not Found"],
});

export default function NotFound() {
  return (
    <div className="relative z-10 flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center px-6 py-12 text-center">
      <LiquidGlassCard className="max-w-lg w-full p-8 sm:p-10">
        <div className="mb-6 h-48 w-full relative overflow-hidden rounded-2xl bg-[#f5f5f7] border border-[var(--glass-border)]">
          <Image
            src="/assets/error_hippo_dogs.svg"
            alt="Multiver and his fellow hippodogs"
            fill
            loading="eager"
            className="object-contain p-4"
          />
        </div>

        <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
          404
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold font-outfit text-primary-text">
          Nothing lives here
        </h1>
        <p className="mt-2 text-sm text-secondary-text">
          Multiver and his fellow hippodogs searched the place and found zero
          pages.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <MagneticButton>
            <Link
              href="/"
              data-cursor="Home"
              className="inline-flex items-center rounded-full bg-primary px-6 py-2.5 text-xs font-outfit font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)]"
            >
              Back Home
            </Link>
          </MagneticButton>
          <MagneticButton>
            <Link
              href="/play"
              data-cursor="Play"
              className="inline-flex items-center rounded-full liquid-glass px-6 py-2.5 text-xs font-outfit font-bold uppercase tracking-wider text-primary-text hover:border-primary/50"
            >
              Play Multiver Snake
            </Link>
          </MagneticButton>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
