import { domainProgression, allDomainProgressions, type DomainProgression } from "./progression";
import { getUniversePracticeById } from "./library";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeSpec,
} from "./types";

export type EnergyState = "low" | "medium" | "high";
export type SessionMode = "guided" | "interactive" | "independent";
export type DifficultyHint = "start" | "repeat" | "stay" | "stretch";

export type SelectionReason =
  | "explicit"
  | "continue"
  | "due-review"
  | "chosen-domain"
  | "weakest-domain"
  | "foundation";

export const SESSION_STAGES = [
  { id: "arrival", label: "Arrival" },
  { id: "understand", label: "Understand" },
  { id: "experience", label: "Experience" },
  { id: "observe", label: "Observe" },
  { id: "integrate", label: "Integrate" },
  { id: "complete", label: "Complete" },
] as const;

export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export function reviewIntervalDays(attempts: number): number {
  const index = Math.min(REVIEW_INTERVAL_DAYS.length - 1, Math.max(0, attempts - 1));
  return REVIEW_INTERVAL_DAYS[index];
}

export function isDueForReview(entry: PracticeEvidenceEntryV3, now: Date = new Date()): boolean {
  const last = Date.parse(entry.completedAt);
  if (!Number.isFinite(last)) return false;
  const intervalMs = reviewIntervalDays(entry.attempts) * 24 * 60 * 60 * 1000;
  return now.getTime() - last >= intervalMs;
}

export function dueReviewEntries(
  evidence: PracticeEvidenceV3,
  now: Date = new Date(),
): { entry: PracticeEvidenceEntryV3; overdueMs: number }[] {
  const due: { entry: PracticeEvidenceEntryV3; overdueMs: number }[] = [];
  for (const entry of Object.values(evidence.entries)) {
    if (!getUniversePracticeById(entry.practiceId)) continue;
    if (!isDueForReview(entry, now)) continue;
    const intervalMs = reviewIntervalDays(entry.attempts) * 24 * 60 * 60 * 1000;
    const overdueMs = now.getTime() - (Date.parse(entry.completedAt) + intervalMs);
    due.push({ entry, overdueMs });
  }
  return due.sort(
    (a, b) => b.overdueMs - a.overdueMs || a.entry.practiceId.localeCompare(b.entry.practiceId),
  );
}

export interface AdaptationOptions {
  energy?: EnergyState;
  availableMinutes?: number;
}

export interface SessionAdaptation {
  mode: SessionMode;
  minutes: number;
  durationSec: number;
  short: boolean;
  attempts: number;
  energy: EnergyState;
  difficultyHint: DifficultyHint;
  reason: string;
}

export function adaptPractice(
  practice: PracticeSpec,
  entry: PracticeEvidenceEntryV3 | undefined,
  options: AdaptationOptions = {},
): SessionAdaptation {
  const attempts = entry?.attempts ?? 0;
  const confidence = entry?.confidence ?? 0;
  const energy = options.energy ?? "medium";
  const plannedMinutes = Math.max(1, Math.round(practice.durationSec / 60));
  const short =
    energy === "low" || (options.availableMinutes !== undefined && options.availableMinutes <= 2);

  let minutes = plannedMinutes;
  if (energy === "low") minutes = Math.min(2, plannedMinutes);
  if (attempts > 0 && confidence < 5) {
    minutes = Math.min(minutes, Math.max(1, Math.round(plannedMinutes * 0.6)));
  }
  if (options.availableMinutes !== undefined) {
    minutes = Math.min(minutes, Math.max(1, Math.round(options.availableMinutes)));
  }
  minutes = Math.max(1, minutes);

  const mode: SessionMode =
    attempts === 0 ? "guided" : attempts >= 2 && confidence >= 7 ? "independent" : "interactive";
  const difficultyHint: DifficultyHint =
    attempts === 0 ? "start" : confidence < 5 ? "repeat" : confidence < 8 ? "stay" : "stretch";

  const reason =
    difficultyHint === "start"
      ? `First time with "${practice.name}" - a guided session.`
      : difficultyHint === "repeat"
        ? `Confidence was low last time - a shorter repeat of "${practice.name}".`
        : difficultyHint === "stretch"
          ? `Your confidence is high - you can take "${practice.name}" more independently.`
          : `Returning to "${practice.name}" to deepen it.`;

  return {
    mode,
    minutes,
    durationSec: minutes * 60,
    short,
    attempts,
    energy,
    difficultyHint,
    reason,
  };
}

