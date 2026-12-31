/**
 * practice.ts — how a single practice develops for one reader.
 *
 * The catalog knows which practices exist. What it does not track is the one
 * thing that makes a repeated practice different from a first one: whether *this
 * reader* is getting anywhere with *this practice*. That is the difference
 * between offering a body scan on day 300 because it is on the list, and
 * offering it because it is the one they are ready for.
 *
 * Three states are kept separate, because collapsing them makes the model lie:
 *
 *   level       — capability, 1–7. Rises slowly, falls slowly.
 *   readiness   — suitability *now*, given energy and time. Independent of level.
 *   response    — what the last sitting actually changed. Independent of both.
 *
 * A reader can be highly capable (level 7) and not ready today (readiness 0.2),
 * and a practice can be well-practised (level 5) while doing nothing for them
 * (response 0). Treating any two of those as the same number is how a
 * recommendation engine becomes plausible and wrong.
 */

import { estimateMastery, initialMastery, updateMastery } from "./mastery";
import {
  dueItems,
  initialRetrievalState,
  retrievability,
  review,
  type RetrievalState,
  type ReviewGrade,
} from "./retrieval";

function gradeFromQuality(quality: number): ReviewGrade {
  if (quality >= 0.8) return "easy";
  if (quality >= 0.6) return "good";
  if (quality >= 0.3) return "hard";
  return "again";
}

export interface PracticeRecord {
  practiceId: string;
  /** Capability, 1–7. Fractional so a slow climb is visible. */
  level: number;
  sittings: number;
  /** Sum of completion quality across sittings, for a mean. */
  qualitySum: number;
  /** When it was last practised. */
  lastAt: string;
  /** Whether the level ever fell after rising — a regression marker. */
  regressed: boolean;
  /** BKT-lite mastery probability 0..1 (F14). */
  mastery?: number;
  /** FSRS-lite spacing state: difficulty, stability, last reviewed (F15). */
  retrieval?: RetrievalState;
}

export interface PracticeState {
  practices: Record<string, PracticeRecord>;
  sittings: number;
  lastUpdated: string;
}

export const EMPTY_PRACTICE: PracticeState = { practices: {}, sittings: 0, lastUpdated: "" };

export interface PracticeObservation {
  practiceId: string;
  /** 0–1, how fully the reader did it. */
  quality: number;
  /** 0–1, how much it seemed to change something. Optional. */
  response?: number;
  at: string;
}

export const MAX_LEVEL = 7;
export const MIN_LEVEL = 1;

/**
 * Fold one sitting in.
 *
 * Level rises with quality but never by a whole step in one sitting, and never
 * falls on a single poor one — a rough day is not a loss of capability, and a
 * model that drops a level for one missed breath punishes the reader for being
 * human.
 */
export function observePractice(state: PracticeState, observation: PracticeObservation): PracticeState {
  const prior = state.practices[observation.practiceId];
  const quality = clamp01(observation.quality);
  const level = prior?.level ?? MIN_LEVEL;

  // A gain needs a good sitting; a loss needs several poor ones in a row, which
  // the level cannot see on its own, so a single poor sitting only nudges down.
  const delta = quality >= 0.7 ? 0.15 * quality : quality <= 0.3 ? -0.05 : 0;
  const nextLevel = clamp(level + delta, MIN_LEVEL, MAX_LEVEL);
  const regressed = (prior?.regressed ?? false) || nextLevel < level - 0.001;

  // BKT-lite mastery: a good sitting is a "correct" trial for the skill.
  const priorMastery =
    prior?.mastery !== undefined
      ? prior.mastery
      : prior
        ? estimateMastery(
            Array.from({ length: Math.min(15, prior.sittings) }, () =>
              prior.qualitySum / Math.max(1, prior.sittings) >= 0.5,
            ),
          ).probability
        : initialMastery().probability;
  const nextMastery = updateMastery(
    { probability: priorMastery, observations: prior?.sittings ?? 0 },
    quality >= 0.5,
  ).probability;

  // FSRS-lite spacing: a sitting is a review graded by completion quality.
  const grade = gradeFromQuality(quality);
  const atMs = Date.parse(observation.at);
  const retrieval = review(
    prior?.retrieval ?? initialRetrievalState(grade),
    grade,
    Number.isFinite(atMs) ? atMs : Date.now(),
  );

  const record: PracticeRecord = {
    practiceId: observation.practiceId,
    level: round(nextLevel, 2),
    sittings: (prior?.sittings ?? 0) + 1,
    qualitySum: (prior?.qualitySum ?? 0) + quality,
    lastAt: observation.at,
    regressed,
    mastery: round(nextMastery, 3),
    retrieval,
  };

  return {
    practices: { ...state.practices, [observation.practiceId]: record },
    sittings: state.sittings + 1,
    lastUpdated: observation.at,
  };
}

