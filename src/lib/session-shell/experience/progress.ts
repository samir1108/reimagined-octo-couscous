import { resumeStatus } from "./resume";
import type { ComposedSession, Mood, StepResult } from "./types";

const PROGRESS_KEY = "cinematic-experience-progress";

export interface ExperienceProgress {
  session: ComposedSession;
  /** Step the user was about to do / was doing. */
  stepIndex: number;
  results: StepResult[];
  activeSeconds: number;
  moodBefore?: Mood | null;
  savedAt: number;
}

export interface ProgressRead {
  snapshot: ExperienceProgress | null;
  /** True when a snapshot existed but is older than the resume window. */
  expired: boolean;
}

function readRaw(): ExperienceProgress | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExperienceProgress;
    if (!parsed || typeof parsed !== "object" || !parsed.session) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeRaw(value: ExperienceProgress | null): void {
  try {
    if (typeof window === "undefined") return;
    if (value === null) window.localStorage.removeItem(PROGRESS_KEY);
    else window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(value));
  } catch {
    /* storage may be blocked */
  }
}

export function saveExperienceProgress(progress: Omit<ExperienceProgress, "savedAt"> & { savedAt?: number }): void {
  writeRaw({ ...progress, savedAt: progress.savedAt ?? Date.now() });
}

export function clearExperienceProgress(): void {
  writeRaw(null);
}

/**
 * Reads the saved sitting if it is still inside the 30-minute resume window.
 * An older snapshot is reported as `expired` so the caller can mark the
 * session as left, but it is not offered for resume.
 */
export function readExperienceProgress(now: number = Date.now()): ProgressRead {
  const raw = readRaw();
  if (!raw) return { snapshot: null, expired: false };
  if (!Number.isFinite(raw.savedAt)) return { snapshot: null, expired: true };
  if (resumeStatus(raw.savedAt, now) === "resume") return { snapshot: raw, expired: false };
  return { snapshot: null, expired: true };
}

/** Removes and returns an expired snapshot (for marking the session `left`). */
export function takeExpiredProgress(now: number = Date.now()): ExperienceProgress | null {
  const { snapshot, expired } = readExperienceProgress(now);
  if (snapshot || !expired) return null;
  const raw = readRaw();
  clearExperienceProgress();
  return raw;
}

/** Records one step result on a progress object (immutably, replacing by index). */
export function withStepResult(
  progress: ExperienceProgress,
  result: StepResult,
  nextStepIndex: number,
): ExperienceProgress {
  const results = progress.results.filter((item) => item.index !== result.index);
  results.push(result);
  results.sort((a, b) => a.index - b.index);
  return {
    ...progress,
    results,
    stepIndex: Math.max(0, nextStepIndex),
    activeSeconds: progress.activeSeconds + Math.max(0, result.activeSeconds),
    savedAt: Date.now(),
  };
}
