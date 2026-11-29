import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { TiDownload } from "react-icons/ti";
import { SiGithub } from "react-icons/si";
import { FiArrowUpRight, FiPlay } from "react-icons/fi";
import { AvailabilityIndicator } from "@/components/home/AvailabilityIndicator/AvailabilityIndicator";
import { HeroImage } from "@/components/home/HeroImage/HeroImage";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { WorkCard } from "@/components/works/WorkCard/WorkCard";
import { getAllPublishedWorks } from "@/lib/mdx-works";
import { LAB_ITEMS } from "@/content/lab/lab-items";

export const metadata: Metadata = {
  title: "Zildjian Garcia - Product Engineer & UI/UX Designer",
  description:
    "Hey there. I'm Zildjian, you can call me Zee Jay. Product Engineer and UI/UX Designer building at Google in Singapore.",
};

export default function Home() {
  const works = getAllPublishedWorks();
  const featuredWorks = works.slice(0, 3);
  const labPreview = LAB_ITEMS.slice(0, 3);

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-14 pb-8 space-y-24">
      {/* 1. Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <AvailabilityIndicator status="building-at-google" />

          <div className="space-y-3">
            <p className="font-outfit text-lg sm:text-xl text-secondary-text">
              Hey there. I&apos;m{" "}
              <span className="font-bold text-primary-text">Zildjian</span>, you
              can call me{" "}
              <span className="font-bold text-primary">Zee Jay</span>.
            </p>
            <h1 className="font-outfit text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-tight leading-[1.03] text-primary-text">
              Product Engineer &amp;{" "}
              <span className="text-primary">UI/UX Designer</span>
            </h1>
            <p className="font-outfit text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-muted-text pt-1">
              Based in Singapore
            </p>
          </div>

          {/* Mobile Hero Portrait */}
          <HeroImage className="lg:hidden py-2" />

          {/* Zeejay-voice Philosophy */}
          <LiquidGlassCard className="p-5 sm:p-6" interactive>
            <div className="space-y-3 text-base sm:text-[17px] leading-relaxed text-secondary-text">
              <p className="font-outfit font-bold text-primary-text">
                Ok so here&apos;s how I work.
              </p>
              <p>
                I&apos;m a Product Engineer and UI/UX Designer currently building
                at Google in Singapore.
              </p>
              <p>
                For me, good software starts with removing friction for the
                person actually using it. I like taking messy workflows,
                figuring out the simplest shape in Figma, and shipping the real
                thing in React and TypeScript without getting bogged down in
                fluff.
              </p>
            </div>
          </LiquidGlassCard>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MagneticButton>
              <Link
                href="/works"
                data-cursor="Explore"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-outfit text-sm font-bold text-white shadow-[0_10px_28px_var(--primary-glow)] transition-transform hover:scale-105"
              >
                <span>Check Out My Works</span>
                <FiArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <a
                href="https://docs.google.com/document/d/17DOzHTPwQtKAawY_oICZjTF5Ntfja1Zu/edit?usp=sharing&ouid=103135169068416237715&rtpof=true&sd=true"
                target="_blank"
                rel="noreferrer"
                data-cursor="Resume"
                className="inline-flex items-center gap-2 rounded-full liquid-glass px-5 py-3 font-outfit text-sm font-bold text-primary-text transition-colors hover:border-primary/50 hover:text-primary"
              >
                <TiDownload size={19} aria-hidden="true" />
                <span>Resume</span>
              </a>
            </MagneticButton>

            <MagneticButton>
              <a
                href="https://github.com/Zackyization"
                target="_blank"
                rel="noreferrer"
                data-cursor="GitHub"
                className="inline-flex items-center gap-2 rounded-full liquid-glass px-5 py-3 font-outfit text-sm font-bold text-primary-text transition-colors hover:border-primary/50 hover:text-primary"
              >
                <SiGithub size={18} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            </MagneticButton>
          </div>
        </div>

        {/* Desktop Hero Portrait */}
        <HeroImage className="hidden lg:flex lg:col-span-5 justify-end" />
      </section>

      {/* 2. Selected Works */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
              Selected Works
            </p>
            <h2 className="mt-1 font-outfit text-3xl sm:text-4xl font-bold text-primary-text">
              Things I designed and built
            </h2>
          </div>
          <Link
            href="/works"
            data-cursor="All"
            className="inline-flex items-center gap-1.5 font-outfit text-sm font-bold text-secondary-text hover:text-primary transition-colors"
          >
            <span>View all works</span>
            <FiArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            featuredWorks.length === 1
              ? "md:grid-cols-1 max-w-2xl"
              : featuredWorks.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {featuredWorks.map((work) => (
            <WorkCard
              key={work.slug}
              title={work.title}
              summary={work.summary}
              image={work.coverImage}
              tags={work.tags}
              category={work.category}
              slug={work.slug}
              datePublished={work.datePublished}
            />
          ))}
        </div>
      </section>

      {/* 3. UI Lab Preview */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
              Design Playground
            </p>
            <h2 className="mt-1 font-outfit text-3xl sm:text-4xl font-bold text-primary-text">
              From the UI Lab
            </h2>
          </div>
          <Link
            href="/lab"
            data-cursor="Inspect"
            className="inline-flex items-center gap-1.5 font-outfit text-sm font-bold text-secondary-text hover:text-primary transition-colors"
          >
            <span>Open UI Lab</span>
            <FiArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {labPreview.map((item) => (
            <Link key={item.id} href="/lab" data-cursor="Inspect" className="block">
              <LiquidGlassCard className="h-full p-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--glass-border)] bg-black/20">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover/glass:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full liquid-glass-strong px-2.5 py-1 font-outfit text-[10px] font-bold uppercase tracking-wider text-primary">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-3.5 font-outfit text-lg font-bold text-primary-text group-hover/glass:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-secondary-text line-clamp-2">
                  {item.frictionRemoved}
                </p>
              </LiquidGlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Multiver Arcade Teaser */}
      <section>
        <LiquidGlassCard className="p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <p className="font-outfit text-xs font-bold uppercase tracking-[0.22em] text-primary">
                Quick Break
              </p>
              <h2 className="font-outfit text-2xl sm:text-4xl font-bold text-primary-text">
                Play Multiver &amp; the Hippodogs
              </h2>
              <p className="text-base text-secondary-text max-w-xl leading-relaxed">
                Got 30 seconds? Help Multiver catch falling hippodogs and clean
                UI pills while dodging Scope Creep, Em Dashes, and messy
                modals.
              </p>
              <div className="pt-2">
                <MagneticButton>
                  <Link
                    href="/play"
                    data-cursor="Play"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-outfit text-sm font-bold text-white shadow-[0_10px_28px_var(--primary-glow)] transition-transform hover:scale-105"
                  >
                    <FiPlay size={16} aria-hidden="true" />
                    <span>Launch Mini-Game</span>
                  </Link>
                </MagneticButton>
              </div>
            </div>

            <div className="md:col-span-4 flex justify-center">
              <div className="relative h-36 w-full max-w-[260px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[#f5f5f7] p-3">
                <Image
                  src="/assets/error_hippo_dogs.svg"
                  alt="Multiver and his fellow hippodogs"
                  fill
                  loading="eager"
                  className="object-contain p-2 transition-transform duration-500 group-hover/glass:scale-105"
                />
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      </section>
    </div>
  );
}
