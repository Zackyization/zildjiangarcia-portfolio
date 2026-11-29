import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  score: number;
  length: number;
  updatedAt: string;
}

export type StorageBackend = "netlify-blobs" | "local-file";

const STORE_NAME = "snake-leaderboard";
const BLOB_KEY = "top-scores";
const MAX_STORED = 50;
const TOP_LIMIT = 10;
const LOCAL_FILE_PATH = path.join(process.cwd(), ".data", "leaderboard.json");

const BLOCKED_TERMS = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "cunt",
  "nigger",
  "nigga",
  "faggot",
  "retard",
];

let localWriteQueue: Promise<unknown> = Promise.resolve();

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.length !== a.length) return b.length - a.length;
    return Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
  });
}

function sanitizeRawEntries(raw: unknown): LeaderboardEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: LeaderboardEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const nickname = typeof obj.nickname === "string" ? obj.nickname.trim() : "";
    const score = typeof obj.score === "number" ? obj.score : Number(obj.score);
    const length = typeof obj.length === "number" ? obj.length : Number(obj.length);
    const updatedAt =
      typeof obj.updatedAt === "string"
        ? obj.updatedAt
        : new Date().toISOString();
    const id =
      typeof obj.id === "string" && obj.id
        ? obj.id
        : crypto.randomUUID();
    if (!nickname || !Number.isFinite(score) || score <= 0) continue;
    valid.push({
      id,
      nickname: nickname.slice(0, 16),
      score: Math.floor(score),
      length: Number.isFinite(length) && length >= 3 ? Math.floor(length) : 3,
      updatedAt,
    });
  }
  return sortEntries(valid).slice(0, MAX_STORED);
}

async function readFromNetlifyBlobs(): Promise<LeaderboardEntry[] | null> {
  try {
    const store = getStore(STORE_NAME);
    const data = await store.get(BLOB_KEY, { type: "json" });
    return sanitizeRawEntries(data ?? []);
  } catch {
    return null;
  }
}

async function writeToNetlifyBlobs(entries: LeaderboardEntry[]): Promise<boolean> {
  try {
    const store = getStore(STORE_NAME);
    await store.setJSON(BLOB_KEY, entries);
    return true;
  } catch {
    return false;
  }
}

async function readFromLocalFile(): Promise<LeaderboardEntry[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE_PATH, "utf8");
    return sanitizeRawEntries(JSON.parse(raw));
  } catch {
    return [];
  }
}

async function writeToLocalFile(entries: LeaderboardEntry[]): Promise<void> {
  const dir = path.dirname(LOCAL_FILE_PATH);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${LOCAL_FILE_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(entries, null, 2), "utf8");
  await fs.rename(tmpPath, LOCAL_FILE_PATH);
}

export async function getLeaderboard(): Promise<{
  entries: LeaderboardEntry[];
  storage: StorageBackend;
}> {
  const blobEntries = await readFromNetlifyBlobs();
  if (blobEntries !== null) {
    return {
      entries: blobEntries.slice(0, TOP_LIMIT),
      storage: "netlify-blobs",
    };
  }
  const localEntries = await readFromLocalFile();
  return {
    entries: localEntries.slice(0, TOP_LIMIT),
    storage: "local-file",
  };
}

export function validateSubmission(payload: unknown): {
  ok: true;
  nickname: string;
  score: number;
  length: number;
} | {
  ok: false;
  error: string;
} {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }
  const data = payload as Record<string, unknown>;
  const rawNickname =
    typeof data.nickname === "string"
      ? data.nickname.replace(/\s+/g, " ").trim()
      : "";

  if (rawNickname.length < 2 || rawNickname.length > 16) {
    return {
      ok: false,
      error: "Pick a nickname between 2 and 16 characters.",
    };
  }

  if (!/^[a-zA-Z0-9 _.-]+$/.test(rawNickname)) {
    return {
      ok: false,
      error:
        "Use letters, numbers, spaces, dots, underscores, or hyphens for your nickname.",
    };
  }

  const lower = rawNickname.toLowerCase();
  if (BLOCKED_TERMS.some((term) => lower.includes(term))) {
    return {
      ok: false,
      error: "Let's keep the leaderboard nickname clean.",
    };
  }

  const score = Number(data.score);
  const length = Number(data.length);

  if (
    !Number.isInteger(score) ||
    score <= 0 ||
    score > 100000 ||
    score % 10 !== 0
  ) {
    return {
      ok: false,
      error: "Score needs to be a valid positive Snake score.",
    };
  }

  if (!Number.isInteger(length) || length < 3 || length > 1000) {
    return {
      ok: false,
      error: "Snake length looks off.",
    };
  }

  // Max theoretical score if every growth was a +30 Clean UI pill
  const maxPossible = (length - 3) * 30 + 90;
  if (score > maxPossible) {
    return {
      ok: false,
      error: "Score does not match the snake length.",
    };
  }

  return {
    ok: true,
    nickname: rawNickname,
    score,
    length,
  };
}

export async function submitLeaderboardScore(input: {
  nickname: string;
  score: number;
  length: number;
}): Promise<{
  entries: LeaderboardEntry[];
  storage: StorageBackend;
  rank: number | null;
  updated: boolean;
  message: string;
}> {
  const task = async () => {
    const now = new Date().toISOString();
    const blobCurrent = await readFromNetlifyBlobs();
    const useBlobs = blobCurrent !== null;
    const current = useBlobs ? blobCurrent : await readFromLocalFile();

    const normalizedTarget = input.nickname.toLowerCase();
    const existingIndex = current.findIndex(
      (entry) => entry.nickname.toLowerCase() === normalizedTarget,
    );

    let updated = false;
    let message = "Score saved to the board.";
    const nextList = [...current];

    if (existingIndex >= 0) {
      const existing = nextList[existingIndex];
      if (input.score > existing.score) {
        nextList[existingIndex] = {
          ...existing,
          nickname: input.nickname,
          score: input.score,
          length: input.length,
          updatedAt: now,
        };
        updated = true;
        message = `New personal best for ${input.nickname}!`;
      } else {
        message = `Your best of ${existing.score} is still higher on the board.`;
      }
    } else {
      nextList.push({
        id: crypto.randomUUID(),
        nickname: input.nickname,
        score: input.score,
        length: input.length,
        updatedAt: now,
      });
      updated = true;
    }

    const sorted = sortEntries(nextList).slice(0, MAX_STORED);

    if (updated) {
      if (useBlobs) {
        await writeToNetlifyBlobs(sorted);
      } else {
        await writeToLocalFile(sorted);
      }
    }

    const top = sorted.slice(0, TOP_LIMIT);
    const rankIndex = sorted.findIndex(
      (entry) => entry.nickname.toLowerCase() === normalizedTarget,
    );

    return {
      entries: top,
      storage: (useBlobs ? "netlify-blobs" : "local-file") as StorageBackend,
      rank: rankIndex >= 0 ? rankIndex + 1 : null,
      updated,
      message,
    };
  };

  // Serialize local mutations so concurrent writes never clobber
  const queued = localWriteQueue.then(task, task);
  localWriteQueue = queued.catch(() => {});
  return queued;
}
