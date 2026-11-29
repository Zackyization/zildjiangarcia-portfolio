"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { MagneticButton } from "@/components/motion/MagneticButton";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { href: "/works", label: "Works", cursor: "Open" },
  { href: "/lab", label: "UI Lab", cursor: "Inspect" },
  { href: "/play", label: "Play", cursor: "Play", badge: true },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-3 z-50 w-full px-4 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full liquid-glass px-4 py-2.5 sm:px-6">
        <MagneticButton strength={0.2}>
          <Link
            href="/"
            data-cursor="Home"
            className="inline-flex items-center gap-2.5 font-outfit text-sm font-bold tracking-tight text-primary-text transition-colors hover:text-primary"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_12px_var(--primary-glow)]" />
            <span>Zildjian G.</span>
          </Link>
        </MagneticButton>

        {/* Desktop nav */}
        <nav
          className="hidden sm:flex items-center gap-6 text-sm font-outfit font-semibold"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <MagneticButton key={item.href} strength={0.22}>
                <Link
                  href={item.href}
                  data-cursor={item.cursor}
                  className={`${styles.navLink} inline-flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? "text-primary"
                      : "text-secondary-text hover:text-primary-text"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/30">
                      Game
                    </span>
                  )}
                </Link>
              </MagneticButton>
            );
          })}

          <MagneticButton strength={0.22}>
            <a
              href="mailto:zildjiangarciaa@gmail.com"
              data-cursor="Email"
              className={`${styles.navLink} text-secondary-text hover:text-primary-text transition-colors`}
              title="zildjiangarciaa@gmail.com"
            >
              Contact
            </a>
          </MagneticButton>

          <ThemeToggle />
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open menu"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] text-primary-text hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <FiMenu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity sm:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />

      {/* Right-side drawer */}
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        className={`fixed inset-y-3 right-3 z-50 w-[84%] max-w-xs rounded-3xl liquid-glass-strong p-6 outline-none transition-transform duration-300 will-change-transform sm:hidden ${
          open ? "translate-x-0" : "translate-x-[115%]"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="font-outfit text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Menu
          </span>
          <button
            ref={closeBtnRef}
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--glass-border)] text-primary-text hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <FiX size={20} aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-10 space-y-6">
          {[
            { href: "/", label: "Home" },
            { href: "/works", label: "Works" },
            { href: "/lab", label: "UI Lab" },
            { href: "/play", label: "Play" },
          ].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block text-4xl font-bold font-outfit leading-none transition-colors ${
                  pathname === item.href
                    ? "text-primary"
                    : "text-primary-text hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-4 border-t border-[var(--glass-border)] flex flex-col gap-4">
            <a
              href="https://github.com/Zackyization"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="text-lg font-bold font-outfit text-secondary-text hover:text-primary"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/zildjian-aquino-garcia"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="text-lg font-bold font-outfit text-secondary-text hover:text-primary"
            >
              LinkedIn
            </a>
            <a
              href="mailto:zildjiangarciaa@gmail.com"
              onClick={() => setOpen(false)}
              className="text-lg font-bold font-outfit text-primary"
            >
              zildjiangarciaa@gmail.com
            </a>
          </li>
        </ul>
      </aside>
    </header>
  );
}
