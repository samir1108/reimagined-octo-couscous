import type { WitnessAttemptResult } from "../types";

export interface ScoreInput {
  accuracy: number;
  durationMs: number;
  targetDurationMs?: number;
  hintsUsed: number;
  misses: number;
  completed: boolean;
}

export interface ScoreBreakdown {
  base: number;
  speedBonus: number;
  calmBonus: number;
  missPenalty: number;
  total: number;
}

export function scoreAttempt(input: ScoreInput): ScoreBreakdown {
  const accuracy = Math.max(0, Math.min(100, input.accuracy));

  if (!input.completed) {
    return { base: 0, speedBonus: 0, calmBonus: 0, missPenalty: 0, total: 0 };
  }

  const base = Math.round(accuracy * 10);

  let speedBonus = 0;
  if (input.targetDurationMs && input.targetDurationMs > 0) {
    const ratio = Math.max(0, 1 - input.durationMs / input.targetDurationMs);
    speedBonus = Math.round(Math.min(1, ratio) * 150);
  }

  const calmBonus = Math.max(0, 100 - Math.max(0, input.hintsUsed) * 25);
  const missPenalty = Math.min(base, Math.max(0, input.misses) * 5);

  return {
    base,
    speedBonus,
    calmBonus,
    missPenalty,
    total: Math.max(0, base + speedBonus + calmBonus - missPenalty),
  };
}

export interface StarInput {
  accuracy: number;
  completed: boolean;
  hintsUsed: number;
}

export interface StarThresholds {
  silver: number;
  gold: number;
}

export function starsForResult(input: StarInput, thresholds: StarThresholds): 0 | 1 | 2 | 3 {
  if (!input.completed) return 0;
  const adjusted = input.accuracy - input.hintsUsed * 4;
  if (adjusted >= thresholds.gold) return 3;
  if (adjusted >= thresholds.silver) return 2;
  return 1;
}

export interface AttemptDraft {
  levelId: string;
  accuracy: number;
  completed: boolean;
  durationMs: number;
  hintsUsed: number;
  retries: number;
  misses: number;
  targetDurationMs?: number;
}

export function buildAttemptResult(draft: AttemptDraft, timestamp = Date.now()): WitnessAttemptResult {
  const breakdown = scoreAttempt({
    accuracy: draft.accuracy,
    durationMs: draft.durationMs,
    targetDurationMs: draft.targetDurationMs,
    hintsUsed: draft.hintsUsed,
    misses: draft.misses,
    completed: draft.completed,
  });
  return {
    levelId: draft.levelId,
    completed: draft.completed,
    accuracy: Math.max(0, Math.min(100, draft.accuracy)),
    score: breakdown.total,
    durationMs: Math.max(0, draft.durationMs),
    hintsUsed: Math.max(0, draft.hintsUsed),
    retries: Math.max(0, draft.retries),
    timestamp,
  };
}
