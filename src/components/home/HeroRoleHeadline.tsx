"use client";

import { useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { TextRotate, type TextRotateRef } from "@/components/ui/text-rotate";

const ROLE_TITLES = [
  "Product Engineer",
  "Software Engineer",
  "Solution Architect",
  "Cloud Architect",
  "Project Manager",
  "UI/UX Designer",
  "Game Developer",
  "Gamer",
  "Nice guy!",
];

export function HeroRoleHeadline() {
  const rotateRef = useRef<TextRotateRef>(null);
  const [paused, setPaused] = useState(false);

  return (
    <h1
      data-gravity-headline
      className="hero-display relative z-10 w-full text-center text-[var(--ink-primary)] select-none"
    >
      <span className="block">Hi, I&apos;m Zee Jay,</span>
      <LayoutGroup>
        <span className="mt-2 sm:mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <motion.span
            layout
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            className="inline-block"
          >
            and I&apos;m a
          </motion.span>
          <button
            type="button"
            onClick={() => rotateRef.current?.next()}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-label="Cycle role title"
            aria-live="off"
            title="Click to switch title"
            className="inline-flex cursor-pointer items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] rounded-lg"
          >
            <TextRotate
              ref={rotateRef}
              texts={ROLE_TITLES}
              mainClassName="relative rounded-lg bg-[var(--accent)] px-3 py-1 sm:px-4 sm:py-1.5 text-white overflow-hidden justify-center whitespace-nowrap"
              splitLevelClassName="overflow-hidden py-0.5"
              animatePresenceMode="popLayout"
              staggerFrom="last"
              staggerDuration={0.012}
              rotationInterval={2600}
              auto={!paused}
              initial={{ y: "105%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-110%", opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </button>
        </span>
      </LayoutGroup>
    </h1>
  );
}
