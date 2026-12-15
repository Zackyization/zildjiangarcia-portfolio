import type { LeaderboardEntry } from "@/lib/leaderboard";

export type ArcadeScreen =
  | "standby"
  | "boot"
  | "title"
  | "playing"
  | "paused"
  | "gameover"
  | "name_entry"
  | "leaderboard";

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export type InputAction =
  | Direction
  | "A"
  | "B"
  | "START"
  | "CHAR"
  | "BACKSPACE";

export interface PadVisualState {
  dir: Direction | null;
  aPressed: boolean;
  bPressed: boolean;
  startPressed: boolean;
}

export interface GridPoint {
  x: number;
  y: number;
}

export interface BonusStar {
  x: number;
  y: number;
  expiresAt: number;
  durationMs: number;
}

export interface ArcadeSnapshot {
  screen: ArcadeScreen;
  score: number;
  length: number;
  bestScore: number;
  nickname: string;
  draftNickname: string;
  boardStatus: string;
  boardLoading: boolean;
  boardSubmitting: boolean;
  entriesCount: number;
}

export interface ArcadeEngineOptions {
  canvas?: HTMLCanvasElement | null;
  reducedMotion?: boolean;
  audio?: ArcadeAudio;
  fetchFn?: typeof fetch;
  onStateChange?: (snapshot: ArcadeSnapshot) => void;
}

export const LOGICAL_W = 320;
export const LOGICAL_H = 240;
export const CANVAS_SCALE = 2;
export const CANVAS_W = LOGICAL_W * CANVAS_SCALE;
export const CANVAS_H = LOGICAL_H * CANVAS_SCALE;

const GRID_COLS = 22;
const GRID_ROWS = 16;
const CELL_PX = 12;
const ARENA_X = 28; // (320 - 22 * 12) / 2
const ARENA_Y = 36;
const ARENA_W = GRID_COLS * CELL_PX; // 264
const ARENA_H = GRID_ROWS * CELL_PX; // 192

const BOOT_DURATION_MS = 350;
const BONUS_DURATION_MS = 7500;
const BEST_STORAGE_KEY = "zj-snake-best";
const NICK_STORAGE_KEY = "zj-snake-nickname";
const MAX_NICK_LEN = 12;
const MIN_NICK_LEN = 2;

const PALETTE = {
  bg: "#08090c",
  panel: "#12141a",
  panelHi: "#1b1f29",
  white: "#ffffff",
  crimson: "#ff1e38",
  crimsonDark: "#7a0c1b",
  slate: "#8a8f98",
  slateDark: "#2b303a",
  gold: "#facc15",
} as const;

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

const NAME_GRID_ROWS: readonly (readonly string[])[] = [
  ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  ["K", "L", "M", "N", "O", "P", "Q", "R", "S", "T"],
  ["U", "V", "W", "X", "Y", "Z", "0", "1", "2", "3"],
  ["4", "5", "6", "7", "8", "9", "_", "-", ".", "DEL"],
];

const NAME_ACTION_ROW = ["SPACE", "CLR", "DONE", "BACK"] as const;

