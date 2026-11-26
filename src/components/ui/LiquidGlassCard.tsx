"use client";

import { useRef } from "react";

interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  highlightColor?: string;
}

export function LiquidGlassCard({
  children,
  className = "",
  interactive = true,
  highlightColor = "var(--primary-glow)",
  onPointerMove,
  ...rest
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cardRef.current.style.setProperty("--mx", `${x}px`);
      cardRef.current.style.setProperty("--my", `${y}px`);
    }
    onPointerMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`group/glass relative overflow-hidden rounded-2xl liquid-glass transition-all duration-300 ${
        interactive ? "hover:border-primary/40 hover:bg-[var(--glass-bg-hover)]" : ""
      } ${className}`}
      {...rest}
    >
      {interactive && (
        <>
          {/* Specular border rim glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/glass:opacity-100"
            style={{
              background: `radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), ${highlightColor}, transparent 72%)`,
              mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              maskComposite: "exclude",
              WebkitMaskComposite: "xor",
              padding: "1px",
            }}
          />
          {/* Subtle inner liquid sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/glass:opacity-100"
            style={{
              background:
                "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.06), transparent 70%)",
            }}
          />
        </>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
