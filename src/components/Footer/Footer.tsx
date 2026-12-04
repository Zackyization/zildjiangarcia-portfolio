import Link from "next/link";
import { SiGithub, SiLinkedin } from "react-icons/si";
import { MdEmail } from "react-icons/md";

export function Footer() {
  return (
    <footer
      className="w-full border-t border-[var(--hairline)] bg-[var(--bg-base)]"
      role="contentinfo"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-6 space-y-3">
            <h2 className="font-[var(--font-display)] text-[28px] font-bold leading-tight text-[var(--ink-primary)]">
              Got something interesting in mind? Reach out.
            </h2>
            <p className="text-base font-medium text-[var(--ink-secondary)]">
              <a
                href="mailto:zildjiangarciaa@gmail.com"
                className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-[color,text-decoration-color] duration-150 hover:text-[var(--accent)] hover:decoration-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                zildjiangarciaa@gmail.com
              </a>
            </p>
          </div>

          <div className="md:col-span-3 flex md:justify-center gap-3">
            <a
              href="https://github.com/Zackyization"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-secondary)] transition-[color,border-color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <SiGithub size={18} aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/zildjian-aquino-garcia"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-secondary)] transition-[color,border-color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <SiLinkedin size={18} aria-hidden="true" />
            </a>
            <a
              href="mailto:zildjiangarciaa@gmail.com"
              aria-label="Email"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-secondary)] transition-[color,border-color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <MdEmail size={20} aria-hidden="true" />
            </a>
          </div>

          <nav
            className="md:col-span-3 md:text-right"
            aria-label="Footer navigation"
          >
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-3 text-sm font-medium">
              <li>
                <Link
                  href="/"
                  className="text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/works"
                  className="text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  Works
                </Link>
              </li>
              <li>
                <Link
                  href="/lab"
                  className="text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  UI Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/play"
                  className="text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  Multiver Snake
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-[var(--ink-muted)]">
          <span>Made by Zildjian Garcia</span>
          <span>Singapore</span>
        </div>
      </div>
    </footer>
  );
}
