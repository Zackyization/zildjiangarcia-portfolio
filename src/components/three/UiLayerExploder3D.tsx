"use client";

import { useState } from "react";

interface StackLayer {
  id: string;
  step: string;
  title: string;
  summary: string;
  detail: string;
}

const LAYERS: StackLayer[] = [
  {
    id: "ia",
    step: "Layer 1",
    title: "Information architecture",
    summary: "Sort out the user flow before opening Figma.",
    detail:
      "Most cluttered apps just have too many steps in the way. I trim the dead ends first so people see what they actually need.",
  },
  {
    id: "tokens",
    step: "Layer 2",
    title: "Type and grid tokens",
    summary: "Simple type sizing and crisp 1px borders.",
    detail:
      "Good spacing and font sizing do most of the work here, paired with one vivid red accent for key actions.",
  },
  {
    id: "motion",
    step: "Layer 3",
    title: "Interactive states",
    summary: "Keyboard focus and light motion controls.",
    detail:
      "Buttons keep clear keyboard focus and modals lock background scroll. Animations stick to transform and opacity with reduced-motion support.",
  },
  {
    id: "dom",
    step: "Layer 4",
    title: "Shipped production DOM",
    summary: "React 19, TypeScript, MDX, and edge persistence.",
    detail:
      "The final code runs on real phones and desktop browsers, and stays simple enough to update months later.",
  },
];

export function UiLayerExploder3D() {
  const [depth, setDepth] = useState(65);
  const [selectedId, setSelectedId] = useState<string>("tokens");
  const [tilt, setTilt] = useState({ rx: 52, rz: -28 });

  const activeLayer =
    LAYERS.find((layer) => layer.id === selectedId) ?? LAYERS[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: 50 - ny * 12,
      rz: -28 + nx * 16,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 52, rz: -28 });
  };

  const spacingPx = 12 + (depth / 100) * 44;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      {/* Left: Interactive 3D Isometric Stack */}
      <div className="lg:col-span-7 border border-[var(--hairline)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative flex h-[320px] sm:h-[380px] w-full items-center justify-center overflow-hidden"
          style={{ perspective: "1400px" }}
        >
          <div
            className="relative h-48 w-64 sm:h-56 sm:w-80 transition-transform duration-300 ease-out"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${tilt.rx}deg) rotateZ(${tilt.rz}deg) translateY(14px)`,
            }}
          >
            {LAYERS.map((layer, index) => {
              const isSelected = layer.id === selectedId;
              const zOffset = (index - 1.5) * spacingPx;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedId(layer.id)}
                  aria-pressed={isSelected}
                  className={`absolute inset-0 flex flex-col justify-between border p-4 text-left transition-[transform,border-color,background-color] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--bg-base)]"
                      : "border-[var(--hairline-strong)] bg-[var(--bg-base)]/90 hover:border-[var(--ink-primary)]"
                  }`}
                  style={{
                    transform: `translateZ(${zOffset}px)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-medium tabular-nums ${
                        isSelected
                          ? "text-[var(--accent)]"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {layer.step}
                    </span>
                    <span
                      className={`h-2 w-2 ${
                        isSelected
                          ? "bg-[var(--accent)]"
                          : "bg-[var(--hairline-strong)]"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p className="font-[var(--font-display)] text-base font-semibold text-[var(--ink-primary)]">
                      {layer.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Depth Scrub Slider */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-5">
          <label
            htmlFor="ui-layer-depth"
            className="text-sm font-medium text-[var(--ink-secondary)]"
          >
            Layer separation
          </label>
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <input
              id="ui-layer-depth"
              name="layerDepth"
              type="range"
              min={0}
              max={100}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <span className="w-11 text-right text-sm font-medium tabular-nums text-[var(--ink-muted)]">
              {depth}%
            </span>
          </div>
        </div>
      </div>

      {/* Right: Layer Inspector Details */}
      <div className="lg:col-span-5 space-y-6">
        <div className="border-b border-[var(--hairline)] pb-4">
          <p className="text-sm font-medium text-[var(--accent)] tabular-nums">
            {activeLayer.step}
          </p>
          <h3 className="mt-2 font-[var(--font-display)] text-[28px] font-bold leading-tight text-[var(--ink-primary)]">
            {activeLayer.title}
          </h3>
          <p className="mt-2 text-base font-medium text-[var(--ink-primary)]">
            {activeLayer.summary}
          </p>
          <p className="mt-3 text-base text-[var(--ink-secondary)] leading-relaxed max-w-[65ch]">
            {activeLayer.detail}
          </p>
        </div>

        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {LAYERS.map((layer) => {
            const active = layer.id === selectedId;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedId(layer.id)}
                className={`flex w-full items-center justify-between py-3 text-left text-sm transition-[color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  active
                    ? "font-semibold text-[var(--ink-primary)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{layer.title}</span>
                <span className="tabular-nums text-[var(--accent)]">
                  {active ? "Active" : layer.step}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
