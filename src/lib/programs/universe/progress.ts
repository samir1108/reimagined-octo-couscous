/**
 * Local progress + continuity for the Program Universe:
 *   · which sessions of a program are done
 *   · where the reader last was (resume)
 *   · the daily sitting streak
 */

const KEY = (programId: string) => `program-universe:progress:${programId}`;
const LAST_KEY = "program-universe:last";
const STREAK_KEY = "program-universe:streak";

export interface UniverseLast {
  programId: string;
  sessionIndex: number;
  at: string;
}

export interface UniverseStreak {
  count: number;
  lastDate: string; // YYYY-MM-DD
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function readUniverseProgress(programId: string): number[] {
  try {
    const raw = localStorage.getItem(KEY(programId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}

export function markUniverseSessionDone(programId: string, sessionIndex: number): number[] {
  const current = readUniverseProgress(programId);
  const next = Array.from(new Set([...current, sessionIndex])).sort((a, b) => a - b);
  try {
    localStorage.setItem(KEY(programId), JSON.stringify(next));
  } catch {
    /* storage unavailable — progress stays in memory for this sitting */
  }
  return next;
}

export function setUniverseLast(programId: string, sessionIndex: number): void {
  try {
    const payload: UniverseLast = { programId, sessionIndex, at: new Date().toISOString() };
    localStorage.setItem(LAST_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export function readUniverseLast(): UniverseLast | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UniverseLast;
    if (!parsed || typeof parsed.programId !== "string" || typeof parsed.sessionIndex !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readUniverseStreak(): UniverseStreak {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { count: 0, lastDate: "" };
    const parsed = JSON.parse(raw) as UniverseStreak;
    if (!parsed || typeof parsed.count !== "number") return { count: 0, lastDate: "" };
    return parsed;
  } catch {
    return { count: 0, lastDate: "" };
  }
}

/** Call once when a program session is finished. Returns the new streak. */
export function bumpUniverseStreak(): UniverseStreak {
  const current = readUniverseStreak();
  const now = today();
  let count: number;
  if (current.lastDate === now) {
    count = Math.max(1, current.count);
  } else {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    count = current.lastDate === yesterday ? current.count + 1 : 1;
  }
  const next: UniverseStreak = { count, lastDate: now };
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}
