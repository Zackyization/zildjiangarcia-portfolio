"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiPlay, FiRotateCcw, FiZap } from "react-icons/fi";
import { useTheme } from "@/components/theme/ThemeProvider";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";

type GameStatus = "idle" | "playing" | "gameover";

interface FallingEntity {
  id: number;
  kind: "hippodog" | "figma" | "hazard";
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  label: string;
}

const LOGICAL_W = 800;
const LOGICAL_H = 460;
const STORAGE_KEY = "zj-multiver-best";

const HAZARDS = [
  "Scope Creep",
  "Em Dash —",
  "5-Step Signup",
  "Corporate Synergy",
  "Popup Modal",
];

const ZEEJAY_QUIPS = [
  "Ok so Scope Creep got you there, happens to the best of us.",
  "Not bad at all. Zero em dashes touched the shipping zone.",
  "Honestly impressive. Most people fold the moment Popup Modal drops.",
  "Clean run. Multiver and the hippodogs live to ship another sprint.",
  "You dodged 5-Step Signup like a true UX minimalist.",
];

export function MultiverGame() {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<GameStatus>("idle");
  const keysRef = useRef<{ left: boolean; right: boolean; dash: boolean }>({
    left: false,
    right: false,
    dash: false,
  });

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [lives, setLives] = useState(3);
  const [quip, setQuip] = useState(ZEEJAY_QUIPS[0]);
  const [bestScore, setBestScore] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      return Number(window.localStorage.getItem(STORAGE_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const stateRef = useRef({
    playerX: LOGICAL_W / 2,
    playerY: LOGICAL_H - 48,
    playerW: 112,
    playerH: 22,
    dashCooldown: 0,
    entities: [] as FallingEntity[],
    nextId: 1,
    spawnTimer: 0,
    elapsed: 0,
    score: 0,
    combo: 1,
    lives: 3,
    flashTimer: 0,
  });

  const startGame = useCallback(() => {
    stateRef.current = {
      playerX: LOGICAL_W / 2,
      playerY: LOGICAL_H - 48,
      playerW: 112,
      playerH: 22,
      dashCooldown: 0,
      entities: [],
      nextId: 1,
      spawnTimer: 0.25,
      elapsed: 0,
      score: 0,
      combo: 1,
      lives: 3,
      flashTimer: 0,
    };
    statusRef.current = "playing";
    setScore(0);
    setCombo(1);
    setLives(3);
    setStatus("playing");
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      }
      if (e.key === " " || e.key === "Shift") {
        keysRef.current.dash = true;
        if (statusRef.current === "playing") e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
      if (e.key === " " || e.key === "Shift") {
        keysRef.current.dash = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTime = performance.now();

    const isDark = theme === "dark";
    const bgFill = isDark ? "#07080c" : "#f3f4f7";
    const gridStroke = isDark
      ? "rgba(255,255,255,0.045)"
      : "rgba(9,9,11,0.055)";
    const textMain = isDark ? "#f5f5f7" : "#09090b";
    const textMuted = isDark ? "#9ca0ac" : "#4b505c";
    const primary = isDark ? "#ff1e38" : "#e5092b";
    const glassFill = isDark
      ? "rgba(255,255,255,0.08)"
      : "rgba(255,255,255,0.82)";

    const spawnEntity = () => {
      const s = stateRef.current;
      const roll = Math.random();
      const speedBoost = 1 + Math.min(s.elapsed / 25, 1.4);

      if (roll < 0.56) {
        s.entities.push({
          id: s.nextId++,
          kind: "hippodog",
          x: 44 + Math.random() * (LOGICAL_W - 88),
          y: -24,
          vx: (Math.random() - 0.5) * 45,
          vy: (135 + Math.random() * 55) * speedBoost,
          radius: 19,
          label: "Hippodog",
        });
      } else if (roll < 0.68) {
        s.entities.push({
          id: s.nextId++,
          kind: "figma",
          x: 44 + Math.random() * (LOGICAL_W - 88),
          y: -24,
          vx: 0,
          vy: (170 + Math.random() * 45) * speedBoost,
          radius: 16,
          label: "Clean UI",
        });
      } else {
        const label = HAZARDS[Math.floor(Math.random() * HAZARDS.length)];
        s.entities.push({
          id: s.nextId++,
          kind: "hazard",
          x: 64 + Math.random() * (LOGICAL_W - 128),
          y: -26,
          vx: (Math.random() - 0.5) * 35,
          vy: (155 + Math.random() * 65) * speedBoost,
          radius: 22,
          label,
        });
      }
    };

    const drawHippodog = (x: number, y: number, r: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = glassFill;
      ctx.strokeStyle = isDark ? "#ffffff" : "#111318";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, r, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute ears
      ctx.beginPath();
      ctx.arc(-r * 0.55, -r * 0.65, 5, 0, Math.PI * 2);
      ctx.arc(r * 0.55, -r * 0.65, 5, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();

      // Eyes + snout
      ctx.fillStyle = textMain;
      ctx.beginPath();
      ctx.arc(-6, -2, 2.3, 0, Math.PI * 2);
      ctx.arc(6, -2, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 5, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      if (statusRef.current === "playing") {
        s.elapsed += dt;
        s.spawnTimer -= dt;
        s.dashCooldown = Math.max(0, s.dashCooldown - dt);
        s.flashTimer = Math.max(0, s.flashTimer - dt);

        if (s.spawnTimer <= 0) {
          spawnEntity();
          s.spawnTimer = Math.max(0.32, 0.88 - s.elapsed * 0.012);
        }

        const dir =
          (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        let moveSpeed = 420;
        if (keysRef.current.dash && s.dashCooldown <= 0 && dir !== 0) {
          moveSpeed = 940;
          s.dashCooldown = 0.55;
        }
        s.playerX = Math.max(
          s.playerW / 2 + 12,
          Math.min(LOGICAL_W - s.playerW / 2 - 12, s.playerX + dir * moveSpeed * dt),
        );

        const remaining: FallingEntity[] = [];
        for (const ent of s.entities) {
          ent.x += ent.vx * dt;
          ent.y += ent.vy * dt;
          if (ent.x < ent.radius + 10 || ent.x > LOGICAL_W - ent.radius - 10) {
            ent.vx *= -1;
          }

          const hitX =
            Math.abs(ent.x - s.playerX) <= s.playerW / 2 + ent.radius * 0.75;
          const hitY =
            ent.y + ent.radius >= s.playerY - s.playerH / 2 &&
            ent.y - ent.radius <= s.playerY + s.playerH / 2;

          if (hitX && hitY) {
            if (ent.kind === "hippodog") {
              s.score += 10 * s.combo;
              s.combo = Math.min(6, s.combo + 1);
              setScore(s.score);
              setCombo(s.combo);
            } else if (ent.kind === "figma") {
              s.score += 25 * s.combo;
              s.combo = Math.min(6, s.combo + 1);
              setScore(s.score);
              setCombo(s.combo);
            } else {
              s.lives -= 1;
              s.combo = 1;
              s.flashTimer = 0.25;
              setLives(s.lives);
              setCombo(1);
              if (s.lives <= 0) {
                statusRef.current = "gameover";
                setStatus("gameover");
                setQuip(
                  ZEEJAY_QUIPS[Math.floor(Math.random() * ZEEJAY_QUIPS.length)],
                );
                setBestScore((prev) => {
                  const nextBest = Math.max(prev, s.score);
                  try {
                    window.localStorage.setItem(STORAGE_KEY, String(nextBest));
                  } catch {
                    // Ignore
                  }
                  return nextBest;
                });
              }
            }
            continue;
          }

          if (ent.y < LOGICAL_H + 40) {
            remaining.push(ent);
          } else if (ent.kind === "hippodog") {
            s.combo = 1;
            setCombo(1);
          }
        }
        s.entities = remaining;
      }

      // Draw Arena
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Grid lines
      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= LOGICAL_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, LOGICAL_H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= LOGICAL_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(LOGICAL_W, gy);
        ctx.stroke();
      }

      if (s.flashTimer > 0) {
        ctx.fillStyle = "rgba(255, 30, 56, 0.16)";
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Entities
      for (const ent of s.entities) {
        if (ent.kind === "hippodog") {
          drawHippodog(ent.x, ent.y, ent.radius);
        } else if (ent.kind === "figma") {
          ctx.save();
          ctx.fillStyle = primary;
          ctx.beginPath();
          ctx.roundRect(ent.x - 36, ent.y - 13, 72, 26, 13);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(ent.label, ent.x, ent.y + 0.5);
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = isDark ? "rgba(255,30,56,0.22)" : "rgba(229,9,43,0.14)";
          ctx.strokeStyle = primary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(ent.x - 56, ent.y - 14, 112, 28, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = textMain;
          ctx.font = "700 11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(ent.label, ent.x, ent.y + 0.5);
          ctx.restore();
        }
      }

      // Multiver Glass Paddle
      ctx.save();
      const px = s.playerX - s.playerW / 2;
      const py = s.playerY - s.playerH / 2;
      ctx.fillStyle = glassFill;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, s.playerW, s.playerH, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = textMain;
      ctx.font = "700 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("MULTIVER", s.playerX, s.playerY + 0.5);
      ctx.restore();

      // Subtle arena hint when idle
      if (statusRef.current === "idle") {
        ctx.fillStyle = textMuted;
        ctx.font = "600 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          "Move with Arrow keys, A / D, or drag inside the arena",
          LOGICAL_W / 2,
          LOGICAL_H - 16,
        );
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [theme]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (statusRef.current !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    stateRef.current.playerX = Math.max(
      stateRef.current.playerW / 2 + 12,
      Math.min(LOGICAL_W - stateRef.current.playerW / 2 - 12, relX),
    );
  };

  return (
    <div className="space-y-6">
      <LiquidGlassCard className="p-4 sm:p-6" interactive={false}>
        {/* Arcade HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2">
              <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.18em] text-muted-text">
                Score
              </p>
              <p className="font-outfit text-xl font-bold text-primary-text">
                {score}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2">
              <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.18em] text-muted-text">
                Combo
              </p>
              <p className="font-outfit text-xl font-bold text-primary">
                x{combo}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2">
              <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.18em] text-muted-text">
                Best
              </p>
              <p className="font-outfit text-xl font-bold text-primary-text">
                {bestScore}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-label={`${lives} lives left`}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-3.5 w-3.5 rounded-full transition-all ${
                    i < lives
                      ? "bg-primary shadow-[0_0_10px_var(--primary-glow)]"
                      : "bg-[var(--glass-border)]"
                  }`}
                />
              ))}
            </div>
            <Link
              href="/works"
              data-cursor="Works"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] px-3.5 py-1.5 font-outfit text-xs font-bold text-secondary-text hover:border-primary/50 hover:text-primary transition-colors"
            >
              <FiArrowLeft size={13} aria-hidden="true" />
              <span>Back to Works</span>
            </Link>
          </div>
        </div>

        {/* Canvas Arena */}
        <div className="relative aspect-[800/460] w-full overflow-hidden rounded-2xl border border-[var(--glass-border)]">
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasPointerMove}
            data-cursor="Move"
            className="h-full w-full touch-none block"
          />

          {status !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 p-6 text-center backdrop-blur-md">
              <div className="relative mb-3 h-20 w-44 overflow-hidden rounded-xl bg-[#f5f5f7] p-2">
                <Image
                  src="/assets/error_hippo_dogs.svg"
                  alt="Multiver and his fellow hippodogs"
                  fill
                  loading="eager"
                  className="object-contain p-1"
                />
              </div>

              {status === "idle" ? (
                <>
                  <h2 className="font-outfit text-2xl sm:text-3xl font-bold text-white">
                    Multiver &amp; the Hippodogs
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-white/80">
                    Catch falling hippodogs and Clean UI pills while dodging
                    Scope Creep, Em Dashes, and messy UX blockers.
                  </p>
                  <button
                    type="button"
                    onClick={startGame}
                    data-cursor="Play"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105 cursor-pointer"
                  >
                    <FiPlay size={15} aria-hidden="true" />
                    <span>Start Round</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="font-outfit text-xs font-bold uppercase tracking-[0.2em] text-primary">
                    Round Over
                  </p>
                  <h2 className="mt-1 font-outfit text-3xl font-bold text-white">
                    Score {score}
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-white/85">{quip}</p>
                  <button
                    type="button"
                    onClick={startGame}
                    data-cursor="Retry"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105 cursor-pointer"
                  >
                    <FiRotateCcw size={15} aria-hidden="true" />
                    <span>Play Again</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile Touch Controls */}
        <div className="mt-4 flex items-center justify-between gap-3 sm:hidden">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            className="flex-1 rounded-xl liquid-glass py-3 font-outfit text-sm font-bold text-primary-text active:bg-primary active:text-white"
          >
            Left
          </button>
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            className="flex-1 rounded-xl liquid-glass py-3 font-outfit text-sm font-bold text-primary-text active:bg-primary active:text-white"
          >
            Right
          </button>
        </div>

        <p className="mt-3 hidden sm:flex items-center justify-center gap-2 font-outfit text-xs text-muted-text">
          <FiZap size={13} className="text-primary" aria-hidden="true" />
          <span>
            Tip: Use Arrow keys or A/D plus Spacebar for a quick crimson dash, or
            just glide your mouse across the arena.
          </span>
        </p>
      </LiquidGlassCard>
    </div>
  );
}
