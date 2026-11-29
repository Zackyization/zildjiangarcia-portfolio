import Link from "next/link";
import { SiGithub, SiLinkedin } from "react-icons/si";
import { MdEmail } from "react-icons/md";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function Footer() {
  return (
    <footer
      className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-10 pt-20"
      role="contentinfo"
    >
      <LiquidGlassCard className="p-6 sm:p-10" interactive>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <p className="font-outfit text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Say hi
            </p>
            <h3 className="font-outfit text-2xl sm:text-3xl font-bold text-primary-text leading-tight">
              Got something interesting in mind? Reach out.
            </h3>
            <p className="font-outfit text-lg sm:text-xl font-semibold text-secondary-text">
              <a
                href="mailto:zildjiangarciaa@gmail.com"
                data-cursor="Email"
                className="transition-colors hover:text-primary"
              >
                zildjiangarciaa@gmail.com
              </a>
            </p>
          </div>

          <div className="md:col-span-3 flex md:justify-center gap-3 pt-1">
            <MagneticButton strength={0.25}>
              <a
                href="https://github.com/Zackyization"
                target="_blank"
                rel="noreferrer"
                data-cursor="GitHub"
                aria-label="GitHub"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] text-secondary-text transition-colors hover:border-primary/50 hover:text-primary"
              >
                <SiGithub size={20} aria-hidden="true" />
              </a>
            </MagneticButton>
            <MagneticButton strength={0.25}>
              <a
                href="https://www.linkedin.com/in/zildjian-aquino-garcia"
                target="_blank"
                rel="noreferrer"
                data-cursor="LinkedIn"
                aria-label="LinkedIn"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] text-secondary-text transition-colors hover:border-primary/50 hover:text-primary"
              >
                <SiLinkedin size={20} aria-hidden="true" />
              </a>
            </MagneticButton>
            <MagneticButton strength={0.25}>
              <a
                href="mailto:zildjiangarciaa@gmail.com"
                data-cursor="Email"
                aria-label="Email"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] text-secondary-text transition-colors hover:border-primary/50 hover:text-primary"
              >
                <MdEmail size={22} aria-hidden="true" />
              </a>
            </MagneticButton>
          </div>

          <nav
            className="md:col-span-3 md:text-right"
            aria-label="Footer navigation"
          >
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-3 font-outfit text-sm font-semibold">
              <li>
                <Link
                  href="/"
                  className="text-secondary-text hover:text-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/works"
                  className="text-secondary-text hover:text-primary transition-colors"
                >
                  Works
                </Link>
              </li>
              <li>
                <Link
                  href="/lab"
                  className="text-secondary-text hover:text-primary transition-colors"
                >
                  UI Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/play"
                  className="text-secondary-text hover:text-primary transition-colors"
                >
                  Multiver Snake
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--glass-border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-outfit text-muted-text">
          <span>Made by Zildjian Garcia</span>
          <span>Singapore</span>
        </div>
      </LiquidGlassCard>
    </footer>
  );
}
