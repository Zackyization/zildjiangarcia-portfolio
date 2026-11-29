"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiAward,
  FiCheck,
  FiPause,
  FiPlay,
  FiRotateCcw,
  FiSend,
} from "react-icons/fi";
import { useTheme } from "@/components/theme/ThemeProvider";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import type { LeaderboardEntry } from "@/lib/leaderboard";

type GameStatus = "idle" | "playing" | "paused" | "gameover";
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

interface GridPoint {
  x: number;
  y: number;
}

interface BonusPill {
  x: number;
  y: number;
  expiresAt: number;
  durationMs: number;
}

const COLS = 22;
const ROWS = 16;
const CELL = 32;
const LOGICAL_W = COLS * CELL; // 704
const LOGICAL_H = ROWS * CELL; // 512

const BEST_STORAGE_KEY = "zj-snake-best";
const NICK_STORAGE_KEY = "zj-snake-nickname";

const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

const DIR_DELTA: Record<Direction, GridPoint> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const ZEEJAY_QUIPS = [
  "Ok so you clipped the wall there, honestly happens to everyone.",
  "Clean steering. Multiver and the hippodogs approve.",
  "Not bad at all. Drop your nickname and lock that score in.",
  "You kept things simple and grabbed a decent stack of snacks.",
  "One tight turn too late. Go again and beat your own score.",
];

function createInitialSnake(): GridPoint[] {
  const cy = Math.floor(ROWS / 2);
  return [
    { x: 7, y: cy },
    { x: 6, y: cy },
    { x: 5, y: cy },
  ];
}