/** How developed a single practice is, and whether that is meaningful yet. */
export function masteryOf(state: PracticeState, practiceId: string): {
  level: number;
  sittings: number;
  meanQuality: number;
  established: boolean;
  regressed: boolean;
  /** BKT-lite mastery probability 0..1 (falls back to a history estimate). */
  mastery: number;
} {
  const record = state.practices[practiceId];
  if (!record) {
    return {
      level: MIN_LEVEL,
      sittings: 0,
      meanQuality: 0,
      established: false,
      regressed: false,
      mastery: initialMastery().probability,
    };
  }
  const mean = record.qualitySum / Math.max(1, record.sittings);
  const mastery =
    record.mastery ??
    estimateMastery(
      Array.from({ length: Math.min(15, record.sittings) }, () => mean >= 0.5),
    ).probability;
  return {
    level: record.level,
    sittings: record.sittings,
    meanQuality: round(mean, 2),
    // A level is only established once it is backed by repetition.
    established: record.sittings >= 3,
    regressed: record.regressed,
    mastery: round(mastery, 3),
  };
}

/**
 * Suitability *now*, given the moment — not capability. A level-7 practice is
 * unsuitable at energy 1 with two minutes, and a level-1 practice is exactly
 * right then.
 */
export function readinessFor(
  state: PracticeState,
  practiceId: string,
  context: { energy: "low" | "medium" | "high"; minutes: number },
): number {
  const { level, mastery } = masteryOf(state, practiceId);
  const energyFit = { low: 0.3, medium: 0.7, high: 1 }[context.energy];
  // A developed practice needs more time; a small one fits a small window.
  const timeNeeded = 2 + (level / MAX_LEVEL) * 8;
  const timeFit = Math.min(1, context.minutes / timeNeeded);
  // Suitability is the weaker of the two constraints, not their average: a
  // practice you have the energy for but not the time for is not suitable.
  // BKT mastery nudges it: a beginner gets an easier fit, a master full fit.
  const masteryFit = 0.85 + 0.15 * mastery;
  return round(Math.min(energyFit, timeFit) * masteryFit, 2);
}

/**
 * Dose from mastery: a new practice gets a shorter dose, a mastered one a
 * deeper dose. The caller still owns the total budget.
 */
export function doseForPractice(
  state: PracticeState,
  practiceId: string,
  context: { minutes: number; energy?: "low" | "medium" | "high" },
): { minutes: number; factor: number; reason: string } {
  const { mastery } = masteryOf(state, practiceId);
  let factor = 1;
  let reason = "steady mastery";
  if (mastery < 0.3) {
    factor = 0.7;
    reason = "new practice — shorter dose";
  } else if (mastery < 0.6) {
    factor = 0.85;
    reason = "developing — moderate dose";
  } else if (mastery >= 0.85) {
    factor = 1.15;
    reason = "mastered — deeper dose";
  }
  const minutes = Math.max(2, Math.round(context.minutes * factor));
  return { minutes, factor, reason };
}

/** Retrievability of a practice at `now` (null when never reviewed). */
export function retrievabilityOf(
  state: PracticeState,
  practiceId: string,
  now: number = Date.now(),
): number | null {
  const record = state.practices[practiceId];
  if (!record?.retrieval) return null;
  return retrievability(record.retrieval, now);
}

/** Practice ids due for review (most-forgotten first), capped. */
export function duePracticeReviews(
  state: PracticeState,
  now: number = Date.now(),
  limit = 3,
): string[] {
  const states: Record<string, RetrievalState> = {};
  for (const [id, record] of Object.entries(state.practices)) {
    if (record.retrieval) states[id] = record.retrieval;
  }
  return dueItems(states, now, 0.9, limit);
}

/** Practices whose level fell after rising. */
export function regressedPractices(state: PracticeState): string[] {
  return Object.values(state.practices)
    .filter((record) => record.regressed)
    .map((record) => record.practiceId);
}

/** Practices the reader has done enough to have a real level in. */
export function establishedPractices(state: PracticeState): string[] {
  return Object.values(state.practices)
    .filter((record) => record.sittings >= 3)
    .map((record) => record.practiceId);
}

/** The practice this reader is most developed in, among those established. */
export function strongestPractice(state: PracticeState): string | null {
  let best: string | null = null;
  let highest = -1;
  for (const record of Object.values(state.practices)) {
    if (record.sittings < 3) continue;
    if (record.level > highest) {
      highest = record.level;
      best = record.practiceId;
    }
  }
  return best;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}