export interface AdaptiveOptions extends AdaptationOptions {
  now?: Date;
  practiceId?: string;
  continuePracticeId?: string | null;
  domainId?: string;
}

export interface AdaptiveSession {
  practice: PracticeSpec;
  reason: SelectionReason;
  why: string;
  adaptation: SessionAdaptation;
  stages: typeof SESSION_STAGES;
  instructions: string[];
  inputs: string[];
  outputs: string[];
  nextLevelUnlockHint: string | null;
}

function buildSession(
  practice: PracticeSpec,
  reason: SelectionReason,
  why: string,
  evidence: PracticeEvidenceV3,
  options: AdaptiveOptions,
): AdaptiveSession {
  const progression = domainProgression(practice.domainId, evidence);
  const adaptation = adaptPractice(practice, evidence.entries[practice.id], options);
  return {
    practice,
    reason,
    why,
    adaptation,
    stages: SESSION_STAGES,
    instructions: practice.instructions,
    inputs: practice.inputs,
    outputs: practice.outputs,
    nextLevelUnlockHint: progression?.nextLevelUnlockHint ?? null,
  };
}

const FOUNDATION_ORDER = [
  "observation",
  "breath-awareness",
  "present-moment-awareness",
  "body-awareness",
  "gratitude",
  "discipline",
];

function pickWeakest(progressions: DomainProgression[]): DomainProgression | null {
  const candidates = progressions.filter((progression) => progression.nextPractice);
  if (candidates.length === 0) return null;
  const started = candidates.filter((progression) => progression.completed > 0);
  if (started.length === 0) {
    for (const foundationId of FOUNDATION_ORDER) {
      const match = candidates.find((progression) => progression.domainId === foundationId);
      if (match) return match;
    }
    return candidates[0];
  }
  let weakest = started[0];
  for (const progression of started) {
    if (progression.percent < weakest.percent) weakest = progression;
  }
  return weakest;
}

export function selectPractice(
  evidence: PracticeEvidenceV3,
  options: AdaptiveOptions = {},
): AdaptiveSession | null {
  const now = options.now ?? new Date();
  const energy = options.energy ?? "medium";

  if (options.practiceId) {
    const explicit = getUniversePracticeById(options.practiceId);
    if (explicit) {
      return buildSession(explicit, "explicit", "You chose this practice.", evidence, { ...options, energy });
    }
  }

  if (options.continuePracticeId) {
    const continuing = getUniversePracticeById(options.continuePracticeId);
    if (continuing) {
      return buildSession(continuing, "continue", "Continue where you left off.", evidence, { ...options, energy });
    }
  }

  if (!options.domainId) {
    const due = dueReviewEntries(evidence, now);
    if (due.length > 0) {
      const spec = getUniversePracticeById(due[0].entry.practiceId);
      if (spec) {
        return buildSession(spec, "due-review", `Review due for "${spec.name}".`, evidence, { ...options, energy });
      }
    }
  }

  if (options.domainId) {
    const progression = domainProgression(options.domainId, evidence);
    if (progression?.nextPractice) {
      return buildSession(
        progression.nextPractice,
        "chosen-domain",
        `Continue ${progression.domainName} at ${progression.currentLevel}.`,
        evidence,
        { ...options, energy },
      );
    }
  }

  const progressions = allDomainProgressions(evidence);
  const weakest = pickWeakest(progressions);
  if (weakest?.nextPractice) {
    const hasStarted = progressions.some((progression) => progression.completed > 0);
    return buildSession(
      weakest.nextPractice,
      hasStarted ? "weakest-domain" : "foundation",
      hasStarted
        ? `Your ${weakest.domainName} practice is the next growth edge.`
        : "Start with a foundation practice.",
      evidence,
      { ...options, energy },
    );
  }

  return null;
}

export function buildSessionBlueprint(
  evidence: PracticeEvidenceV3,
  options: AdaptiveOptions = {},
): AdaptiveSession | null {
  return selectPractice(evidence, options);
}
