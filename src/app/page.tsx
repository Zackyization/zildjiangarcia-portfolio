import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { FiArrowUpRight } from "react-icons/fi";
import { HeroStage3D } from "@/components/three/HeroStage3D";
import { HeroGravityStage } from "@/components/home/HeroGravityStage";
import { HeroRoleHeadline } from "@/components/home/HeroRoleHeadline";
import { UiLayerExploder3D } from "@/components/three/UiLayerExploder3D";
import { FeaturedWorksList } from "@/components/works/FeaturedWorksList";
import { getAllPublishedWorks } from "@/lib/mdx-works";
import { LAB_ITEMS } from "@/content/lab/lab-items";

export const metadata: Metadata = {
  title: "Zildjian Garcia - Product Engineer, UI/UX Designer & Architect",
  description:
    "Zildjian Garcia (Zee Jay) is a Product Engineer, UI/UX Designer, Solution Architect, and Cloud Architect building at Google in Singapore.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Zildjian Garcia",
    url: "https://zildjiangarcia.dev",
    title: "Zildjian Garcia - Product Engineer, UI/UX Designer & Architect",
    description:
      "Zildjian Garcia (Zee Jay) is a Product Engineer, UI/UX Designer, Solution Architect, and Cloud Architect building at Google in Singapore.",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Zildjian Garcia - Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zildjian Garcia - Product Engineer, UI/UX Designer & Architect",
    description:
      "Zildjian Garcia (Zee Jay) is a Product Engineer, UI/UX Designer, Solution Architect, and Cloud Architect building at Google in Singapore.",
    images: ["/og-image.webp"],
  },
};

export default function Home() {
  const works = getAllPublishedWorks();
  const labPreview = LAB_ITEMS.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-6 sm:px-10">
      {/* 1. 100vh Hero: TextRotate Title + Centered Retro 3D Desk + Falling Skill Pills */}
      <section className="relative flex min-h-[calc(100dvh-4.5rem)] flex-col justify-between pt-4 pb-6 sm:pt-6 sm:pb-8">
        <HeroGravityStage className="items-center justify-start pt-4 gap-3 pb-24 sm:pt-6 md:justify-center md:pt-0 md:pb-16">
          <HeroRoleHeadline />

          {/* Interactive 3D Retro Computer + Keyboard + SNES Controller */}
          <div
            data-gravity-obstacle
            className="relative z-20 flex items-center justify-center"
          >
            <HeroStage3D className="pointer-events-auto h-52 w-[300px] sm:h-64 sm:w-[390px] md:h-[310px] md:w-[460px] lg:h-[350px] lg:w-[520px]" />
          </div>
        </HeroGravityStage>

        {/* Bottom horizon bar */}
        <div className="relative z-30 flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-[var(--hairline)] pt-5">
          <p className="max-w-[46ch] text-base text-[var(--ink-secondary)]">
            Building products and designing interfaces at Google in Singapore.
          </p>

          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <Link
              href="/works"
              className="inline-flex items-center gap-2 bg-[var(--ink-primary)] px-6 py-3 text-base font-semibold text-[var(--bg-base)] transition-[background-color,color,transform] duration-150 ease-out hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span>Explore works</span>
              <FiArrowUpRight size={18} aria-hidden="true" />
            </Link>

            <a
              href="https://docs.google.com/document/d/17DOzHTPwQtKAawY_oICZjTF5Ntfja1Zu/edit?usp=sharing&ouid=103135169068416237715&rtpof=true&sd=true"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-[var(--ink-secondary)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Resume
            </a>

            <a
              href="https://github.com/Zackyization"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-[var(--ink-secondary)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              GitHub
            </a>
          </div>
        </div>
      </section>

      {/* 2. Selected Works */}
      <section className="border-t border-[var(--hairline)] py-20 sm:py-24 space-y-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-[var(--font-display)] text-[28px] font-bold text-[var(--ink-primary)]">
            Selected works
          </h2>
          <Link
            href="/works"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>View all works</span>
            <FiArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <FeaturedWorksList works={works} />
      </section>

      {/* 3. UI Lab & 3D Blueprint Stack */}
      <section className="border-t border-[var(--hairline)] py-20 sm:py-24 space-y-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-[var(--font-display)] text-[28px] font-bold text-[var(--ink-primary)]">
            UI Lab and design systems
          </h2>
          <Link
            href="/lab"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>Open UI Lab</span>
            <FiArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <UiLayerExploder3D />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          {labPreview.map((item) => (
            <Link
              key={item.id}
              href="/lab"
              className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--bg-surface)]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
              </div>
              <h3 className="mt-4 font-[var(--font-display)] text-base font-bold text-[var(--ink-primary)] transition-[color] duration-150 group-hover:text-[var(--accent)]">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                {item.frictionRemoved}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. How I Work & Portrait */}
      <section className="border-t border-[var(--hairline)] py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full max-w-md border border-[var(--hairline)] bg-[var(--bg-surface)] p-6">
              {/* TODO: Change this picture to something else, a picture of your google headshot? */}
              <Image
                src="/assets/home/zj_blob.png"
                alt="Portrait of Zildjian Garcia"
                fill
                className="object-contain p-4"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-[var(--font-display)] text-[28px] font-bold text-[var(--ink-primary)]">
              How I work
            </h2>

            <div className="space-y-4 text-base text-[var(--ink-secondary)] max-w-[62ch]">
              <p>
                When I build something, I want it to feel
                obvious to the person using it.
              </p>
              <p>
                Usually I sketch the flow in Figma first to cut out extra
                steps, then I build it myself in React and TypeScript so nothing
                gets lost between the mockup and the real app.
              </p>
            </div>

            <dl className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)] text-sm">
              <div className="flex flex-wrap justify-between gap-2 py-3.5">
                <dt className="text-[var(--ink-muted)]">Current role</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  Professional Cloud Architect Trainee @ Google
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3.5">
                <dt className="text-[var(--ink-muted)]">Education</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  Computer Science, Nanyang Technological University
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3.5">
                <dt className="text-[var(--ink-muted)]">Core toolkit</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  Figma, TypeScript, React, Next.js, Three.js, Inkscape
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 5.Snake Teaser */}
      <section className="border-t border-[var(--hairline)] py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <h2 className="font-[var(--font-display)] text-[28px] font-bold text-[var(--ink-primary)]">
              Multiver Snake
            </h2>
            <p className="text-base text-[var(--ink-secondary)] max-w-[54ch]">
              If you want a quick break, play a round of snake with Multiver.
              Grab hippodog snacks and Clean UI pills, then throw your nickname
              up on the top 10 leaderboard.
            </p>
            {/* TODO: Rebrand multiver and find a way to rephrase the snake portion accordingly */}
            <div className="pt-2">
              <Link
                href="/play"
                className="inline-flex items-center gap-2 bg-[var(--ink-primary)] px-6 py-3 text-base font-semibold text-[var(--bg-base)] transition-[background-color,color,transform] duration-150 ease-out hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>Play Multiver Snake</span>
                <FiArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-4 flex md:justify-end">
            <div className="relative h-40 w-full max-w-[280px] border border-[var(--hairline)] bg-[#f7f7f8] p-4">
              <Image
                src="/assets/error_hippo_dogs.svg"
                alt="Multiver and his fellow hippodogs"
                fill
                className="object-contain p-3"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
