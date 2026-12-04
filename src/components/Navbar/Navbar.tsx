"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { href: "/works", label: "Works" },
  { href: "/lab", label: "UI Lab" },
  { href: "/play", label: "Snake" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,border-color] duration-150 ease-out ${
        scrolled
          ? "border-b border-[var(--hairline)] bg-[var(--bg-base)]/92 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-6 sm:px-10">
        <Link
          href="/"
          className="font-[var(--font-display)] text-lg sm:text-xl font-bold tracking-tight text-[var(--ink-primary)] transition-[color] duration-150 ease-out hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Zildjian Garcia
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden sm:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} transition-[color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <a
            href="mailto:zildjiangarciaa@gmail.com"
            title="zildjiangarciaa@gmail.com"
            className={`${styles.navLink} text-[var(--ink-secondary)] transition-[color] duration-150 ease-out hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]`}
          >
            Contact
          </a>

          <ThemeToggle />
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-3 sm:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open menu"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--hairline)] text-[var(--ink-primary)] transition-[border-color,color] duration-150 ease-out hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <FiMenu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 transition-[opacity] duration-200 sm:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />

      {/* Mobile full-height drawer */}
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 right-0 z-50 w-[85%] max-w-xs overscroll-contain border-l border-[var(--hairline)] bg-[var(--bg-base)] p-6 transition-transform duration-300 ease-out will-change-transform sm:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
          <span className="font-[var(--font-display)] text-sm font-semibold text-[var(--ink-muted)]">
            Navigation
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--hairline)] text-[var(--ink-primary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <FiX size={18} aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-8 space-y-5">
          {[
            { href: "/", label: "Home" },
            { href: "/works", label: "Works" },
            { href: "/lab", label: "UI Lab" },
            { href: "/play", label: "Snake" },
          ].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block font-[var(--font-display)] text-3xl font-bold leading-tight transition-[color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  pathname === item.href
                    ? "text-[var(--accent)]"
                    : "text-[var(--ink-primary)] hover:text-[var(--accent)]"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-6 border-t border-[var(--hairline)] flex flex-col gap-4 text-sm font-medium">
            <a
              href="https://github.com/Zackyization"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="text-[var(--ink-secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/zildjian-aquino-garcia"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="text-[var(--ink-secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              LinkedIn
            </a>
            <a
              href="mailto:zildjiangarciaa@gmail.com"
              onClick={() => setOpen(false)}
              className="text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              zildjiangarciaa@gmail.com
            </a>
          </li>
        </ul>
      </aside>
    </header>
  );
}
