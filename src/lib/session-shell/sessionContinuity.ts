/**
 * sessionContinuity.ts — resumable sittings + mid-session adaptation (F21).
 *
 * The plan is persisted at step boundaries (localStorage), so closing and
 * reopening resumes exactly at the current step. Adaptation can only soften
 * the *remaining* steps — never change the count, never touch completed steps,
 * never weaken safety.
 */
import type { SessionPlan } from "./types";

export interface ResumeCursor {
  sessionId: string;
  planId: string;
  stepIndex: number;
  elapsedSeconds: number;
  savedAt: string;
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): KeyValueStorage | null {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    /* unavailable */
  }
  return null;
}

export function resumeKey(userId: string, sessionId: string): string {
  return `sat.resume.v1.${userId}.${sessionId}`;
}

export function saveResumeCursor(
  userId: string,
  sessionId: string,
  cursor: Omit<ResumeCursor, "sessionId" | "savedAt"> & { savedAt?: string },
  storage: KeyValueStorage | null = defaultStorage(),
): boolean {
  if (!storage || !userId || !sessionId) return false;
  try {
    const full: ResumeCursor = {
      sessionId,
      planId: cursor.planId,
      stepIndex: Math.max(0, Math.round(cursor.stepIndex)),
      elapsedSeconds: Math.max(0, Math.round(cursor.elapsedSeconds)),
      savedAt: cursor.savedAt ?? new Date().toISOString(),
    };
    storage.setItem(resumeKey(userId, sessionId), JSON.stringify(full));
    return true;
  } catch {
    return false;
  }
}

export function loadResumeCursor(
  userId: string,
  sessionId: string,
  storage: KeyValueStorage | null = defaultStorage(),
): ResumeCursor | null {
  if (!storage || !userId || !sessionId) return null;
  try {
    const raw = storage.getItem(resumeKey(userId, sessionId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ResumeCursor> | null;
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.stepIndex !== "number" || parsed.stepIndex < 0) return null;
    return {
      sessionId,
      planId: String(parsed.planId ?? ""),
      stepIndex: Math.floor(parsed.stepIndex),
      elapsedSeconds: Number(parsed.elapsedSeconds) || 0,
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
    };
  } catch {
    return null;
  }
}

export function clearResumeCursor(
  userId: string,
  sessionId: string,
  storage: KeyValueStorage | null = defaultStorage(),
): void {
  if (!storage || !userId || !sessionId) return;
  try {
    storage.removeItem(resumeKey(userId, sessionId));
  } catch {
    /* best-effort */
  }
}

// ── Mid-session adaptation ───────────────────────────────────────────────────

export interface AdaptationSignals {
  /** Index of the next step the reader will run. */
  stepIndex: number;
  energy?: "low" | "medium" | "high" | null;
  strongReflection?: boolean;
  skippedCount?: number;
}

export interface AdaptationResult {
  plan: SessionPlan;
  changed: boolean;
  reasons: string[];
}

/**
 * Adapt only the remaining steps (index ≥ stepIndex) from live signals.
 * - low energy  → soften the remaining steps' intensity to 1
 * - strong reflection → slow the closing step (append a note)
 * - repeated skips → mark later non-keystone steps optional
 * Never adds/removes steps and never touches completed steps.
 */
export function adaptRemainingSteps(plan: SessionPlan, signals: AdaptationSignals): AdaptationResult {
  if (!plan || !Array.isArray(plan.steps) || plan.steps.length === 0) {
    return { plan, changed: false, reasons: [] };
  }
  const start = Math.max(0, Math.min(plan.steps.length - 1, Math.round(signals.stepIndex)));
  const steps = plan.steps.map((s) => ({ ...s, params: { ...(s.params ?? {}) } }));
  const reasons: string[] = [];
  let changed = false;

  if (signals.energy === "low") {
    for (let i = start; i < steps.length; i += 1) {
      const p = steps[i].params as Record<string, unknown>;
      if (typeof p.intensity === "number" && p.intensity > 1) {
        p.intensity = 1;
        changed = true;
      }
    }
    if (changed) reasons.push("low energy → remaining steps softened to intensity 1");
  }

  if (signals.strongReflection) {
    const last = steps[steps.length - 1];
    last.whyForYou = `${last.whyForYou ?? ""} Take your time with this.`.trim().slice(0, 200);
    changed = true;
    reasons.push("strong reflection → closing step slowed");
  }

  if ((signals.skippedCount ?? 0) >= 2) {
    for (let i = start; i < steps.length; i += 1) {
      if (!steps[i].keystone && !steps[i].optional) {
        steps[i].optional = true;
        changed = true;
      }
    }
    if (changed) reasons.push("repeated skips → later non-keystone steps marked optional");
  }

  return {
    plan: changed ? { ...plan, steps } : plan,
    changed,
    reasons,
  };
}
