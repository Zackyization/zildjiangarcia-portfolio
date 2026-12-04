"use client";

import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { FiRotateCcw } from "react-icons/fi";

interface SkillPill {
  label: string;
  variant: "accent" | "primary" | "surface" | "outline-accent";
}

export const HERO_SKILL_PILLS: SkillPill[] = [
  { label: "Product Engineering", variant: "accent" },
  { label: "UI/UX Design", variant: "primary" },
  { label: "Solution Architecture", variant: "surface" },
  { label: "Web Development", variant: "surface" },
  { label: "Design Systems", variant: "surface" },
  { label: "Cloud Architecture", variant: "surface" },
  { label: "Indie Game Dev", variant: "outline-accent" },
];

const VARIANT_CLASSES: Record<SkillPill["variant"], string> = {
  accent: "bg-[var(--accent)] text-white border border-[var(--accent)]",
  primary:
    "bg-[var(--ink-primary)] text-[var(--bg-base)] border border-[var(--ink-primary)]",
  surface:
    "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--hairline-strong)]",
  "outline-accent":
    "bg-[var(--bg-base)] text-[var(--ink-primary)] border border-[var(--accent)]",
};

interface HeroGravityStageProps {
  children: React.ReactNode;
  className?: string;
}

export function HeroGravityStage({
  children,
  className = "",
}: HeroGravityStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const physicsLayerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const stage = stageRef.current;
    const physicsLayer = physicsLayerRef.current;
    if (!stage || !physicsLayer) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width < 100 || height < 100) return;

    const { Engine, World, Bodies, Body, Mouse, MouseConstraint } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.001 },
    });

    const wallThickness = 80;
    const floor = Bodies.rectangle(
      width / 2,
      height + wallThickness / 2,
      width + 240,
      wallThickness,
      { isStatic: true, friction: 0.5, restitution: 0.3 },
    );
    const leftWall = Bodies.rectangle(
      -wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true, friction: 0.2 },
    );
    const rightWall = Bodies.rectangle(
      width + wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true, friction: 0.2 },
    );
    const staticWalls: Matter.Body[] = [floor, leftWall, rightWall];

    // Add invisible collider matching centered 3D rig on md+ screens so pills deflect around it
    let obstacleBody: Matter.Body | null = null;
    const obstacleEl = stage.querySelector<HTMLElement>(
      "[data-gravity-obstacle]",
    );
    if (obstacleEl && width >= 768) {
      const stageRect = stage.getBoundingClientRect();
      const obsRect = obstacleEl.getBoundingClientRect();
      const obsW = Math.max(80, obsRect.width * 0.78);
      const obsH = Math.max(80, obsRect.height * 0.72);
      const obsX = obsRect.left - stageRect.left + obsRect.width / 2;
      const obsY = obsRect.top - stageRect.top + obsRect.height / 2;
      obstacleBody = Bodies.rectangle(obsX, obsY, obsW, obsH, {
        isStatic: true,
        chamfer: { radius: 28 },
        restitution: 0.45,
        friction: 0.15,
      });
      staticWalls.push(obstacleBody);
    }

    World.add(engine.world, staticWalls);

    // Measure pills and spawn from alternating left and right drop lanes
    const isDesktop = width >= 768;
    const pillEntries: Array<{
      el: HTMLDivElement;
      body: Matter.Body;
      w: number;
      h: number;
    }> = [];

    HERO_SKILL_PILLS.forEach((_, idx) => {
      const el = pillRefs.current[idx];
      if (!el) return;

      const w = el.offsetWidth || 160;
      const h = el.offsetHeight || 40;
      const laneLeft = idx % 2 === 0;
      const laneX = isDesktop
        ? laneLeft
          ? width * (0.14 + (idx % 3) * 0.05)
          : width * (0.86 - (idx % 3) * 0.05)
        : width * (0.22 + ((idx * 0.19) % 0.56));
      const clampedX = Math.min(
        Math.max(w / 2 + 12, laneX),
        width - w / 2 - 12,
      );
      const spawnY = -40 - idx * 62;
      const angle = (idx % 2 === 0 ? -1 : 1) * (0.08 + (idx % 3) * 0.05);

      const body = Bodies.rectangle(clampedX, spawnY, w, h, {
        chamfer: { radius: h / 2 },
        restitution: 0.34,
        friction: 0.35,
        frictionAir: 0.014,
        density: 0.0018,
        angle,
      });

      // Slight horizontal drift toward sides/center floor
      Body.setVelocity(body, {
        x: isDesktop ? (laneLeft ? -0.6 : 0.6) : (idx % 2 === 0 ? 0.5 : -0.5),
        y: 1.5,
      });

      pillEntries.push({ el, body, w, h });
    });

    World.add(
      engine.world,
      pillEntries.map((p) => p.body),
    );

    // Add ceiling after pills have dropped into the stage so thrown pills stay in bounds
    let ceilingBody: Matter.Body | null = null;
    const ceilingTimer = window.setTimeout(() => {
      ceilingBody = Bodies.rectangle(
        stage.clientWidth / 2,
        -wallThickness / 2,
        stage.clientWidth + 240,
        wallThickness,
        { isStatic: true, restitution: 0.3 },
      );
      World.add(engine.world, ceilingBody);
    }, 1700);

    // MouseConstraint lets users drag and toss individual pills without blocking 3D center drag
    const mouse = Mouse.create(physicsLayer);
    const mWithHandlers = mouse as unknown as {
      mousemove: EventListener;
      mousedown: EventListener;
      mouseup: EventListener;
      mousewheel: EventListener;
    };
    // Let page scroll smoothly even when cursor rests over a pill
    physicsLayer.removeEventListener("mousewheel", mWithHandlers.mousewheel);
    physicsLayer.removeEventListener("DOMMouseScroll", mWithHandlers.mousewheel);

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false },
      },
    });
    World.add(engine.world, mouseConstraint);

    const releasePointerLayer = () => {
      physicsLayer.style.pointerEvents = "none";
    };
    window.addEventListener("pointerup", releasePointerLayer);
    window.addEventListener("pointercancel", releasePointerLayer);

    // ResizeObserver keeps walls, floor, and ceiling aligned with viewport changes
    const ro = new ResizeObserver(() => {
      const nw = stage.clientWidth;
      const nh = stage.clientHeight;
      if (nw < 100 || nh < 100) return;

      Body.setPosition(floor, { x: nw / 2, y: nh + wallThickness / 2 });
      Body.setPosition(rightWall, { x: nw + wallThickness / 2, y: nh / 2 });
      if (ceilingBody) {
        Body.setPosition(ceilingBody, { x: nw / 2, y: -wallThickness / 2 });
      }
      if (obstacleBody && obstacleEl) {
        const stageRect = stage.getBoundingClientRect();
        const obsRect = obstacleEl.getBoundingClientRect();
        Body.setPosition(obstacleBody, {
          x: obsRect.left - stageRect.left + obsRect.width / 2,
          y: obsRect.top - stageRect.top + obsRect.height / 2,
        });
      }
      pillEntries.forEach(({ body, w, h }) => {
        const cx = Math.min(Math.max(w / 2 + 8, body.position.x), nw - w / 2 - 8);
        const cy = Math.min(body.position.y, nh - h / 2 - 4);
        if (cx !== body.position.x || cy !== body.position.y) {
          Body.setPosition(body, { x: cx, y: cy });
        }
      });
    });
    ro.observe(stage);

    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(stage);

    let rafId = 0;
    let lastTime = performance.now();
    queueMicrotask(() => setReady(true));

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inViewport) {
        lastTime = now;
        return;
      }

      const dt = Math.min(now - lastTime, 32);
      lastTime = now;
      Engine.update(engine, dt);

      for (const { el, body, w, h } of pillEntries) {
        const x = body.position.x - w / 2;
        const y = body.position.y - h / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(ceilingTimer);
      window.removeEventListener("pointerup", releasePointerLayer);
      window.removeEventListener("pointercancel", releasePointerLayer);
      ro.disconnect();
      io.disconnect();
      physicsLayer.removeEventListener("mousemove", mWithHandlers.mousemove);
      physicsLayer.removeEventListener("mousedown", mWithHandlers.mousedown);
      physicsLayer.removeEventListener("mouseup", mWithHandlers.mouseup);
      physicsLayer.removeEventListener("touchmove", mWithHandlers.mousemove);
      physicsLayer.removeEventListener("touchstart", mWithHandlers.mousedown);
      physicsLayer.removeEventListener("touchend", mWithHandlers.mouseup);
      World.clear(engine.world, false);
      Engine.clear(engine);
      physicsLayer.style.pointerEvents = "none";
    };
  }, [reducedMotion, replayCount]);

  return (
    <div ref={stageRef} className={`relative flex-1 flex flex-col ${className}`}>
      {children}

      {reducedMotion ? (
        <div className="relative z-30 mt-4 flex flex-wrap items-center justify-center gap-2.5 pb-4">
          {HERO_SKILL_PILLS.map((pill) => (
            <span
              key={pill.label}
              className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap ${VARIANT_CLASSES[pill.variant]}`}
            >
              {pill.label}
            </span>
          ))}
        </div>
      ) : (
        <>
          <div
            ref={physicsLayerRef}
            aria-label="Interactive falling skillset tags"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
          >
            {HERO_SKILL_PILLS.map((pill, idx) => (
              <div
                key={pill.label}
                ref={(el) => {
                  pillRefs.current[idx] = el;
                }}
                onPointerDown={() => {
                  if (physicsLayerRef.current) {
                    physicsLayerRef.current.style.pointerEvents = "auto";
                  }
                }}
                className={`pointer-events-auto absolute left-0 top-0 select-none touch-none rounded-full px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-grab active:cursor-grabbing ${VARIANT_CLASSES[pill.variant]} ${ready ? "opacity-100" : "opacity-0"}`}
              >
                {pill.label}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            aria-label="Replay falling skills"
            className="order-first self-end mb-2 md:order-none md:mb-0 md:absolute md:right-0 md:top-2 z-40 inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg-base)]/90 px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <FiRotateCcw size={12} aria-hidden="true" />
            <span>Replay drop</span>
          </button>
        </>
      )}
    </div>
  );
}
