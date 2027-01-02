import type { CinematicFramework, CinematicStepKind, ComposeContext } from "../types";

/** All scoring weights live here so tuning is one edit. */
export const COMPOSER_WEIGHTS = {
  moodFit: 4,
  slotFit: 3,
  moodTrend: 2,
  notRecent: 2,
  trainsKind: 2,
  usesTimeMax: 1,
  kindRepeat: -1,
  tooShort: -1,
  sameAsLast: -3,
  mostlySkippedLast: -2,
} as const;

export interface ScoreResult {
  score: number;
  reasons: string[];
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const RECENCY_WEIGHTS = [1, 0.6, 0.3] as const;

function kindTrainedWithinWeek(kind: CinematicStepKind, context: ComposeContext): boolean {
  const cutoff = context.now.getTime() - SEVEN_DAYS_MS;
  return context.recent.some((session) => {
    const at = new Date(session.completedAt).getTime();
    if (!Number.isFinite(at) || at < cutoff) return false;
    return (session.completedKinds ?? []).includes(kind);
  });
}

/** The first required step kind this framework offers that has no completion in the last 7 days. */
function untrainedKind(framework: CinematicFramework, context: ComposeContext): CinematicStepKind | null {
  for (const step of framework.steps) {
    if (step.optional) continue;
    if (!kindTrainedWithinWeek(step.kind, context)) return step.kind;
  }
  return null;
}

/** 1 for the last session, 0.6 for the one before, 0.3 for the third — 0 when absent. */
function recencyWeight(frameworkId: string, context: ComposeContext): number {
  const position = context.recent.slice(0, 3).findIndex((session) => session.frameworkId === frameworkId);
  if (position === -1) return 0;
  return RECENCY_WEIGHTS[position] ?? 0;
}

/**
 * Explainable deterministic scoring. Each positive signal contributes points
 * *and* a reason; negative signals contribute only points.
 */
export function scoreFramework(
  framework: CinematicFramework,
  context: ComposeContext,
  totalMinutes: number,
): ScoreResult {
  const reasons: string[] = [];
  let score = 0;

  if (context.mood && framework.fits.includes(context.mood)) {
    score += COMPOSER_WEIGHTS.moodFit;
    reasons.push(`fits feeling ${context.mood}`);
  }

  if (framework.slots.includes(context.slot)) {
    score += COMPOSER_WEIGHTS.slotFit;
    reasons.push(`suits your ${context.slot}`);
  }

  // Mood trend: this framework has steadied the user before.
  const steadiedBefore = context.recent.some(
    (session) =>
      session.frameworkId === framework.id &&
      session.moodBefore &&
      session.moodAfter === "steady" &&
      session.moodBefore !== "steady",
  );
  if (steadiedBefore) {
    score += COMPOSER_WEIGHTS.moodTrend;
    reasons.push("has steadied you before");
  }

  // Recency-weighted novelty: a full bonus only when absent from the last three.
  const weight = recencyWeight(framework.id, context);
  const recencyBonus = Math.round(COMPOSER_WEIGHTS.notRecent * (1 - weight) * 100) / 100;
  if (recencyBonus > 0) {
    score += recencyBonus;
    if (weight === 0) reasons.push("different from your recent sessions");
  }

  const kind = untrainedKind(framework, context);
  if (kind) {
    score += COMPOSER_WEIGHTS.trainsKind;
    reasons.push(`brings back ${kind}`);
  }

  if (context.minutesAvailable > 0 && totalMinutes > 0) {
    const ratio = Math.min(1, totalMinutes / context.minutesAvailable);
    const points = Math.round(ratio * COMPOSER_WEIGHTS.usesTimeMax * 100) / 100;
    if (points > 0) {
      score += points;
      reasons.push(`fits your ${context.minutesAvailable} minutes`);
    }
    if (ratio < 0.6) score += COMPOSER_WEIGHTS.tooShort;
  }

  // Kind diversity: avoid repeating the main kind of the last sitting.
  const firstRequiredKind = framework.steps.find((step) => !step.optional)?.kind;
  const lastCompletedKinds = context.recent[0]?.completedKinds ?? [];
  if (firstRequiredKind && lastCompletedKinds.includes(firstRequiredKind)) {
    score += COMPOSER_WEIGHTS.kindRepeat;
  }

  const last = context.recent[0];
  if (last && last.frameworkId === framework.id) {
    score += COMPOSER_WEIGHTS.sameAsLast;
    if (last.totalSteps > 0 && last.completedSteps / last.totalSteps < 0.5) {
      score += COMPOSER_WEIGHTS.mostlySkippedLast;
    }
  }

  return { score, reasons: reasons.slice(0, 3) };
}
