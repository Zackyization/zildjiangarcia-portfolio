import Image from "next/image";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import styles from "./HeroImage.module.css";

interface HeroImageProps {
  className?: string;
}

const STACK_CHIPS = [
  {
    src: "/assets/icons/material-icon-theme_figma.svg",
    alt: "Figma",
    label: "Figma",
    anim: styles.floatingIcon1,
  },
  {
    src: "/assets/icons/devicon_react.svg",
    alt: "React",
    label: "React",
    anim: styles.floatingIcon2,
  },
  {
    src: "/assets/icons/logos_adobe-illustrator.svg",
    alt: "Adobe Illustrator",
    label: "Illustrator",
    anim: styles.floatingIcon3,
  },
  {
    src: "/assets/icons/material-icon-theme_vue.svg",
    alt: "Vue",
    label: "Vue",
    anim: styles.floatingIcon4,
  },
  {
    src: "/assets/icons/material-icon-theme_angular.svg",
    alt: "Angular",
    label: "Angular",
    anim: styles.floatingIcon5,
  },
];

export function HeroImage({ className = "" }: HeroImageProps) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <LiquidGlassCard
        className="w-full max-w-md p-4 sm:p-5"
        data-cursor="Hey"
      >
        <div className="relative overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[radial-gradient(circle_at_60%_30%,var(--primary-soft),transparent_68%)] p-3">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="inline-flex items-center gap-2 font-outfit text-[11px] font-bold uppercase tracking-[0.2em] text-muted-text">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              SG / Google
            </span>
            <span className="font-outfit text-[11px] font-semibold text-muted-text">
              Product + UI/UX
            </span>
          </div>

          <Image
            src="/assets/home/zj_blob.png"
            alt="Photo of Zildjian"
            width={560}
            height={560}
            className="mx-auto h-auto w-full max-w-[360px] object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover/glass:scale-[1.03]"
            priority
          />
        </div>

        <div
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
          aria-label="Tools and frameworks I work with"
        >
          {STACK_CHIPS.map((item) => (
            <div
              key={item.label}
              className={`inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-1.5 text-xs font-outfit font-semibold text-secondary-text transition-transform hover:-translate-y-0.5 hover:border-primary/50 ${styles.floatingIcon} ${item.anim}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={16}
                height={16}
                className="h-4 w-4"
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </LiquidGlassCard>
    </div>
  );
}
