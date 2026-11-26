"use client";

import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-cursor={isDark ? "Light" : "Dark"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative inline-flex h-9 items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 text-xs font-outfit font-semibold text-primary-text transition-all duration-200 hover:border-primary/60 hover:bg-[var(--glass-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
    >
      <span className="relative flex h-4 w-4 items-center justify-center text-primary">
        {isDark ? (
          <FiSun size={15} aria-hidden="true" />
        ) : (
          <FiMoon size={15} aria-hidden="true" />
        )}
      </span>
      <span className="hidden md:inline">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
