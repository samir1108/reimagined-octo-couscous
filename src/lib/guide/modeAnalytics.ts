/**
 * modeAnalytics.ts — local, per-mode usage memory for the Guide.
 *
 * Tracks how often each mode is chosen, when it was last used, and the user's
 * own helpful / not-helpful vote. It is deliberately device-local and tiny:
 * no scores are shown to others and nothing crosses users.
 */
export interface ModeStat {
  uses: number;
  lastUsedAt: string;
  helpful: number;
  notHelpful: number;
  /** Total time spent in the mode (ms), when start/end are tracked. */
  totalMs: number;
  /** Mood before/after a session (1–5). Optional for old records. */
  moodBeforeSum?: number;
  moodAfterSum?: number;
  moodCount?: number;
}

export type ModeFeedback = "helpful" | "not-helpful";

const KEY = "guide:modeStats:v1";

function readAll(): Record<string, ModeStat> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, ModeStat>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage can be unavailable — analytics is non-fatal */
  }
}

function blank(): ModeStat {
  return { uses: 0, lastUsedAt: "", helpful: 0, notHelpful: 0, totalMs: 0 };
}

export function getModeStats(): Record<string, ModeStat> {
  return readAll();
}

export function recordModeUse(modeId: string): void {
  if (!modeId || modeId === "auto") return;
  const all = readAll();
  const stat = all[modeId] ? { ...all[modeId] } : blank();
  stat.uses += 1;
  stat.lastUsedAt = new Date().toISOString();
  all[modeId] = stat;
  writeAll(all);
}

export function recordModeDuration(modeId: string, ms: number): void {
  if (!modeId || modeId === "auto" || !Number.isFinite(ms) || ms <= 0) return;
  const all = readAll();
  const stat = all[modeId] ? { ...all[modeId] } : blank();
  stat.totalMs += Math.round(ms);
  all[modeId] = stat;
  writeAll(all);
}

export function recordModeFeedback(modeId: string, feedback: ModeFeedback): void {
  if (!modeId || modeId === "auto") return;
  const all = readAll();
  const stat = all[modeId] ? { ...all[modeId] } : blank();
  if (feedback === "helpful") stat.helpful += 1;
  else stat.notHelpful += 1;
  all[modeId] = stat;
  writeAll(all);
}

/** Mode ids ordered by most recently used. */
export function recentModeIds(limit = 6): string[] {
  const all = readAll();
  return Object.entries(all)
    .filter(([, s]) => s.uses > 0 && s.lastUsedAt)
    .sort((a, b) => new Date(b[1].lastUsedAt).getTime() - new Date(a[1].lastUsedAt).getTime())
    .slice(0, limit)
    .map(([id]) => id);
}

/* ── mood before / after ─────────────────────────────────────────── */

const pendingKey = (modeId: string) => `guide:modeMoodBefore:${modeId}`;

/** Save the "how do you feel right now?" reading before a session starts. */
export function recordModeMoodBefore(modeId: string, value: number): void {
  if (!modeId || modeId === "auto") return;
  try {
    localStorage.setItem(pendingKey(modeId), String(Math.max(1, Math.min(5, value))));
  } catch {
    /* ignore */
  }
}

export function getModeMoodBefore(modeId: string): number | null {
  try {
    const raw = localStorage.getItem(pendingKey(modeId));
    const n = Number(raw);
    return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
  } catch {
    return null;
  }
}

/** Save the "how do you feel now?" reading; pairs it with the before value. */
export function recordModeMoodAfter(modeId: string, after: number): number | null {
  if (!modeId || modeId === "auto") return null;
  const afterClamped = Math.max(1, Math.min(5, after));
  const before = getModeMoodBefore(modeId);
  if (before === null) return null;

  const all = readAll();
  const stat = all[modeId] ? { ...all[modeId] } : blank();
  stat.moodBeforeSum = (stat.moodBeforeSum || 0) + before;
  stat.moodAfterSum = (stat.moodAfterSum || 0) + afterClamped;
  stat.moodCount = (stat.moodCount || 0) + 1;
  all[modeId] = stat;
  writeAll(all);

  try {
    localStorage.removeItem(pendingKey(modeId));
  } catch {
    /* ignore */
  }
  return afterClamped - before;
}

export interface ModeOutcome {
  modeId: string;
  uses: number;
  helpful: number;
  notHelpful: number;
  avgMoodShift: number | null; // negative..positive in 1–5 points
  helpfulPct: number | null;
}

/** Compact per-mode outcomes for the picker / outcomes sheet. */
export function getModeOutcomes(): ModeOutcome[] {
  const all = readAll();
  return Object.entries(all)
    .filter(([, s]) => s.uses > 0)
    .map(([modeId, s]) => {
      const votes = s.helpful + s.notHelpful;
      const moodCount = s.moodCount || 0;
      return {
        modeId,
        uses: s.uses,
        helpful: s.helpful,
        notHelpful: s.notHelpful,
        avgMoodShift:
          moodCount > 0
            ? Math.round((((s.moodAfterSum || 0) - (s.moodBeforeSum || 0)) / moodCount) * 10) / 10
            : null,
        helpfulPct: votes > 0 ? Math.round((s.helpful / votes) * 100) : null,
      };
    })
    .sort((a, b) => b.uses - a.uses);
}

/** Most helpful modes (by helpful votes) for a gentle "what works for you" hint. */
export function mostHelpfulModeIds(limit = 3): string[] {
  const all = readAll();
  return Object.entries(all)
    .filter(([, s]) => s.helpful > 0 && s.helpful >= s.notHelpful)
    .sort((a, b) => b[1].helpful - a[1].helpful)
    .slice(0, limit)
    .map(([id]) => id);
}
