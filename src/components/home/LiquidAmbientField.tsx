"use client";

import { useEffect, useRef } from "react";

export function LiquidAmbientField() {
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      el.style.setProperty("--pointer-x", `${x.toFixed(2)}%`);
      el.style.setProperty("--pointer-y", `${y.toFixed(2)}%`);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <div
      ref={fieldRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural grid */}
      <div className="ambient-grid absolute inset-0 opacity-70" />

      {/* Top-right vivid crimson caustic */}
      <div
        className="animate-caustic absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, var(--ambient-crimson) 0%, transparent 70%)",
        }}
      />

      {/* Bottom-left deep secondary caustic */}
      <div
        className="animate-caustic-slow absolute -bottom-48 left-[-12%] h-[34rem] w-[34rem] rounded-full blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, var(--ambient-secondary) 0%, transparent 72%)",
        }}
      />

      {/* Subtle cursor-tracked optical glow */}
      <div
        className="hidden md:block absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(520px circle at var(--pointer-x, 50%) var(--pointer-y, 35%), var(--primary-soft), transparent 65%)",
        }}
      />
    </div>
  );
}