function randomEmptyCell(occupied: GridPoint[]): GridPoint {
  const used = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const candidates: GridPoint[] = [];
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      if (!used.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) return { x: 0, y: 0 };
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function MultiverGame() {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<GameStatus>("idle");
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [snakeLength, setSnakeLength] = useState(3);
  const [quip, setQuip] = useState(ZEEJAY_QUIPS[0]);

  const [bestScore, setBestScore] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      return Number(window.localStorage.getItem(BEST_STORAGE_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const [nickname, setNickname] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(NICK_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [boardLoading, setBoardLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submittedRunScore, setSubmittedRunScore] = useState<number | null>(
    null,
  );

  const gameRef = useRef({
    snake: createInitialSnake(),
    dir: "RIGHT" as Direction,
    turnQueue: [] as Direction[],
    food: { x: 15, y: Math.floor(ROWS / 2) } as GridPoint,
    bonus: null as BonusPill | null,
    eatenCount: 0,
    score: 0,
    lastTick: 0,
    flashTimer: 0,
  });

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { entries?: LeaderboardEntry[] };
      if (Array.isArray(data.entries)) {
        setLeaderboard(data.entries);
      }
    } catch {
      // Non-fatal if offline
    } finally {
      setBoardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const persistNickname = (value: string) => {
    setNickname(value);
    try {
      window.localStorage.setItem(NICK_STORAGE_KEY, value);
    } catch {
      // Ignore storage errors
    }
  };

  const startGame = useCallback(() => {
    const initialSnake = createInitialSnake();
    gameRef.current = {
      snake: initialSnake,
      dir: "RIGHT",
      turnQueue: [],
      food: randomEmptyCell(initialSnake),
      bonus: null,
      eatenCount: 0,
      score: 0,
      lastTick: performance.now(),
      flashTimer: 0,
    };
    statusRef.current = "playing";
    setScore(0);
    setSnakeLength(initialSnake.length);
    setSubmitFeedback(null);
    setSubmittedRunScore(null);
    setStatus("playing");
  }, []);

  const togglePause = useCallback(() => {
    if (statusRef.current === "playing") {
      statusRef.current = "paused";
      setStatus("paused");
    } else if (statusRef.current === "paused") {
      gameRef.current.lastTick = performance.now();
      statusRef.current = "playing";
      setStatus("playing");
    }
  }, []);

  const queueDirection = useCallback((nextDir: Direction) => {
    if (statusRef.current !== "playing") return;
    const g = gameRef.current;
    const lastPlanned =
      g.turnQueue.length > 0 ? g.turnQueue[g.turnQueue.length - 1] : g.dir;
    if (nextDir === lastPlanned || OPPOSITE[nextDir] === lastPlanned) return;
    if (g.turnQueue.length < 2) {
      g.turnQueue.push(nextDir);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (isTyping) return;

      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if (statusRef.current === "playing") e.preventDefault();
        queueDirection("UP");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        if (statusRef.current === "playing") e.preventDefault();
        queueDirection("DOWN");
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        if (statusRef.current === "playing") e.preventDefault();
        queueDirection("LEFT");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        if (statusRef.current === "playing") e.preventDefault();
        queueDirection("RIGHT");
      } else if (e.key === " " || e.key === "p" || e.key === "P") {
        if (
          statusRef.current === "playing" ||
          statusRef.current === "paused"
        ) {
          e.preventDefault();
          togglePause();
        }
      } else if (
        e.key === "Enter" &&
        (statusRef.current === "idle" || statusRef.current === "gameover")
      ) {
        e.preventDefault();
        startGame();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [queueDirection, startGame, togglePause]);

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

    const isDark = theme === "dark";
    const bgFill = isDark ? "#07080c" : "#f3f4f7";
    const gridStroke = isDark
      ? "rgba(255,255,255,0.045)"
      : "rgba(9,9,11,0.055)";
    const textMain = isDark ? "#f5f5f7" : "#09090b";
    const primary = isDark ? "#ff1e38" : "#e5092b";
    const glassFill = isDark
      ? "rgba(255,255,255,0.12)"
      : "rgba(255,255,255,0.88)";
    const segmentBorder = isDark
      ? "rgba(255,255,255,0.22)"
      : "rgba(9,9,11,0.18)";

    const stepGame = (now: number) => {
      const g = gameRef.current;
      if (g.bonus && now >= g.bonus.expiresAt) {
        g.bonus = null;
      }

      if (g.turnQueue.length > 0) {
        g.dir = g.turnQueue.shift()!;
      }

      const delta = DIR_DELTA[g.dir];
      const nextHead: GridPoint = {
        x: g.snake[0].x + delta.x,
        y: g.snake[0].y + delta.y,
      };

      const hitWall =
        nextHead.x < 0 ||
        nextHead.x >= COLS ||
        nextHead.y < 0 ||
        nextHead.y >= ROWS;

      const ateFood = nextHead.x === g.food.x && nextHead.y === g.food.y;
      const ateBonus = Boolean(
        g.bonus && nextHead.x === g.bonus.x && nextHead.y === g.bonus.y,
      );
      const willGrow = ateFood || ateBonus;

      // Tail moves out of the way unless growing
      const bodyToCheck = willGrow ? g.snake : g.snake.slice(0, -1);
      const hitSelf = bodyToCheck.some(
        (seg) => seg.x === nextHead.x && seg.y === nextHead.y,
      );

      if (hitWall || hitSelf) {
        g.flashTimer = 0.28;
        statusRef.current = "gameover";
        setStatus("gameover");
        setQuip(ZEEJAY_QUIPS[Math.floor(Math.random() * ZEEJAY_QUIPS.length)]);
        setBestScore((prev) => {
          const nextBest = Math.max(prev, g.score);
          try {
            window.localStorage.setItem(BEST_STORAGE_KEY, String(nextBest));
          } catch {
            // Ignore
          }
          return nextBest;
        });
        return;
      }

      g.snake.unshift(nextHead);
      if (!willGrow) {
        g.snake.pop();
      } else {
        if (ateFood) {
          g.score += 10;
          g.eatenCount += 1;
          const occupied = g.bonus ? [...g.snake, g.bonus] : g.snake;
          g.food = randomEmptyCell(occupied);

          if (g.eatenCount % 5 === 0 && !g.bonus) {
            const spot = randomEmptyCell([...g.snake, g.food]);
            g.bonus = {
              x: spot.x,
              y: spot.y,
              durationMs: 7500,
              expiresAt: now + 7500,
            };
          }
        }
        if (ateBonus) {
          g.score += 30;
          g.bonus = null;
        }
        setScore(g.score);
        setSnakeLength(g.snake.length);
      }
    };

    const drawHippodogFood = (gx: number, gy: number, pulse: number) => {
      const cx = gx * CELL + CELL / 2;
      const cy = gy * CELL + CELL / 2;
      const r = (CELL * 0.34) * (1 + Math.sin(pulse * 5) * 0.06);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = glassFill;
      ctx.strokeStyle = isDark ? "#ffffff" : "#111318";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 1.5, r, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ears
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(-r * 0.55, -r * 0.65, 3.2, 0, Math.PI * 2);
      ctx.arc(r * 0.55, -r * 0.65, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Eyes & snout
      ctx.fillStyle = textMain;
      ctx.beginPath();
      ctx.arc(-3.5, -1, 1.6, 0, Math.PI * 2);
      ctx.arc(3.5, -1, 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 3.5, 4, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawBonusPill = (bonus: BonusPill, now: number) => {
      const cx = bonus.x * CELL + CELL / 2;
      const cy = bonus.y * CELL + CELL / 2;
      const remainingRatio = Math.max(
        0,
        (bonus.expiresAt - now) / bonus.durationMs,
      );

      ctx.save();
      // Countdown ring
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        CELL * 0.44,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * remainingRatio,
      );
      ctx.stroke();

      // Pill badge
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.roundRect(cx - 12, cy - 8, 24, 16, 8);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 8.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+30", cx, cy + 0.5);
      ctx.restore();
    };

    const drawMultiverHead = (head: GridPoint, dir: Direction) => {
      const cx = head.x * CELL + CELL / 2;
      const cy = head.y * CELL + CELL / 2;
      const pad = 2.5;
      const size = CELL - pad * 2;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = primary;
      ctx.strokeStyle = isDark ? "#ffffff" : "#09090b";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-size / 2, -size / 2, size, size, 9);
      ctx.fill();
      ctx.stroke();

      // Directional eyes
      const eyeOffset = 4.5;
      const d = DIR_DELTA[dir];
      const ex1 = d.x * 4 - d.y * eyeOffset;
      const ey1 = d.y * 4 + d.x * eyeOffset;
      const ex2 = d.x * 4 + d.y * eyeOffset;
      const ey2 = d.y * 4 - d.x * eyeOffset;

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex1, ey1, 3.2, 0, Math.PI * 2);
      ctx.arc(ex2, ey2, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#050507";
      ctx.beginPath();
      ctx.arc(ex1 + d.x * 1.1, ey1 + d.y * 1.1, 1.5, 0, Math.PI * 2);
      ctx.arc(ex2 + d.x * 1.1, ey2 + d.y * 1.1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      const g = gameRef.current;

      if (statusRef.current === "playing") {
        // Gentle speed ramp from 135ms down to 72ms
        const tickMs = Math.max(72, 135 - Math.floor(g.score / 25) * 3);
        if (now - g.lastTick >= tickMs) {
          g.lastTick = now;
          stepGame(now);
        }
      }

      if (g.flashTimer > 0) {
        g.flashTimer = Math.max(0, g.flashTimer - 0.016);
      }

      // Draw Arena Background
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle Grid
      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * CELL, 0);
        ctx.lineTo(c * CELL, LOGICAL_H);
        ctx.stroke();
      }
      for (let r = 0; r <= ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * CELL);
        ctx.lineTo(LOGICAL_W, r * CELL);
        ctx.stroke();
      }

      if (g.flashTimer > 0) {
        ctx.fillStyle = "rgba(255, 30, 56, 0.2)";
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Food & Bonus Pill
      drawHippodogFood(g.food.x, g.food.y, now / 1000);
      if (g.bonus) {
        drawBonusPill(g.bonus, now);
      }

      // Snake Body (tail to neck)
      for (let i = g.snake.length - 1; i >= 1; i--) {
        const seg = g.snake[i];
        const ratio = 1 - i / (g.snake.length + 2);
        const pad = 4 + (1 - ratio) * 3;
        const size = CELL - pad * 2;
        const sx = seg.x * CELL + pad;
        const sy = seg.y * CELL + pad;

        ctx.fillStyle =
          i % 2 === 0
            ? isDark
              ? `rgba(255, 30, 56, ${0.25 + ratio * 0.35})`
              : `rgba(229, 9, 43, ${0.18 + ratio * 0.3})`
            : glassFill;
        ctx.strokeStyle = segmentBorder;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sx, sy, size, size, 8);
        ctx.fill();
        ctx.stroke();
      }

      // Snake Head
      drawMultiverHead(g.snake[0], g.dir);

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [theme]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? "RIGHT" : "LEFT");
    } else {
      queueDirection(dy > 0 ? "DOWN" : "UP");
    }
    touchStartRef.current = null;
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || score <= 0) return;

    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      setSubmitFeedback({
        type: "error",
        text: "Type a nickname (at least 2 characters) first.",
      });
      return;
    }

    setSubmitting(true);
    setSubmitFeedback(null);
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: trimmed,
          score,
          length: snakeLength,
        }),
      });
      const data = (await res.json()) as {
        entries?: LeaderboardEntry[];
        rank?: number | null;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setSubmitFeedback({
          type: "error",
          text: data.error || "Could not submit your score.",
        });
        return;
      }
      if (Array.isArray(data.entries)) {
        setLeaderboard(data.entries);
      }
      setSubmittedRunScore(score);
      setSubmitFeedback({
        type: "success",
        text: data.rank
          ? `${data.message} Currently #${data.rank} overall.`
          : data.message || "Score saved.",
      });
    } catch {
      setSubmitFeedback({
        type: "error",
        text: "Network hiccup while saving your score.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Snake Arena */}
      <div className="lg:col-span-8">
        <LiquidGlassCard className="p-4 sm:p-6" interactive={false}>
          {/* HUD */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2">
                <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.18em] text-muted-text">
                  Score
                </p>
                <p
                  data-testid="snake-score"
                  className="font-outfit text-xl font-bold text-primary-text"
                >
                  {score}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2">
                <p className="font-outfit text-[10px] font-bold uppercase tracking-[0.18em] text-muted-text">
                  Length
                </p>
                <p className="font-outfit text-xl font-bold text-primary">
                  {snakeLength}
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

            <div className="flex items-center gap-2">
              {(status === "playing" || status === "paused") && (
                <button
                  type="button"
                  onClick={togglePause}
                  data-cursor={status === "paused" ? "Resume" : "Pause"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] px-3.5 py-1.5 font-outfit text-xs font-bold text-primary-text hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
                >
                  {status === "paused" ? (
                    <>
                      <FiPlay size={13} aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <FiPause size={13} aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              )}
              <Link
                href="/works"
                data-cursor="Works"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] px-3.5 py-1.5 font-outfit text-xs font-bold text-secondary-text hover:border-primary/50 hover:text-primary transition-colors"
              >
                <FiArrowLeft size={13} aria-hidden="true" />
                <span>Works</span>
              </Link>
            </div>
          </div>

          {/* Nickname Bar (Pre-run or anytime) */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2.5">
            <label
              htmlFor="snake-nickname"
              className="font-outfit text-xs font-bold uppercase tracking-[0.16em] text-secondary-text"
            >
              Player Nickname
            </label>
            <input
              id="snake-nickname"
              type="text"
              maxLength={16}
              value={nickname}
              onChange={(e) => persistNickname(e.target.value)}
              placeholder="e.g. ZeeJay"
              className="w-full sm:w-56 rounded-xl border border-[var(--glass-border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-outfit text-sm text-primary-text placeholder:text-muted-text focus:border-primary focus:outline-none"
            />
          </div>

          {/* Canvas Container */}
          <div className="relative aspect-[704/512] w-full overflow-hidden rounded-2xl border border-[var(--glass-border)]">
            <canvas
              ref={canvasRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="block h-full w-full touch-none"
            />

            {status !== "playing" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-black/70 p-3 sm:p-5 text-center backdrop-blur-md">
                {status === "idle" && (
                  <>
                    <div className="relative mb-2 sm:mb-3 h-11 sm:h-16 w-32 sm:w-40 shrink-0 overflow-hidden rounded-xl bg-[#f5f5f7] p-1.5 sm:p-2">
                      <Image
                        src="/assets/error_hippo_dogs.svg"
                        alt="Multiver and his fellow hippodogs"
                        fill
                        loading="eager"
                        className="object-contain p-1"
                      />
                    </div>
                    <h2 className="font-outfit text-xl sm:text-3xl font-bold text-white">
                      Multiver Snake
                    </h2>
                    <p className="mt-1 sm:mt-2 max-w-md text-xs sm:text-sm text-white/80">
                      Steer Multiver with Arrow keys or WASD, eat hippodog
                      snacks (+10) and timed Clean UI pills (+30), and try not
                      to crash into the walls or yourself.
                    </p>
                    <button
                      type="button"
                      onClick={startGame}
                      data-cursor="Play"
                      className="mt-3 sm:mt-5 inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 sm:px-6 py-2.5 sm:py-3 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105 cursor-pointer"
                    >
                      <FiPlay size={15} aria-hidden="true" />
                      <span>Start Snake</span>
                    </button>
                  </>
                )}

                {status === "paused" && (
                  <>
                    <h2 className="font-outfit text-2xl sm:text-3xl font-bold text-white">
                      Paused
                    </h2>
                    <p className="mt-2 text-sm text-white/80">
                      Take a breather. Hit Space or Resume when ready.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={togglePause}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                      >
                        <FiPlay size={14} aria-hidden="true" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={startGame}
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                      >
                        <FiRotateCcw size={14} aria-hidden="true" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </>
                )}

                {status === "gameover" && (
                  <div className="w-full max-w-sm space-y-3">
                    <p className="font-outfit text-xs font-bold uppercase tracking-[0.2em] text-primary">
                      Run Ended
                    </p>
                    <h2 className="font-outfit text-3xl font-bold text-white">
                      Score {score}
                    </h2>
                    <p className="text-sm text-white/80">{quip}</p>

                    {score > 0 && (
                      <form
                        onSubmit={handleScoreSubmit}
                        className="mt-3 space-y-2.5 rounded-2xl border border-white/15 bg-black/45 p-3.5 text-left"
                      >
                        <label
                          htmlFor="gameover-nickname"
                          className="block font-outfit text-[11px] font-bold uppercase tracking-wider text-white/75"
                        >
                          Save to Global Leaderboard
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="gameover-nickname"
                            type="text"
                            maxLength={16}
                            value={nickname}
                            onChange={(e) => persistNickname(e.target.value)}
                            placeholder="Your nickname"
                            className="min-w-0 flex-1 rounded-xl border border-white/20 bg-black/60 px-3 py-2 font-outfit text-sm text-white placeholder:text-white/40 focus:border-primary focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={
                              submitting || submittedRunScore === score
                            }
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50 cursor-pointer"
                          >
                            {submittedRunScore === score ? (
                              <>
                                <FiCheck size={14} aria-hidden="true" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <FiSend size={13} aria-hidden="true" />
                                <span>{submitting ? "Saving" : "Submit"}</span>
                              </>
                            )}
                          </button>
                        </div>
                        {submitFeedback && (
                          <p
                            className={`text-xs font-outfit ${
                              submitFeedback.type === "error"
                                ? "text-[#ff6b7d]"
                                : "text-emerald-300"
                            }`}
                          >
                            {submitFeedback.text}
                          </p>
                        )}
                      </form>
                    )}

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={startGame}
                        data-cursor="Retry"
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105 cursor-pointer"
                      >
                        <FiRotateCcw size={14} aria-hidden="true" />
                        <span>Play Again</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile D-Pad */}
          <div className="mt-4 flex flex-col items-center gap-2 sm:hidden">
            <button
              type="button"
              aria-label="Move up"
              onClick={() => queueDirection("UP")}
              className="inline-flex h-12 w-16 items-center justify-center rounded-xl liquid-glass text-primary-text active:bg-primary active:text-white"
            >
              <FiArrowUp size={20} aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move left"
                onClick={() => queueDirection("LEFT")}
                className="inline-flex h-12 w-16 items-center justify-center rounded-xl liquid-glass text-primary-text active:bg-primary active:text-white"
              >
                <FiArrowLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => queueDirection("DOWN")}
                className="inline-flex h-12 w-16 items-center justify-center rounded-xl liquid-glass text-primary-text active:bg-primary active:text-white"
              >
                <FiArrowDown size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move right"
                onClick={() => queueDirection("RIGHT")}
                className="inline-flex h-12 w-16 items-center justify-center rounded-xl liquid-glass text-primary-text active:bg-primary active:text-white"
              >
                <FiArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-3 hidden sm:block text-center font-outfit text-xs text-muted-text">
            Use Arrow keys or WASD to steer, Space to pause, and Enter to start.
          </p>
        </LiquidGlassCard>
      </div>

      {/* Right: Top 10 Global Leaderboard */}
      <div className="lg:col-span-4">
        <LiquidGlassCard className="p-5 sm:p-6" interactive={false}>
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--glass-border)]">
            <div className="flex items-center gap-2">
              <FiAward className="text-primary" size={18} aria-hidden="true" />
              <h2 className="font-outfit text-lg font-bold text-primary-text">
                Top 10 Leaderboard
              </h2>
            </div>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-outfit text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/30">
              Global
            </span>
          </div>

          {boardLoading ? (
            <div className="py-8 text-center font-outfit text-sm text-muted-text">
              Loading scores...
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="font-outfit text-sm font-semibold text-primary-text">
                No scores on the board yet.
              </p>
              <p className="text-xs text-muted-text">
                Finish a run and enter your nickname to claim #1.
              </p>
            </div>
          ) : (
            <ol className="mt-4 space-y-2">
              {leaderboard.map((entry, idx) => {
                const isSelf =
                  nickname.trim().length > 0 &&
                  entry.nickname.toLowerCase() ===
                    nickname.trim().toLowerCase();
                return (
                  <li
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      isSelf
                        ? "border-primary/60 bg-primary/10"
                        : "border-[var(--glass-border)] bg-[var(--glass-bg)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-outfit text-xs font-bold ${
                          idx === 0
                            ? "bg-primary text-white"
                            : idx < 3
                              ? "bg-primary/20 text-primary"
                              : "bg-[var(--glass-bg)] text-muted-text"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-outfit text-sm font-bold text-primary-text">
                          {entry.nickname}
                        </p>
                        <p className="font-outfit text-[11px] text-muted-text">
                          Length {entry.length}
                        </p>
                      </div>
                    </div>
                    <span className="font-outfit text-base font-bold text-primary shrink-0">
                      {entry.score}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <p className="mt-4 pt-3 border-t border-[var(--glass-border)] font-outfit text-[11px] text-muted-text leading-relaxed">
            Each nickname keeps its personal best score on the board.
          </p>
        </LiquidGlassCard>
      </div>
    </div>
  );
}
