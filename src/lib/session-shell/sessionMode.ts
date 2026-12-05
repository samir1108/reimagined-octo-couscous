/**
 * Session modes — one practice, a short sequence, or an open unfolding.
 *
 * `single` is the important one: a complete sitting may be exactly one
 * practice. The shell folds prologue, naming, seal and summary around it, so
 * "5 minutes, one thing" is a real session, not three steps in disguise.
 */

import type { SessionMode, SessionStep } from "./types";

export interface ModeLimits {
  min: number;
  max: number;
  /** How the reader sees it in the ask card. */
  label: string;
  hint: string;
}

export const MODE_LIMITS: Record<SessionMode, ModeLimits> = {
  single: { min: 1, max: 1, label: "One practice", hint: "A single thing, fully" },
  sequence: { min: 2, max: 7, label: "A sequence", hint: "A short arc" },
  open: { min: 1, max: 24, label: "Let it unfold", hint: "Longer, unforced" },
};

/** A plan's mode when the composer did not name one. */
export function deriveSessionMode(stepCount: number): SessionMode {
  if (stepCount <= 1) return "single";
  if (stepCount <= 7) return "sequence";
  return "open";
}

/** Trim to the mode's ceiling. Never invents steps. */
export function clampStepsToMode(steps: SessionStep[], mode: SessionMode): SessionStep[] {
  if (mode === "single") {
    // One practice should be the one the sitting hinges on, not whatever the
    // composer happened to place first.
    const keystone = steps.find((step) => step.keystone);
    return [keystone ?? steps[0]].filter(Boolean);
  }
  const { max } = MODE_LIMITS[mode];
  return steps.slice(0, max);
}

/** The accepted close window for a budget, in seconds. */
export function budgetWindow(budgetSeconds: number): { min: number; max: number } {
  const safe = Math.max(60, Math.round(budgetSeconds));
  return { min: Math.round(safe * 0.9), max: Math.round(safe * 1.1) };
}

export function planSeconds(steps: SessionStep[]): number {
  return steps.reduce((sum, step) => {
    const explicit = Number(step.durationSeconds) || 0;
    if (explicit > 0) return sum + explicit;
    return sum + Math.max(60, Math.round((Number(step.est_minutes) || 1) * 60));
  }, 0);
}

/** True when the sitting closes inside the promised window. */
export function fitsBudget(steps: SessionStep[], budgetSeconds: number): boolean {
  const actual = planSeconds(steps);
  const { min, max } = budgetWindow(budgetSeconds);
  return actual >= min && actual <= max;
}