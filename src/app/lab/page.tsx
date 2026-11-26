import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { LabGrid } from "@/components/lab/LabGrid";
import { LAB_ITEMS } from "@/content/lab/lab-items";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "UI Lab",
  description:
    "Smaller Figma explorations, component studies, and interface experiments from Zildjian Garcia.",
  path: "/lab",
  keywords: ["UI Lab", "Figma", "UI Design", "Interaction Design", "Components"],
});

export default function LabPage() {
  return (
    <div className="relative z-10 min-h-screen px-4 sm:px-6 py-12 max-w-6xl mx-auto">
      <Link
        href="/"
        data-cursor="Back"
        className="inline-flex items-center gap-2 rounded-full liquid-glass px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-secondary-text transition-colors hover:border-primary/50 hover:text-primary mb-8"
      >
        <FiArrowLeft size={14} aria-hidden="true" />
        <span>Back Home</span>
      </Link>

      <div className="max-w-2xl mb-12">
        <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
          Visual Explorations
        </p>
        <h1 className="mt-2 font-outfit text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-text tracking-tight">
          The UI Lab
        </h1>
        <p className="mt-4 text-base sm:text-lg text-secondary-text leading-relaxed">
          Smaller Figma explorations, component studies, and interface
          experiments that didn&apos;t need a whole case study.
        </p>
      </div>

      <LabGrid items={LAB_ITEMS} />
    </div>
  );
}