// 5x7 deterministic bitmap glyphs (5 bits per row, 7 rows)
const FONT_5X7: Record<string, readonly number[]> = {
  " ": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x12, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x06, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ".": [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  ",": [0x00, 0x00, 0x00, 0x00, 0x06, 0x04, 0x08],
  _: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
  "-": [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  ":": [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  "+": [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  "#": [0x0a, 0x1f, 0x0a, 0x0a, 0x1f, 0x0a, 0x00],
  "?": [0x0e, 0x11, 0x01, 0x06, 0x04, 0x00, 0x04],
  "=": [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "[": [0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e],
  "]": [0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e],
  ">": [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  "<": [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  "*": [0x04, 0x15, 0x0e, 0x1f, 0x0e, 0x15, 0x04],
};

type SoundKind = "move" | "select" | "eat" | "bonus" | "crash" | "save" | "boot";

export interface ArcadeAudio {
  play: (sound: SoundKind) => void;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
  dispose: () => void;
}

export function createArcadeAudio(): ArcadeAudio {
  let ctx: AudioContext | null = null;
  let muted = false;

  const ensureContext = (): AudioContext | null => {
    if (muted || typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    if (!ctx) {
      ctx = new AudioCtor();
    }
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const tone = (
    audioCtx: AudioContext,
    freq: number,
    endFreq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
  ) => {
    const start = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== freq) {
      osc.frequency.linearRampToValueAtTime(endFreq, start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  };

  return {
    play(sound) {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      switch (sound) {
        case "move":
          tone(audioCtx, 320, 320, 0, 0.035, "square", 0.045);
          break;
        case "select":
          tone(audioCtx, 520, 660, 0, 0.07, "square", 0.06);
          break;
        case "eat":
          tone(audioCtx, 440, 880, 0, 0.08, "square", 0.065);
          break;
        case "bonus":
          tone(audioCtx, 523, 659, 0, 0.07, "square", 0.07);
          tone(audioCtx, 659, 1046, 0.07, 0.11, "square", 0.07);
          break;
        case "crash":
          tone(audioCtx, 220, 65, 0, 0.22, "triangle", 0.11);
          break;
        case "save":
          tone(audioCtx, 523, 523, 0, 0.06, "square", 0.06);
          tone(audioCtx, 659, 659, 0.065, 0.06, "square", 0.06);
          tone(audioCtx, 784, 1046, 0.13, 0.14, "square", 0.07);
          break;
        case "boot":
          tone(audioCtx, 330, 660, 0, 0.14, "triangle", 0.06);
          break;
      }
    },
    setMuted(next) {
      muted = next;
    },
    isMuted() {
      return muted;
    },
    dispose() {
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}

interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
  onHit: () => void;
}

function createInitialSnake(): GridPoint[] {
  const cy = Math.floor(GRID_ROWS / 2);
  return [
    { x: 7, y: cy },
    { x: 6, y: cy },
    { x: 5, y: cy },
  ];
}

function randomEmptyCell(occupied: GridPoint[]): GridPoint {
  const used = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const candidates: GridPoint[] = [];
  for (let x = 0; x < GRID_COLS; x++) {
    for (let y = 0; y < GRID_ROWS; y++) {
      if (!used.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) return { x: 0, y: 0 };
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function readStorageNumber(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const val = Number(window.localStorage.getItem(key) || 0);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function readStorageString(key: string): string {
  if (typeof window === "undefined") return "";
  try {
    return (window.localStorage.getItem(key) || "")
      .toUpperCase()
      .replace(/[^A-Z0-9 _.-]/g, "")
      .slice(0, MAX_NICK_LEN);
  } catch {
    return "";
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function normalizeNickname(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_NICK_LEN);
}

function isValidNickname(raw: string): boolean {
  const clean = normalizeNickname(raw);
  return (
    clean.length >= MIN_NICK_LEN &&
    clean.length <= MAX_NICK_LEN &&
    /^[a-zA-Z0-9 _.-]+$/.test(clean)
  );
}

function measureTextPx(text: string, scale = 1): number {
  if (text.length === 0) return 0;
  return (text.length * 6 - 1) * scale;
}

function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
  align: "left" | "center" | "right" = "left",
): void {
  const upper = text.toUpperCase();
  const totalW = measureTextPx(upper, scale);
  let startX = Math.round(x);
  if (align === "center") startX = Math.round(x - totalW / 2);
  else if (align === "right") startX = Math.round(x - totalW);
  const startY = Math.round(y);

  ctx.fillStyle = color;
  for (let idx = 0; idx < upper.length; idx++) {
    const glyph = FONT_5X7[upper[idx]] ?? FONT_5X7[" "];
    const gx = startX + idx * 6 * scale;
    for (let row = 0; row < 7; row++) {
      const bits = glyph[row];
      if (!bits) continue;
      for (let col = 0; col < 5; col++) {
        if ((bits & (1 << (4 - col))) !== 0) {
          ctx.fillRect(
            gx + col * scale,
            startY + row * scale,
            scale,
            scale,
          );
        }
      }
    }
  }
}

function padNum(value: number, digits: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(digits, "0");
}

function truncateChars(text: string, maxChars: number): string {
  const upper = text.toUpperCase();
  return upper.length > maxChars ? upper.slice(0, maxChars) : upper;
}

export class CrtArcadeEngine {
  private readonly canvas: HTMLCanvasElement | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly audio: ArcadeAudio;
  private readonly fetchFn: typeof fetch | null;
  private readonly onStateChange?: (snapshot: ArcadeSnapshot) => void;

  private reducedMotion: boolean;
  private screen: ArcadeScreen = "standby";
  private hovered = false;
  private dirty = true;

  private bootStartedAt = 0;
  private titleIndex = 0;
  private pauseIndex = 0;
  private gameOverIndex = 0;
  private boardActionIndex = 0;

  // Name entry cursor: row 0..3 -> col 0..9, row 4 -> col 0..3
  private nameRow = 0;
  private nameCol = 0;
  private nameInputMode: "grid" | "typing" = "grid";
  private nameEntryReturnTo: "title" | "gameover" = "title";
  private nameError = "";

  private leaderboardReturnTo: "title" | "gameover" = "title";
  private entries: LeaderboardEntry[] = [];
  private boardLoading = false;
  private boardSubmitting = false;
  private boardStatus = "";
  private savedRunScore: number | null = null;

  private nickname = readStorageString(NICK_STORAGE_KEY);
  private draftNickname = this.nickname;
  private bestScore = readStorageNumber(BEST_STORAGE_KEY);
  private newHighScore = false;

  private snake: GridPoint[] = createInitialSnake();
  private dir: Direction = "RIGHT";
  private turnQueue: Direction[] = [];
  private food: GridPoint = { x: 15, y: Math.floor(GRID_ROWS / 2) };
  private bonus: BonusStar | null = null;
  private eatenCount = 0;
  private score = 0;
  private lastTickAt = 0;
  private hitFlashUntil = 0;
  private lastNow = 0;

  private activePadDir: Direction | null = null;
  private activeDirUntil = 0;
  private aUntil = 0;
  private bUntil = 0;
  private startUntil = 0;

  private lastBlinkPhase = -1;
  private hitboxes: HitBox[] = [];

  constructor(options: ArcadeEngineOptions = {}) {
    this.canvas = options.canvas ?? null;
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    if (this.canvas) {
      this.canvas.width = CANVAS_W;
      this.canvas.height = CANVAS_H;
    }
    this.reducedMotion = Boolean(options.reducedMotion);
    this.audio = options.audio ?? createArcadeAudio();
    this.fetchFn =
      options.fetchFn ??
      (typeof globalThis.fetch === "function"
        ? globalThis.fetch.bind(globalThis)
        : null);
    this.onStateChange = options.onStateChange;
    this.rebuildHitboxes();
    this.render(0);
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.canvas;
  }

  public getAudio(): ArcadeAudio {
    return this.audio;
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
  }

  public setHovered(value: boolean): void {
    if (this.hovered !== value) {
      this.hovered = value;
      this.dirty = true;
    }
  }

  public getScreen(): ArcadeScreen {
    return this.screen;
  }

  public getSnapshot(): ArcadeSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      length: this.snake.length,
      bestScore: this.bestScore,
      nickname: this.nickname,
      draftNickname: this.draftNickname,
      boardStatus: this.boardStatus,
      boardLoading: this.boardLoading,
      boardSubmitting: this.boardSubmitting,
      entriesCount: this.entries.length,
    };
  }

  public getAccessibleStatus(): string {
    switch (this.screen) {
      case "standby":
        return "CRT monitor ready. Activate to open 8-bit Snake.";
      case "boot":
        return "Booting CRT arcade.";
      case "title":
        return `Snake 94 start screen. High score ${this.bestScore}. Player ${this.nickname || "Guest"}.`;
      case "playing":
        return `Playing Snake. Score ${this.score}. Length ${this.snake.length}.`;
      case "paused":
        return `Paused. Score ${this.score}.`;
      case "gameover":
        return `Game over. Score ${this.score}. Length ${this.snake.length}.`;
      case "name_entry":
        return `Name entry. Current draft ${this.draftNickname || "empty"}.`;
      case "leaderboard":
        return this.boardStatus || `Top 10 leaderboard showing ${this.entries.length} entries.`;
    }
  }

  public getActivePadState(nowMs = this.lastNow): PadVisualState {
    return {
      dir: nowMs <= this.activeDirUntil ? this.activePadDir : null,
      aPressed: nowMs <= this.aUntil,
      bPressed: nowMs <= this.bUntil,
      startPressed: nowMs <= this.startUntil,
    };
  }

  public enterTheater(nowMs = performance.now()): void {
    this.lastNow = nowMs;
    if (this.screen !== "standby") return;
    this.audio.play("boot");
    if (this.reducedMotion) {
      this.transitionTo("title", nowMs);
    } else {
      this.bootStartedAt = nowMs;
      this.transitionTo("boot", nowMs);
    }
  }

  public exitTheater(nowMs = performance.now()): void {
    this.lastNow = nowMs;
    if (this.screen === "playing") {
      this.transitionTo("paused", nowMs);
    }
    this.hovered = false;
    this.transitionTo("standby", nowMs);
  }

  public step(nowMs: number): boolean {
    this.lastNow = nowMs;
    let shouldPaint = this.dirty;

    if (this.screen === "boot") {
      shouldPaint = true;
      if (this.reducedMotion || nowMs - this.bootStartedAt >= BOOT_DURATION_MS) {
        this.transitionTo("title", nowMs);
      }
    } else if (this.screen === "playing") {
      const tickMs = Math.max(72, 135 - Math.floor(this.score / 25) * 3);
      if (nowMs - this.lastTickAt >= tickMs) {
        this.lastTickAt = nowMs;
        this.advanceSnake(nowMs);
        shouldPaint = true;
      } else if (this.bonus) {
        shouldPaint = true;
      }
    } else if (
      this.screen === "title" ||
      this.screen === "paused" ||
      this.screen === "gameover" ||
      this.screen === "name_entry" ||
      this.screen === "leaderboard"
    ) {
      if (this.screen === "gameover" && nowMs <= this.hitFlashUntil + 32) {
        shouldPaint = true;
      }
      const blinkPhase = Math.floor(nowMs / 350);
      if (blinkPhase !== this.lastBlinkPhase) {
        this.lastBlinkPhase = blinkPhase;
        shouldPaint = true;
      }
    }

    if (shouldPaint) {
      this.render(nowMs);
      this.dirty = false;
      return true;
    }
    return false;
  }

  public handleUvClick(u: number, v: number, nowMs = performance.now()): boolean {
    this.lastNow = nowMs;
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    if (this.screen === "standby") {
      this.enterTheater(nowMs);
      return true;
    }
    const lx = u * LOGICAL_W;
    const ly = (1 - v) * LOGICAL_H;

    for (const box of this.hitboxes) {
      if (
        lx >= box.x &&
        lx <= box.x + box.w &&
        ly >= box.y &&
        ly <= box.y + box.h
      ) {
        this.aUntil = nowMs + 120;
        box.onHit();
        this.render(nowMs);
        return true;
      }
    }
    return false;
  }

  public handleInput(
    action: InputAction,
    char?: string,
    nowMs = performance.now(),
  ): void {
    this.lastNow = nowMs;

    if (
      action === "UP" ||
      action === "DOWN" ||
      action === "LEFT" ||
      action === "RIGHT"
    ) {
      this.activePadDir = action;
      this.activeDirUntil = nowMs + 130;
    } else if (action === "A") {
      this.aUntil = nowMs + 130;
    } else if (action === "B") {
      this.bUntil = nowMs + 130;
    } else if (action === "START") {
      this.startUntil = nowMs + 130;
    }

    switch (this.screen) {
      case "standby":
        if (action === "A" || action === "START") {
          this.enterTheater(nowMs);
        }
        break;
      case "boot":
        if (action === "A" || action === "START") {
          this.transitionTo("title", nowMs);
        }
        break;
      case "title":
        this.handleTitleInput(action, nowMs);
        break;
      case "playing":
        this.handlePlayingInput(action, nowMs);
        break;
      case "paused":
        this.handlePausedInput(action, nowMs);
        break;
      case "gameover":
        this.handleGameOverInput(action, nowMs);
        break;
      case "name_entry":
        this.handleNameEntryInput(action, char, nowMs);
        break;
      case "leaderboard":
        this.handleLeaderboardInput(action, nowMs);
        break;
    }

    this.render(nowMs);
  }

  public dispose(): void {
    this.audio.dispose();
  }

  private transitionTo(next: ArcadeScreen, nowMs: number): void {
    this.screen = next;
    this.dirty = true;
    if (next === "gameover") {
      this.gameOverIndex = 0;
    } else if (next === "paused") {
      this.pauseIndex = 0;
    } else if (next === "leaderboard") {
      this.boardActionIndex = 0;
    }
    this.rebuildHitboxes();
    this.render(nowMs);
    this.emitChange();
  }

  private emitChange(): void {
    this.onStateChange?.(this.getSnapshot());
  }

  private startNewRun(nowMs: number): void {
    this.snake = createInitialSnake();
    this.dir = "RIGHT";
    this.turnQueue = [];
    this.food = randomEmptyCell(this.snake);
    this.bonus = null;
    this.eatenCount = 0;
    this.score = 0;
    this.newHighScore = false;
    this.savedRunScore = null;
    this.boardStatus = "";
    this.lastTickAt = nowMs;
    this.audio.play("select");
    this.transitionTo("playing", nowMs);
  }

  private openNameEntry(returnTo: "title" | "gameover", nowMs: number): void {
    this.nameEntryReturnTo = returnTo;
    this.draftNickname = this.nickname;
    this.nameError = "";
    this.nameRow = 0;
    this.nameCol = 0;
    this.nameInputMode = "grid";
    this.audio.play("select");
    this.transitionTo("name_entry", nowMs);
  }

  private openLeaderboard(
    returnTo: "title" | "gameover",
    nowMs: number,
    preserveStatus = false,
  ): void {
    this.leaderboardReturnTo = returnTo;
    if (!preserveStatus) {
      this.boardStatus = "";
    }
    this.transitionTo("leaderboard", nowMs);
    void this.loadLeaderboard(nowMs);
  }

  private async loadLeaderboard(nowMs: number): Promise<void> {
    if (!this.fetchFn || this.boardLoading) return;
    this.boardLoading = true;
    this.dirty = true;
    this.emitChange();
    try {
      const res = await this.fetchFn("/api/leaderboard", { cache: "no-store" });
      if (!res.ok) {
        this.boardStatus = "COULD NOT LOAD BOARD";
        return;
      }
      const data = (await res.json()) as { entries?: LeaderboardEntry[] };
      if (Array.isArray(data.entries)) {
        this.entries = data.entries.slice(0, 10);
      }
    } catch {
      this.boardStatus = "OFFLINE - LOCAL PLAY";
    } finally {
      this.boardLoading = false;
      this.dirty = true;
      this.render(nowMs);
      this.emitChange();
    }
  }

  private async submitCurrentScore(nowMs: number): Promise<void> {
    if (!this.fetchFn || this.boardSubmitting || this.score <= 0) return;
    const clean = normalizeNickname(this.nickname);
    if (!isValidNickname(clean)) {
      this.openNameEntry("gameover", nowMs);
      return;
    }
    this.boardSubmitting = true;
    this.boardStatus = "SAVING...";
    this.transitionTo("leaderboard", nowMs);
    try {
      const res = await this.fetchFn("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: clean,
          score: this.score,
          length: this.snake.length,
        }),
      });
      const data = (await res.json()) as {
        entries?: LeaderboardEntry[];
        rank?: number | null;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        this.boardStatus = truncateChars(
          data.error || "SAVE FAILED",
          34,
        );
        this.audio.play("crash");
        return;
      }
      if (Array.isArray(data.entries)) {
        this.entries = data.entries.slice(0, 10);
      }
      this.savedRunScore = this.score;
      this.boardStatus = data.rank
        ? `#${data.rank} OVERALL - SAVED`
        : "SCORE SAVED TO BOARD";
      this.audio.play("save");
    } catch {
      this.boardStatus = "NETWORK ERROR - RETRY";
      this.audio.play("crash");
    } finally {
      this.boardSubmitting = false;
      this.dirty = true;
      this.render(this.lastNow);
      this.emitChange();
    }
  }

  private queueTurn(nextDir: Direction): void {
    const lastPlanned =
      this.turnQueue.length > 0
        ? this.turnQueue[this.turnQueue.length - 1]
        : this.dir;
    if (nextDir === lastPlanned || OPPOSITE[nextDir] === lastPlanned) return;
    if (this.turnQueue.length < 2) {
      this.turnQueue.push(nextDir);
    }
  }

  private advanceSnake(nowMs: number): void {
    if (this.bonus && nowMs >= this.bonus.expiresAt) {
      this.bonus = null;
    }

    if (this.turnQueue.length > 0) {
      this.dir = this.turnQueue.shift()!;
    }

    const delta = DIR_DELTA[this.dir];
    const nextHead: GridPoint = {
      x: this.snake[0].x + delta.x,
      y: this.snake[0].y + delta.y,
    };

    const hitWall =
      nextHead.x < 0 ||
      nextHead.x >= GRID_COLS ||
      nextHead.y < 0 ||
      nextHead.y >= GRID_ROWS;

    const ateFood = nextHead.x === this.food.x && nextHead.y === this.food.y;
    const ateBonus = Boolean(
      this.bonus && nextHead.x === this.bonus.x && nextHead.y === this.bonus.y,
    );
    const willGrow = ateFood || ateBonus;

    const bodyToCheck = willGrow ? this.snake : this.snake.slice(0, -1);
    const hitSelf = bodyToCheck.some(
      (seg) => seg.x === nextHead.x && seg.y === nextHead.y,
    );

    if (hitWall || hitSelf) {
      this.hitFlashUntil = nowMs + 300;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.newHighScore = true;
        writeStorage(BEST_STORAGE_KEY, String(this.bestScore));
      }
      this.audio.play("crash");
      this.transitionTo("gameover", nowMs);
      return;
    }

    this.snake.unshift(nextHead);
    if (!willGrow) {
      this.snake.pop();
      return;
    }

    if (ateFood) {
      this.score += 10;
      this.eatenCount += 1;
      const occupied = this.bonus ? [...this.snake, this.bonus] : this.snake;
      this.food = randomEmptyCell(occupied);
      if (this.eatenCount % 5 === 0 && !this.bonus) {
        const spot = randomEmptyCell([...this.snake, this.food]);
        this.bonus = {
          x: spot.x,
          y: spot.y,
          durationMs: BONUS_DURATION_MS,
          expiresAt: nowMs + BONUS_DURATION_MS,
        };
      }
      this.audio.play("eat");
    }

    if (ateBonus) {
      this.score += 30;
      this.bonus = null;
      this.audio.play("bonus");
    }

    this.emitChange();
  }

  private handleTitleInput(action: InputAction, nowMs: number): void {
    const count = 3;
    if (action === "UP") {
      this.titleIndex = (this.titleIndex + count - 1) % count;
      this.audio.play("move");
    } else if (action === "DOWN") {
      this.titleIndex = (this.titleIndex + 1) % count;
      this.audio.play("move");
    } else if (action === "A" || action === "START") {
      this.activateTitleOption(this.titleIndex, nowMs);
    }
  }

  private activateTitleOption(index: number, nowMs: number): void {
    if (index === 0) {
      this.startNewRun(nowMs);
    } else if (index === 1) {
      this.openNameEntry("title", nowMs);
    } else {
      this.audio.play("select");
      this.openLeaderboard("title", nowMs);
    }
  }

  private handlePlayingInput(action: InputAction, nowMs: number): void {
    if (
      action === "UP" ||
      action === "DOWN" ||
      action === "LEFT" ||
      action === "RIGHT"
    ) {
      this.queueTurn(action);
    } else if (action === "START") {
      this.audio.play("select");
      this.transitionTo("paused", nowMs);
    }
  }

  private handlePausedInput(action: InputAction, nowMs: number): void {
    const count = 3;
    if (action === "UP") {
      this.pauseIndex = (this.pauseIndex + count - 1) % count;
      this.audio.play("move");
    } else if (action === "DOWN") {
      this.pauseIndex = (this.pauseIndex + 1) % count;
      this.audio.play("move");
    } else if (action === "START" || action === "B") {
      this.lastTickAt = nowMs;
      this.audio.play("select");
      this.transitionTo("playing", nowMs);
    } else if (action === "A") {
      this.activatePauseOption(this.pauseIndex, nowMs);
    }
  }

  private activatePauseOption(index: number, nowMs: number): void {
    if (index === 0) {
      this.lastTickAt = nowMs;
      this.audio.play("select");
      this.transitionTo("playing", nowMs);
    } else if (index === 1) {
      this.startNewRun(nowMs);
    } else {
      this.audio.play("select");
      this.transitionTo("title", nowMs);
    }
  }

  private getGameOverOptions(): Array<{ id: string; label: string }> {
    const options: Array<{ id: string; label: string }> = [];
    if (this.score > 0) {
      options.push({
        id: "save",
        label:
          this.savedRunScore === this.score ? "VIEW BOARD" : "SAVE SCORE",
      });
      options.push({ id: "edit", label: "EDIT NAME" });
    }
    options.push({ id: "again", label: "PLAY AGAIN" });
    options.push({ id: "board", label: "TOP 10 BOARD" });
    options.push({ id: "title", label: "TITLE SCREEN" });
    return options;
  }

  private handleGameOverInput(action: InputAction, nowMs: number): void {
    const options = this.getGameOverOptions();
    if (action === "UP") {
      this.gameOverIndex =
        (this.gameOverIndex + options.length - 1) % options.length;
      this.audio.play("move");
    } else if (action === "DOWN") {
      this.gameOverIndex = (this.gameOverIndex + 1) % options.length;
      this.audio.play("move");
    } else if (action === "B") {
      this.audio.play("select");
      this.transitionTo("title", nowMs);
    } else if (action === "A" || action === "START") {
      this.activateGameOverOption(options[this.gameOverIndex]?.id, nowMs);
    }
  }

  private activateGameOverOption(
    id: string | undefined,
    nowMs: number,
  ): void {
    switch (id) {
      case "save":
        if (this.savedRunScore === this.score) {
          this.audio.play("select");
          this.openLeaderboard("gameover", nowMs, true);
        } else if (isValidNickname(this.nickname)) {
          void this.submitCurrentScore(nowMs);
        } else {
          this.openNameEntry("gameover", nowMs);
        }
        break;
      case "edit":
        this.openNameEntry("gameover", nowMs);
        break;
      case "again":
        this.startNewRun(nowMs);
        break;
      case "board":
        this.audio.play("select");
        this.openLeaderboard("gameover", nowMs);
        break;
      case "title":
        this.audio.play("select");
        this.transitionTo("title", nowMs);
        break;
    }
  }

  private appendNameChar(ch: string): void {
    const upper = ch.toUpperCase();
    if (!/^[A-Z0-9 _.-]$/.test(upper)) return;
    if (this.draftNickname.length >= MAX_NICK_LEN) {
      this.nameError = "MAX 12 CHARS";
      this.audio.play("crash");
      return;
    }
    this.draftNickname += upper;
    this.nameError = "";
    this.audio.play("move");
    this.emitChange();
  }

  private deleteNameChar(): void {
    if (this.draftNickname.length === 0) return;
    this.draftNickname = this.draftNickname.slice(0, -1);
    this.nameError = "";
    this.audio.play("move");
    this.emitChange();
  }

  private confirmNameEntry(nowMs: number): void {
    const clean = normalizeNickname(this.draftNickname);
    if (!isValidNickname(clean)) {
      this.nameError = "NEED 2-12 CHARS";
      this.audio.play("crash");
      return;
    }
    this.nickname = clean;
    this.draftNickname = clean;
    this.nameError = "";
    writeStorage(NICK_STORAGE_KEY, clean);

    if (this.nameEntryReturnTo === "gameover" && this.score > 0) {
      void this.submitCurrentScore(nowMs);
    } else {
      this.titleIndex = 0;
      this.audio.play("save");
      this.transitionTo("title", nowMs);
    }
  }

  private cancelNameEntry(nowMs: number): void {
    this.nameError = "";
    this.audio.play("select");
    this.transitionTo(this.nameEntryReturnTo, nowMs);
  }

  private handleNameEntryInput(
    action: InputAction,
    char: string | undefined,
    nowMs: number,
  ): void {
    if (action === "CHAR" && char) {
      this.nameInputMode = "typing";
      this.appendNameChar(char);
      return;
    }
    if (action === "BACKSPACE") {
      this.nameInputMode = "typing";
      this.deleteNameChar();
      return;
    }
    if (action === "B") {
      if (this.draftNickname.length > 0) {
        this.deleteNameChar();
      } else {
        this.cancelNameEntry(nowMs);
      }
      return;
    }

    if (action === "UP") {
      this.nameInputMode = "grid";
      if (this.nameRow === 4) {
        this.nameRow = 3;
        this.nameCol = Math.min(9, Math.round(this.nameCol * 2.5 + 1));
      } else {
        this.nameRow = (this.nameRow + 4) % 5;
        if (this.nameRow === 4) {
          this.nameCol = Math.min(3, Math.floor(this.nameCol / 2.5));
        }
      }
      this.audio.play("move");
      return;
    }

    if (action === "DOWN") {
      this.nameInputMode = "grid";
      if (this.nameRow === 3) {
        this.nameRow = 4;
        this.nameCol = Math.min(3, Math.floor(this.nameCol / 2.5));
      } else if (this.nameRow === 4) {
        this.nameRow = 0;
        this.nameCol = Math.min(9, Math.round(this.nameCol * 2.5 + 1));
      } else {
        this.nameRow += 1;
      }
      this.audio.play("move");
      return;
    }

    if (action === "LEFT") {
      this.nameInputMode = "grid";
      const cols = this.nameRow === 4 ? 4 : 10;
      this.nameCol = (this.nameCol + cols - 1) % cols;
      this.audio.play("move");
      return;
    }

    if (action === "RIGHT") {
      this.nameInputMode = "grid";
      const cols = this.nameRow === 4 ? 4 : 10;
      this.nameCol = (this.nameCol + 1) % cols;
      this.audio.play("move");
      return;
    }

    if (action === "START") {
      this.confirmNameEntry(nowMs);
      return;
    }

    if (action === "A") {
      if (this.nameInputMode === "typing") {
        this.confirmNameEntry(nowMs);
        return;
      }
      this.activateNameTile(this.nameRow, this.nameCol, nowMs);
    }
  }

  private activateNameTile(row: number, col: number, nowMs: number): void {
    if (row < 4) {
      const token = NAME_GRID_ROWS[row]?.[col];
      if (!token) return;
      if (token === "DEL") {
        this.deleteNameChar();
      } else {
        this.appendNameChar(token);
      }
      return;
    }
    const action = NAME_ACTION_ROW[col];
    if (action === "SPACE") {
      this.appendNameChar(" ");
    } else if (action === "CLR") {
      this.draftNickname = "";
      this.nameError = "";
      this.audio.play("move");
      this.emitChange();
    } else if (action === "DONE") {
      this.confirmNameEntry(nowMs);
    } else if (action === "BACK") {
      this.cancelNameEntry(nowMs);
    }
  }

  private handleLeaderboardInput(action: InputAction, nowMs: number): void {
    if (action === "LEFT" || action === "RIGHT" || action === "UP" || action === "DOWN") {
      this.boardActionIndex = this.boardActionIndex === 0 ? 1 : 0;
      this.audio.play("move");
    } else if (action === "B") {
      this.audio.play("select");
      this.transitionTo(this.leaderboardReturnTo, nowMs);
    } else if (action === "A" || action === "START") {
      if (this.boardActionIndex === 0) {
        this.startNewRun(nowMs);
      } else {
        this.audio.play("select");
        this.transitionTo("title", nowMs);
      }
    }
  }

  private rebuildHitboxes(): void {
    this.hitboxes = [];
    if (this.screen === "title") {
      const labels = [0, 1, 2];
      for (const idx of labels) {
        this.hitboxes.push({
          x: 72,
          y: 128 + idx * 24,
          w: 176,
          h: 20,
          onHit: () => {
            this.titleIndex = idx;
            this.activateTitleOption(idx, this.lastNow);
          },
        });
      }
    } else if (this.screen === "paused") {
      for (let idx = 0; idx < 3; idx++) {
        this.hitboxes.push({
          x: 84,
          y: 102 + idx * 24,
          w: 152,
          h: 20,
          onHit: () => {
            this.pauseIndex = idx;
            this.activatePauseOption(idx, this.lastNow);
          },
        });
      }
    } else if (this.screen === "gameover") {
      const options = this.getGameOverOptions();
      const startY = options.length > 3 ? 116 : 132;
      options.forEach((opt, idx) => {
        this.hitboxes.push({
          x: 74,
          y: startY + idx * 20,
          w: 172,
          h: 18,
          onHit: () => {
            this.gameOverIndex = idx;
            this.activateGameOverOption(opt.id, this.lastNow);
          },
        });
      });
    } else if (this.screen === "name_entry") {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 10; c++) {
          this.hitboxes.push({
            x: 32 + c * 26,
            y: 70 + r * 22,
            w: 22,
            h: 20,
            onHit: () => {
              this.nameInputMode = "grid";
              this.nameRow = r;
              this.nameCol = c;
              this.activateNameTile(r, c, this.lastNow);
            },
          });
        }
      }
      for (let c = 0; c < 4; c++) {
        this.hitboxes.push({
          x: 32 + c * 65,
          y: 170,
          w: 61,
          h: 22,
          onHit: () => {
            this.nameInputMode = "grid";
            this.nameRow = 4;
            this.nameCol = c;
            this.activateNameTile(4, c, this.lastNow);
          },
        });
      }
    } else if (this.screen === "leaderboard") {
      this.hitboxes.push({
        x: 40,
        y: 208,
        w: 112,
        h: 20,
        onHit: () => {
          this.boardActionIndex = 0;
          this.startNewRun(this.lastNow);
        },
      });
      this.hitboxes.push({
        x: 168,
        y: 208,
        w: 112,
        h: 20,
        onHit: () => {
          this.boardActionIndex = 1;
          this.audio.play("select");
          this.transitionTo("title", this.lastNow);
        },
      });
    }
  }

  private render(nowMs: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.scale(CANVAS_SCALE, CANVAS_SCALE);

    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    switch (this.screen) {
      case "standby":
        this.drawStandby(ctx);
        break;
      case "boot":
        this.drawBoot(ctx, nowMs);
        break;
      case "title":
        this.drawTitle(ctx, nowMs);
        break;
      case "playing":
        this.drawPlaying(ctx, nowMs);
        break;
      case "paused":
        this.drawPlaying(ctx, nowMs);
        this.drawPausedOverlay(ctx, nowMs);
        break;
      case "gameover":
        this.drawPlaying(ctx, nowMs);
        this.drawGameOverOverlay(ctx, nowMs);
        break;
      case "name_entry":
        this.drawNameEntry(ctx, nowMs);
        break;
      case "leaderboard":
        this.drawLeaderboard(ctx, nowMs);
        break;
    }

    this.drawCrtPostProcess(ctx);
    ctx.restore();
  }

  private drawStandby(ctx: CanvasRenderingContext2D): void {
    // Architectural grid
    ctx.fillStyle = this.hovered
      ? "rgba(255, 255, 255, 0.1)"
      : "rgba(255, 255, 255, 0.05)";
    for (let x = 20; x < LOGICAL_W; x += 20) {
      ctx.fillRect(x, 0, 1, LOGICAL_H);
    }
    for (let y = 20; y < LOGICAL_H; y += 20) {
      ctx.fillRect(0, y, LOGICAL_W, 1);
    }

    // Header signal dot + title
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(22, 22, 8, 8);
    drawPixelText(ctx, "SYS.1994 // READY", 38, 22, PALETTE.white, 1);
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.fillRect(22, 40, 276, 1);

    // Wireframe snake path
    ctx.fillStyle = this.hovered ? PALETTE.crimson : "rgba(255, 30, 56, 0.88)";
    ctx.fillRect(54, 134, 68, 6);
    ctx.fillRect(116, 88, 6, 52);
    ctx.fillRect(116, 88, 68, 6);
    ctx.fillRect(178, 88, 6, 36);
    ctx.fillRect(178, 118, 42, 6);

    // Pixel target food
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(246, 113, 14, 14);
    if (this.hovered) {
      ctx.fillStyle = PALETTE.crimson;
      ctx.fillRect(248, 115, 10, 10);
    }

    // Bottom bar
    drawPixelText(
      ctx,
      this.hovered ? "CLICK SCREEN TO PLAY" : "DESIGN  CODE  PLAY",
      22,
      208,
      this.hovered ? PALETTE.white : PALETTE.slate,
      1,
    );
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(262, 207, 36, 9);
  }

  private drawBoot(ctx: CanvasRenderingContext2D, nowMs: number): void {
    const progress = Math.min(
      1,
      Math.max(0, (nowMs - this.bootStartedAt) / BOOT_DURATION_MS),
    );
    const beamH = Math.max(2, Math.round(LOGICAL_H * progress));
    const beamY = Math.round((LOGICAL_H - beamH) / 2);

    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, beamY, LOGICAL_W, beamH);

    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(0, beamY, LOGICAL_W, 2);
    ctx.fillRect(0, beamY + beamH - 2, LOGICAL_W, 2);

    if (progress > 0.35) {
      drawPixelText(ctx, "CRT ARCADE BIOS 1.0", 160, 116, PALETTE.crimson, 1, "center");
    }
  }

  private drawTitle(ctx: CanvasRenderingContext2D, nowMs: number): void {
    // Subtle corner brackets
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(16, 14, 288, 1);
    ctx.fillRect(16, 224, 288, 1);

    // Pixel title banner
    drawPixelText(ctx, "SNAKE", 160, 34, PALETTE.white, 3, "center");
    drawPixelText(ctx, "// CHOMP CHOMP!", 160, 62, PALETTE.crimson, 2, "center");

    // Mini decorative pixel snake above menu
    const py = 86;
    ctx.fillStyle = PALETTE.slateDark;
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(102 + i * 12, py, 10, 8);
    }
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(174, py, 12, 8);
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(182, py + 2, 2, 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(206, py + 1, 6, 6);

    // Active player + high score row
    const playerLabel = `PLAYER: ${this.nickname || "GUEST"}`;
    drawPixelText(ctx, playerLabel, 28, 106, PALETTE.slate, 1, "left");
    drawPixelText(
      ctx,
      `HI ${padNum(this.bestScore, 4)}`,
      292,
      106,
      PALETTE.gold,
      1,
      "right",
    );

    // Menu options
    const items = ["START", "ENTER NAME", "TOP 10 BOARD"];
    const blink = Math.floor(nowMs / 350) % 2 === 0;

    items.forEach((label, idx) => {
      const selected = this.titleIndex === idx;
      const y = 130 + idx * 24;
      if (selected) {
        ctx.fillStyle = PALETTE.panelHi;
        ctx.fillRect(72, y - 4, 176, 18);
        ctx.fillStyle = PALETTE.crimson;
        ctx.fillRect(72, y - 4, 3, 18);
        if (blink) {
          drawPixelText(ctx, ">", 84, y + 1, PALETTE.crimson, 1);
        }
      }
      drawPixelText(
        ctx,
        label,
        100,
        y + 1,
        selected ? PALETTE.white : PALETTE.slate,
        1,
      );
    });

    drawPixelText(
      ctx,
      "ARROWS/WASD + ENTER OR CLICK",
      160,
      208,
      PALETTE.slate,
      1,
      "center",
    );
  }

  private drawPlaying(ctx: CanvasRenderingContext2D, nowMs: number): void {
    // Top HUD
    drawPixelText(ctx, `SCORE ${padNum(this.score, 4)}`, 28, 12, PALETTE.white, 1);
    drawPixelText(
      ctx,
      `LEN ${padNum(this.snake.length, 2)}`,
      154,
      12,
      PALETTE.crimson,
      1,
      "center",
    );
    drawPixelText(
      ctx,
      `HI ${padNum(Math.max(this.bestScore, this.score), 4)}`,
      292,
      12,
      PALETTE.slate,
      1,
      "right",
    );

    // Bonus countdown bar in HUD
    if (this.bonus) {
      const ratio = Math.max(
        0,
        (this.bonus.expiresAt - nowMs) / this.bonus.durationMs,
      );
      ctx.fillStyle = PALETTE.panelHi;
      ctx.fillRect(28, 25, 264, 4);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(28, 25, Math.round(264 * ratio), 4);
    }

    // Arena border & faint pixel grid
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(ARENA_X - 2, ARENA_Y - 2, ARENA_W + 4, ARENA_H + 4);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(ARENA_X, ARENA_Y, ARENA_W, ARENA_H);

    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    for (let c = 1; c < GRID_COLS; c++) {
      ctx.fillRect(ARENA_X + c * CELL_PX, ARENA_Y, 1, ARENA_H);
    }
    for (let r = 1; r < GRID_ROWS; r++) {
      ctx.fillRect(ARENA_X, ARENA_Y + r * CELL_PX, ARENA_W, 1);
    }

    if (nowMs < this.hitFlashUntil) {
      ctx.fillStyle = "rgba(255, 30, 56, 0.25)";
      ctx.fillRect(ARENA_X, ARENA_Y, ARENA_W, ARENA_H);
    }

    // Pixel apple food (+10)
    const fx = ARENA_X + this.food.x * CELL_PX;
    const fy = ARENA_Y + this.food.y * CELL_PX;
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(fx + 2, fy + 3, 8, 7);
    ctx.fillRect(fx + 3, fy + 2, 6, 9);
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(fx + 6, fy + 1, 2, 2);
    ctx.fillRect(fx + 3, fy + 4, 2, 2);

    // Timed flashing bonus star (+30)
    if (this.bonus) {
      const flash = Math.floor(nowMs / 120) % 2 === 0;
      const bx = ARENA_X + this.bonus.x * CELL_PX;
      const by = ARENA_Y + this.bonus.y * CELL_PX;
      ctx.fillStyle = flash ? PALETTE.gold : PALETTE.white;
      ctx.fillRect(bx + 5, by + 1, 2, 10);
      ctx.fillRect(bx + 1, by + 5, 10, 2);
      ctx.fillRect(bx + 3, by + 3, 6, 6);
    }

    // Snake body segments (tail -> neck)
    for (let i = this.snake.length - 1; i >= 1; i--) {
      const seg = this.snake[i];
      const sx = ARENA_X + seg.x * CELL_PX;
      const sy = ARENA_Y + seg.y * CELL_PX;
      ctx.fillStyle = i % 2 === 0 ? PALETTE.white : "#b8bec8";
      ctx.fillRect(sx + 1, sy + 1, 10, 10);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(sx + 4, sy + 4, 4, 4);
    }

    // Directional pixel snake head
    const head = this.snake[0];
    const hx = ARENA_X + head.x * CELL_PX;
    const hy = ARENA_Y + head.y * CELL_PX;
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(hx + 1, hy + 1, 10, 10);

    // Eyes oriented by travel direction
    ctx.fillStyle = PALETTE.white;
    if (this.dir === "RIGHT") {
      ctx.fillRect(hx + 7, hy + 2, 3, 3);
      ctx.fillRect(hx + 7, hy + 7, 3, 3);
    } else if (this.dir === "LEFT") {
      ctx.fillRect(hx + 2, hy + 2, 3, 3);
      ctx.fillRect(hx + 2, hy + 7, 3, 3);
    } else if (this.dir === "UP") {
      ctx.fillRect(hx + 2, hy + 2, 3, 3);
      ctx.fillRect(hx + 7, hy + 2, 3, 3);
    } else {
      ctx.fillRect(hx + 2, hy + 7, 3, 3);
      ctx.fillRect(hx + 7, hy + 7, 3, 3);
    }
  }

  private drawPausedOverlay(ctx: CanvasRenderingContext2D, nowMs: number): void {
    ctx.fillStyle = "rgba(8, 9, 12, 0.86)";
    ctx.fillRect(ARENA_X, ARENA_Y, ARENA_W, ARENA_H);

    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(68, 62, 184, 124);
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(68, 62, 184, 2);
    ctx.fillRect(68, 184, 184, 2);

    drawPixelText(ctx, "PAUSED", 160, 74, PALETTE.white, 2, "center");

    const options = ["RESUME", "RESTART", "TITLE"];
    const blink = Math.floor(nowMs / 350) % 2 === 0;
    options.forEach((label, idx) => {
      const selected = this.pauseIndex === idx;
      const y = 104 + idx * 24;
      if (selected) {
        ctx.fillStyle = PALETTE.panelHi;
        ctx.fillRect(84, y - 3, 152, 16);
        if (blink) {
          drawPixelText(ctx, ">", 94, y + 1, PALETTE.crimson, 1);
        }
      }
      drawPixelText(
        ctx,
        label,
        110,
        y + 1,
        selected ? PALETTE.white : PALETTE.slate,
        1,
      );
    });
  }

  private drawGameOverOverlay(
    ctx: CanvasRenderingContext2D,
    nowMs: number,
  ): void {
    ctx.fillStyle = "rgba(8, 9, 12, 0.88)";
    ctx.fillRect(ARENA_X, ARENA_Y, ARENA_W, ARENA_H);

    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(52, 42, 216, 180);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(52, 42, 216, 2);
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(52, 220, 216, 2);

    drawPixelText(ctx, "GAME OVER", 160, 52, PALETTE.crimson, 2, "center");
    drawPixelText(
      ctx,
      `SCORE ${padNum(this.score, 4)}   LEN ${padNum(this.snake.length, 2)}`,
      160,
      78,
      PALETTE.white,
      1,
      "center",
    );

    if (this.newHighScore) {
      drawPixelText(ctx, "NEW HI-SCORE!", 160, 94, PALETTE.gold, 1, "center");
    } else {
      drawPixelText(
        ctx,
        `PLAYER: ${this.nickname || "NONE"}`,
        160,
        94,
        PALETTE.slate,
        1,
        "center",
      );
    }

    const options = this.getGameOverOptions();
    const startY = options.length > 3 ? 116 : 132;
    const blink = Math.floor(nowMs / 350) % 2 === 0;

    options.forEach((opt, idx) => {
      const selected = this.gameOverIndex === idx;
      const y = startY + idx * 20;
      if (selected) {
        ctx.fillStyle = PALETTE.panelHi;
        ctx.fillRect(74, y - 3, 172, 16);
        if (blink) {
          drawPixelText(ctx, ">", 84, y + 1, PALETTE.crimson, 1);
        }
      }
      drawPixelText(
        ctx,
        opt.label,
        100,
        y + 1,
        selected ? PALETTE.white : PALETTE.slate,
        1,
      );
    });
  }

  private drawNameEntry(ctx: CanvasRenderingContext2D, nowMs: number): void {
    drawPixelText(ctx, "ENTER PLAYER NAME", 160, 14, PALETTE.white, 1, "center");

    // 12 character slots
    const blink = Math.floor(nowMs / 320) % 2 === 0;
    const slotStartX = 52;
    const slotY = 30;
    for (let i = 0; i < MAX_NICK_LEN; i++) {
      const sx = slotStartX + i * 18;
      const ch = this.draftNickname[i];
      const isCursor = i === this.draftNickname.length;

      ctx.fillStyle = PALETTE.panel;
      ctx.fillRect(sx, slotY, 16, 18);
      ctx.fillStyle = isCursor && blink ? PALETTE.crimson : PALETTE.slateDark;
      ctx.fillRect(sx, slotY + 16, 16, 2);

      if (ch) {
        drawPixelText(ctx, ch, sx + 8, slotY + 5, PALETTE.white, 1, "center");
      }
    }

    if (this.nameError) {
      drawPixelText(ctx, this.nameError, 160, 56, PALETTE.crimson, 1, "center");
    } else {
      drawPixelText(
        ctx,
        `${this.draftNickname.length}/12 CHARS`,
        160,
        56,
        PALETTE.slate,
        1,
        "center",
      );
    }

    // 10x4 character tile grid
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 10; c++) {
        const token = NAME_GRID_ROWS[r][c];
        const tx = 32 + c * 26;
        const ty = 70 + r * 22;
        const focused =
          this.nameInputMode === "grid" &&
          this.nameRow === r &&
          this.nameCol === c;

        ctx.fillStyle = focused ? PALETTE.crimson : PALETTE.panel;
        ctx.fillRect(tx, ty, 22, 20);
        if (!focused) {
          ctx.fillStyle = PALETTE.slateDark;
          ctx.fillRect(tx, ty + 19, 22, 1);
        }
        drawPixelText(
          ctx,
          token,
          tx + 11,
          ty + 6,
          PALETTE.white,
          1,
          "center",
        );
      }
    }

    // Bottom 4 action buttons: SPACE | CLR | DONE | BACK
    NAME_ACTION_ROW.forEach((label, c) => {
      const bx = 32 + c * 65;
      const by = 170;
      const focused =
        this.nameInputMode === "grid" &&
        this.nameRow === 4 &&
        this.nameCol === c;
      const isDone = label === "DONE";
      ctx.fillStyle = focused
        ? PALETTE.crimson
        : isDone
          ? PALETTE.panelHi
          : PALETTE.panel;
      ctx.fillRect(bx, by, 61, 22);
      ctx.fillStyle = focused ? PALETTE.white : PALETTE.slateDark;
      ctx.fillRect(bx, by + 21, 61, 1);

      drawPixelText(
        ctx,
        label,
        bx + 30,
        by + 7,
        focused || isDone ? PALETTE.white : PALETTE.slate,
        1,
        "center",
      );
    });

    drawPixelText(
      ctx,
      "TYPE KEYS OR CLICK GRID  /  B=DEL",
      160,
      212,
      PALETTE.slate,
      1,
      "center",
    );
  }

  private drawLeaderboard(
    ctx: CanvasRenderingContext2D,
    nowMs: number,
  ): void {
    drawPixelText(ctx, "TOP 10 BOARD", 160, 12, PALETTE.white, 1, "center");

    if (this.boardStatus) {
      const isErr =
        this.boardStatus.includes("FAIL") ||
        this.boardStatus.includes("ERROR") ||
        this.boardStatus.includes("COULD NOT");
      drawPixelText(
        ctx,
        this.boardStatus,
        160,
        24,
        isErr ? PALETTE.crimson : PALETTE.gold,
        1,
        "center",
      );
    }

    // Column headings
    drawPixelText(ctx, "RNK", 22, 38, PALETTE.slate, 1);
    drawPixelText(ctx, "NICKNAME", 56, 38, PALETTE.slate, 1);
    drawPixelText(ctx, "LEN", 206, 38, PALETTE.slate, 1, "right");
    drawPixelText(ctx, "SCORE", 296, 38, PALETTE.slate, 1, "right");
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(20, 48, 280, 1);

    if (this.boardLoading || this.boardSubmitting) {
      const dots = ".".repeat(1 + (Math.floor(nowMs / 250) % 3));
      drawPixelText(
        ctx,
        `${this.boardSubmitting ? "SAVING" : "LOADING"}${dots}`,
        160,
        112,
        PALETTE.white,
        1,
        "center",
      );
    } else if (this.entries.length === 0) {
      drawPixelText(
        ctx,
        "NO SCORES YET. SET #1!",
        160,
        112,
        PALETTE.slate,
        1,
        "center",
      );
    } else {
      const me = normalizeNickname(this.nickname).toLowerCase();
      this.entries.slice(0, 10).forEach((entry, idx) => {
        const y = 55 + idx * 14;
        const isSelf = me.length >= 2 && entry.nickname.toLowerCase() === me;
        const isTop = idx === 0;

        if (isSelf) {
          ctx.fillStyle = PALETTE.panelHi;
          ctx.fillRect(18, y - 2, 284, 11);
          ctx.fillStyle = PALETTE.crimson;
          ctx.fillRect(18, y - 2, 2, 11);
        }

        const rowColor = isSelf
          ? PALETTE.crimson
          : isTop
            ? PALETTE.gold
            : PALETTE.white;

        drawPixelText(ctx, `#${padNum(idx + 1, 2)}`, 22, y, rowColor, 1);
        drawPixelText(
          ctx,
          truncateChars(entry.nickname, 12),
          56,
          y,
          rowColor,
          1,
        );
        drawPixelText(ctx, String(entry.length), 206, y, PALETTE.slate, 1, "right");
        drawPixelText(ctx, String(entry.score), 296, y, rowColor, 1, "right");
      });
    }

    // Bottom navigation buttons
    const actions = ["PLAY AGAIN", "TITLE"];
    actions.forEach((label, idx) => {
      const x = idx === 0 ? 40 : 168;
      const y = 208;
      const focused = this.boardActionIndex === idx;
      ctx.fillStyle = focused ? PALETTE.crimson : PALETTE.panel;
      ctx.fillRect(x, y, 112, 20);
      if (!focused) {
        ctx.fillStyle = PALETTE.slateDark;
        ctx.fillRect(x, y + 19, 112, 1);
      }
      drawPixelText(ctx, label, x + 56, y + 6, PALETTE.white, 1, "center");
    });
  }

  private drawCrtPostProcess(ctx: CanvasRenderingContext2D): void {
    // Subtle scanlines at 2px vertical stride
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    for (let y = 0; y < LOGICAL_H; y += 2) {
      ctx.fillRect(0, y, LOGICAL_W, 1);
    }

    // Subtle CRT edge vignette
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, 0, LOGICAL_W, 3);
    ctx.fillRect(0, LOGICAL_H - 3, LOGICAL_W, 3);
    ctx.fillRect(0, 0, 3, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 3, 0, 3, LOGICAL_H);
  }
}
