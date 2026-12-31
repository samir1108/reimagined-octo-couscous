/**
 * retrieval.ts — FSRS-lite memory scheduling (DSR model).
 *
 * Each practice/concept keeps Difficulty (1..10), Stability (days until recall
 * falls to 90%) and a last-reviewed timestamp. Retrievability is computed on
 * demand from the elapsed days; reviews update D and S. Used to boost practices
 * that are "due" instead of repeating what is already fresh.
 *
 * Formula is the open FSRS shape:  R(t, S) = (1 + F · t / S) ^ -0.5
 * with F = 19/81 tuned so that at t = S, R = 0.9.
 */

export type ReviewGrade = "again" | "hard" | "good" | "easy";

export interface RetrievalState {
  /** 1 (easy) .. 10 (hard) — how hard the item is for this reader. */
  difficulty: number;
  /** Days until retrievability falls to 90% (from the last review). */
  stability: number;
  /** ISO timestamp of the last review, or null for a never-seen item. */
  lastReviewedAt: string | null;
  reviews: number;
}

const DECAY = -0.5;
const FACTOR = 19 / 81;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const clamp01 = (v: number) => clamp(v, 0, 1);

export const DEFAULT_RETENTION = 0.9;

export function initialRetrievalState(grade: ReviewGrade = "good"): RetrievalState {
  const stability = grade === "again" ? 0.5 : grade === "hard" ? 1 : grade === "good" ? 3 : 7;
  return { difficulty: grade === "again" ? 7 : grade === "hard" ? 6 : grade === "easy" ? 3 : 5, stability, lastReviewedAt: null, reviews: 0 };
}

function elapsedDays(from: string | null, now: number): number {
  if (!from) return 0;
  const t = Date.parse(from);
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, (now - t) / 86_400_000);
}

/** Probability the reader can recall the item now (0..1). */
export function retrievability(state: RetrievalState, now: number = Date.now()): number {
  if (!state.lastReviewedAt) return 0;
  const days = elapsedDays(state.lastReviewedAt, now);
  return clamp01(Math.pow(1 + (FACTOR * days) / Math.max(0.1, state.stability), DECAY));
}

/** Days until retrievability falls to the target retention. */
export function nextIntervalDays(state: RetrievalState, targetRetention: number = DEFAULT_RETENTION): number {
  const r = clamp(targetRetention, 0.5, 0.99);
  const t = (state.stability / FACTOR) * (Math.pow(r, 1 / DECAY) - 1);
  return Math.max(0, Math.round(t * 10) / 10);
}

/** True when the item is due for review at the target retention. */
export function isDue(state: RetrievalState, now: number = Date.now(), targetRetention: number = DEFAULT_RETENTION): boolean {
  if (!state.lastReviewedAt) return true;
  return retrievability(state, now) <= targetRetention;
}

/** Apply a review grade and return the new D/S state. */
export function review(state: RetrievalState, grade: ReviewGrade, now: number = Date.now()): RetrievalState {
  const difficultyDelta = grade === "again" ? 1.5 : grade === "hard" ? 0.5 : grade === "good" ? -0.25 : -0.6;
  const difficulty = clamp(state.difficulty + difficultyDelta, 1, 10);
  const base = state.lastReviewedAt ? Math.max(0.3, state.stability) : 1;
  let stability: number;
  if (grade === "again") {
    stability = Math.max(0.3, base * 0.25);
  } else {
    const growth = grade === "hard" ? 0.35 : grade === "good" ? 0.8 : 1.4;
    stability = base * (1 + growth * ((11 - difficulty) / 10));
  }
  return {
    difficulty,
    stability: Math.round(stability * 100) / 100,
    lastReviewedAt: new Date(now).toISOString(),
    reviews: state.reviews + 1,
  };
}

/** Due practice ids, most-overdue first, capped. */
export function dueItems(
  states: Readonly<Record<string, RetrievalState>>,
  now: number = Date.now(),
  targetRetention: number = DEFAULT_RETENTION,
  limit = 5,
): string[] {
  return Object.entries(states)
    .filter(([, s]) => isDue(s, now, targetRetention))
    .map(([id, s]) => ({ id, r: retrievability(s, now) }))
    .sort((a, b) => a.r - b.r || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map((x) => x.id);
}
