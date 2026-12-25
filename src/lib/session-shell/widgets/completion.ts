/**
 * Engine completion — what finishes a step.
 *
 * A sitting used to declare this in one place (a set of engine names inside a
 * component body), which meant it could not be tested, could not be extended
 * without editing the component, and said nothing about *how* an engine
 * completes. This module is the inventory: every engine states its mode, and a
 * test asserts none is missing.
 *
 * Three modes, and the difference matters:
 *
 * - `clock`  — the elapsed time *is* the practice. A bell that rings on time
 *              is a complete sitting, and sealing early would be a lie.
 * - `gated`  — the reader confirms it is done. The practice has no internal
 *              completion signal the shell can see, so the seal is theirs.
 * - `own`    — the engine renders its own affordance and reports completion
 *              itself (kit molecules, chat, visualization, experiment).
 *
 * `requirement` is shown in the seal affordance where one exists, so a reader
 * can see what "done" means before they are asked for it.
 */

import type { WidgetEngine } from "./types";

export type CompletionMode = "clock" | "gated" | "own";

export interface EngineCompletion {
  mode: CompletionMode;
  /** What "done" means for this engine, in the reader's words. */
  requirement: string;
  /**
   * Seconds a gated engine must run before its seal unlocks. Prevents a
   * reader from opening a step and immediately sealing it, which would make
   * every sitting look identical to the telemetry.
   */
  minSeconds?: number;
}

export const ENGINE_COMPLETION: Record<WidgetEngine, EngineCompletion> = {
  /* ── clock: the time is the practice ─────────────────────────────────── */

  timer: {
    mode: "clock",
    requirement: "The bell ends this practice.",
  },
  breath: {
    mode: "clock",
    requirement: "The practice runs for its full length.",
  },
  breath_hold: {
    mode: "clock",
    requirement: "The rounds run to their end.",
  },
  audio: {
    mode: "clock",
    requirement: "The listening ends when the recording does.",
  },
  ambient: {
    mode: "clock",
    requirement: "The tone ends this practice.",
  },

  /* ── gated: the reader confirms ──────────────────────────────────────── */

  checklist: {
    mode: "gated",
    requirement: "Mark what is true, then seal.",
    minSeconds: 20,
  },
  rating: {
    mode: "gated",
    requirement: "Give one number, then seal.",
    minSeconds: 15,
  },
  inquiry: {
    mode: "gated",
    requirement: "Hold the question as long as you need, then seal.",
    minSeconds: 30,
  },
  reflection: {
    mode: "gated",
    requirement: "Write what is true, then seal.",
    minSeconds: 20,
  },
  emotion: {
    mode: "gated",
    requirement: "Name it, then seal.",
    minSeconds: 20,
  },
  intention: {
    mode: "gated",
    requirement: "Name one thing, then seal.",
    minSeconds: 20,
  },
  jap: {
    mode: "gated",
    requirement: "Seal when the repetitions feel finished.",
    minSeconds: 30,
  },
  body_map: {
    mode: "gated",
    requirement: "Mark the region, then seal.",
    minSeconds: 20,
  },

  /* ── own: the engine reports for itself ─────────────────────────────── */

  dialogue_video: {
    mode: "own",
    requirement: "The conversation reaches its own close, on camera or with presence on.",
  },
  walk: {
    mode: "own",
    requirement: "End the walk when it feels complete — distance and time are recorded.",
    minSeconds: 60,
  },

  selection: {
    mode: "own",
    requirement: "Choose at least one.",
  },
  writing: {
    mode: "own",
    requirement: "A few real characters.",
  },
  guided: {
    mode: "own",
    requirement: "Confirm the step.",
  },
  observation: {
    mode: "own",
    requirement: "Confirm the noticing.",
  },
  visualization: {
    mode: "own",
    requirement: "Continue after the image ends.",
  },
  experiment: {
    mode: "own",
    requirement: "Work the steps, then complete.",
  },
  chat: {
    mode: "own",
    requirement: "Close the conversation.",
  },
  custom: {
    mode: "own",
    requirement: "Finish the practice.",
  },
  v2: {
    mode: "own",
    requirement: "The practice completes itself when you mark it.",
  },
};

/** Every engine, so a new one cannot ship without a declared completion. */
export const ALL_ENGINES = Object.keys(ENGINE_COMPLETION) as WidgetEngine[];

/** Engines the shell must render a seal for. */
export const SEALABLE_ENGINES: WidgetEngine[] = ALL_ENGINES.filter(
  (engine) => ENGINE_COMPLETION[engine].mode === "gated",
);

/** True when this engine seals on the reader's confirmation. */
export function isSealable(engine: WidgetEngine): boolean {
  return ENGINE_COMPLETION[engine].mode === "gated";
}

/** True when the engine renders its own completion affordance. */
export function hasOwnCompletion(engine: WidgetEngine): boolean {
  return ENGINE_COMPLETION[engine].mode === "own";
}

/** Seconds before a gated seal unlocks. */
export function minSealSeconds(engine: WidgetEngine): number {
  return ENGINE_COMPLETION[engine].minSeconds ?? 0;
}

/** What "done" means, for tooltips and the seal affordance. */
export function completionRequirement(engine: WidgetEngine): string {
  return ENGINE_COMPLETION[engine].requirement;
}

/**
 * The quality signal a step reports when it seals, scaled to 0..1.
 *
 * Before this, telemetry recorded "completed" with no score, so a sitting the
 * reader sealed after thirty seconds of a four-minute practice looked exactly
 * like one they stayed with. Progress the engine already tracked now becomes
 * the score.
 */
export function qualityFromProgress(progress: number, length: number): number | undefined {
  if (!Number.isFinite(progress) || !Number.isFinite(length) || length <= 0) return undefined;
  const ratio = Math.max(0, Math.min(1, progress / length));
  // A step nobody engaged with is not a half-finished practice, it is a skipped
  // one wearing a completion badge.
  return ratio < 0.05 ? undefined : Math.round(ratio * 100) / 100;
}