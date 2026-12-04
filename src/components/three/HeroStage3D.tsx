"use client";

import dynamic from "next/dynamic";

const RefractiveHeroScene = dynamic(
  () =>
    import("./RefractiveHeroScene").then((mod) => mod.RefractiveHeroScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-full w-full flex items-center justify-center"
      >
        <div className="h-48 w-48 border border-[var(--hairline)]" />
      </div>
    ),
  },
);

export function HeroStage3D({
  glbUrl,
  className = "",
}: {
  glbUrl?: string;
  className?: string;
}) {
  return <RefractiveHeroScene glbUrl={glbUrl} className={className} />;
}
