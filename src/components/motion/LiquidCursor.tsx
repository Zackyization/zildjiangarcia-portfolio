"use client";

import { useEffect, useRef, useState } from "react";

export function LiquidCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reducedMotion) return;

    document.body.classList.add("has-liquid-cursor");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest<HTMLElement>("[data-cursor]");
      if (tagged) {
        setLabel(tagged.dataset.cursor || null);
      } else if (target?.closest("a, button, [role='button']")) {
        setLabel("");
      } else {
        setLabel(null);
      }
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("has-liquid-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!visible) return null;

  const hasText = Boolean(label && label.length > 0);
  const isInteractive = label !== null;

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-200 ease-out backdrop-blur-md ${
          hasText
            ? "h-8 px-3.5 border-primary/60 bg-primary/90 text-white shadow-[0_8px_24px_var(--primary-glow)]"
            : isInteractive
              ? "h-9 w-9 border-primary/70 bg-primary/15 shadow-[0_0_20px_var(--primary-glow)]"
              : "h-5 w-5 border-[var(--glass-border-strong)] bg-[var(--glass-bg)] shadow-sm"
        }`}
      >
        {hasText ? (
          <span className="font-outfit text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
            {label}
          </span>
        ) : (
          <span
            className={`rounded-full bg-primary transition-all duration-200 ${
              isInteractive ? "h-1.5 w-1.5" : "h-1 w-1"
            }`}
          />
        )}
      </div>
    </div>
  );
}
