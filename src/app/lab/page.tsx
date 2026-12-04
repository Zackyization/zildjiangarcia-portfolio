import { Suspense } from "react";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { LabGrid } from "@/components/lab/LabGrid";
import { UiLayerExploder3D } from "@/components/three/UiLayerExploder3D";
import { LAB_ITEMS } from "@/content/lab/lab-items";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "UI Lab",
  description:
    "Interactive UI explorations, design system specs, and spatial prototypes by Zildjian Garcia.",
  path: "/lab",
  keywords: [
    "UI Lab",
    "Figma",
    "UI Design",
    "Interaction Design",
    "3D UI Stack",
  ],
});

export default function LabPage() {
  return (
    <div className="mx-auto min-h-screen max-w-7xl px-6 sm:px-10 py-14 space-y-16">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] mb-10"
        >
          <FiArrowLeft size={15} aria-hidden="true" />
          <span>Back home</span>
        </Link>

        <div className="max-w-3xl space-y-4">
          <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink-primary)]">
            The UI Lab
          </h1>
          <p className="text-base text-[var(--ink-secondary)] max-w-[60ch]">
            Smaller UI studies and Figma prototypes I built while testing
            layout and interaction ideas.
          </p>
        </div>
      </div>

      <section className="border-t border-[var(--hairline)] pt-12 space-y-8">
        <h2 className="font-[var(--font-display)] text-[28px] font-bold text-[var(--ink-primary)]">
          Interactive 3D UI stack
        </h2>
        <UiLayerExploder3D />
      </section>

      <section className="pt-4">
        <Suspense
          fallback={
            <div className="border-t border-[var(--hairline)] py-8 text-sm text-[var(--ink-muted)]">
              Loading studies…
            </div>
          }
        >
          <LabGrid items={LAB_ITEMS} />
        </Suspense>
      </section>
    </div>
  );
}
