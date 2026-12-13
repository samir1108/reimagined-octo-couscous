/**
 * practiceStore.ts — persistence for practice mastery (practice.ts).
 *
 * practice.ts is pure: state in, state out, no storage. This is the one place
 * that state is kept between sittings, so the mastery model can actually be
 * observed at completion and read back at the next start.
 *
 * Device-local on purpose for now: it writes only from the client completion
 * path, and the Twin payload's versioned shape is not to be bent for it. The
 * cost is honest — mastery learned on one device does not follow the reader to
 * another yet. Everything here is best-effort: a missing or corrupt store
 * reads as an empty ledger, never an exception.
 */

import {
  EMPTY_PRACTICE,
  observePractice,
  type PracticeState,
} from "./practice";
import { stepEvidence, type CompletedStepLike } from "./sessionTwin";

const PREFIX = "sat.practice.v1.";

/** Read the reader's practice ledger, or an empty one. Never throws. */
export function loadPracticeState(userId: string): PracticeState {
  if (!userId) return EMPTY_PRACTICE;
  try {
    const raw = localStorage.getItem(PREFIX + userId);
    if (!raw) return EMPTY_PRACTICE;
    const parsed = JSON.parse(raw) as Partial<PracticeState> | null;
    if (!parsed || typeof parsed !== "object") return EMPTY_PRACTICE;
    if (!parsed.practices || typeof parsed.practices !== "object" || Array.isArray(parsed.practices)) {
      return EMPTY_PRACTICE;
    }
    return {
      practices: parsed.practices,
      sittings: Number(parsed.sittings) || 0,
      lastUpdated: typeof parsed.lastUpdated === "string" ? parsed.lastUpdated : "",
    };
  } catch {
    return EMPTY_PRACTICE;
  }
}

/** Persist the ledger. Best-effort: quota/unavailable storage is not fatal. */
export function savePracticeState(userId: string, state: PracticeState): void {
  if (!userId) return;
  try {
    localStorage.setItem(PREFIX + userId, JSON.stringify(state));
  } catch {
    /* mastery is enrichment, not a completion dependency */
  }
}

/**
 * Fold one completed sitting into the ledger: one observation per distinct
 * practice (widget id, else step kind), quality = mean shared step evidence.
 *
 * Steps with no evidence (tap-throughs) contribute nothing — a practice is
 * not credited for being scrolled past. Returns the updated state.
 */
export function observeSittingPractices(
  userId: string,
  steps: CompletedStepLike[],
  at = new Date().toISOString(),
): PracticeState {
  let state = loadPracticeState(userId);
  const byPractice = new Map<string, number[]>();

  for (const step of steps) {
    const quality = stepEvidence(step);
    if (quality <= 0) continue;
    const params = (step.params ?? {}) as Record<string, unknown>;
    const practiceId = typeof params.widgetId === "string" && params.widgetId ? params.widgetId : step.kind;
    const bucket = byPractice.get(practiceId) ?? [];
    bucket.push(quality);
    byPractice.set(practiceId, bucket);
  }

  if (byPractice.size === 0) return state;

  for (const [practiceId, qualities] of byPractice) {
    const mean = qualities.reduce((sum, q) => sum + q, 0) / qualities.length;
    state = observePractice(state, { practiceId, quality: mean, at });
  }
  savePracticeState(userId, state);
  return state;
}
