/**
 * Experience state machine for the cinematic session flow.
 *
 * Pure typed reducer — no state library. Invalid events are ignored, so a
 * double tap can never advance two steps. The machine owns only the flow
 * phase and step pointer; widgets, timers and persistence stay outside.
 */

export type ExperiencePhase =
  | "idle"
  | "holding"
  | "composing"
  | "reveal"
  | "chapter"
  | "step"
  | "paused"
  | "completing"
  | "summary"
  | "error";

export type ExperienceEvent =
  | { type: "HOLD_START" }
  | { type: "HOLD_RELEASE" }
  | { type: "HOLD_COMPLETE" }
  | { type: "SESSION_READY"; totalSteps: number }
  | { type: "FAILED"; reason?: string }
  | { type: "ENTER" }
  | { type: "ANOTHER" }
  | { type: "BACK" }
  | { type: "CHAPTER_DONE" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "COMPLETE" }
  | { type: "SKIP" }
  | { type: "END" }
  | { type: "SAVED" }
  | { type: "SAVE_FAILED" }
  | { type: "RETRY" }
  | { type: "RETURN" }
  | { type: "RESTORE"; stepIndex: number; totalSteps: number; phase?: "chapter" | "step" }
  | { type: "RESET" };

export interface ExperienceState {
  phase: ExperiencePhase;
  /** Index of the step currently being shown/chaptered. */
  stepIndex: number;
  totalSteps: number;
  /** True when the completion screen is showing a "not saved yet" notice. */
  saveFailed: boolean;
  error: string | null;
}

export function createInitialExperienceState(totalSteps = 0): ExperienceState {
  return { phase: "idle", stepIndex: 0, totalSteps, saveFailed: false, error: null };
}

const freeze = (state: ExperienceState): ExperienceState => state;

/** Advance to the next step's chapter card, or to completion when done. */
function advanceStep(state: ExperienceState): ExperienceState {
  if (state.stepIndex + 1 < state.totalSteps) {
    return { ...state, phase: "chapter", stepIndex: state.stepIndex + 1 };
  }
  return { ...state, phase: "completing", saveFailed: false };
}

export function experienceReducer(state: ExperienceState, event: ExperienceEvent): ExperienceState {
  if (event.type === "RESET") return createInitialExperienceState(0);

  switch (state.phase) {
    case "idle":
      if (event.type === "HOLD_START") return { ...state, phase: "holding", error: null };
      if (event.type === "RESTORE") {
        const totalSteps = Math.max(0, Math.floor(event.totalSteps));
        if (totalSteps === 0) return freeze(state);
        const stepIndex = Math.max(0, Math.min(totalSteps - 1, Math.floor(event.stepIndex)));
        return {
          ...state,
          phase: event.phase ?? "chapter",
          stepIndex,
          totalSteps,
          saveFailed: false,
          error: null,
        };
      }
      return freeze(state);

    case "holding":
      if (event.type === "HOLD_RELEASE") return { ...state, phase: "idle" };
      if (event.type === "HOLD_COMPLETE") return { ...state, phase: "composing" };
      return freeze(state);

    case "composing":
      if (event.type === "SESSION_READY") {
        return {
          ...state,
          phase: "reveal",
          stepIndex: 0,
          totalSteps: Math.max(0, Math.floor(event.totalSteps)),
          error: null,
        };
      }
      if (event.type === "FAILED") return { ...state, phase: "error", error: event.reason ?? "Could not compose a session" };
      if (event.type === "RESET") return createInitialExperienceState(0);
      return freeze(state);

    case "reveal":
      if (event.type === "ENTER") {
        // First step shows its chapter card before the widget runs.
        return { ...state, phase: state.totalSteps > 0 ? "chapter" : "completing", stepIndex: 0 };
      }
      if (event.type === "ANOTHER") return { ...state, phase: "composing" };
      if (event.type === "BACK") return { ...state, phase: "idle" };
      return freeze(state);

    case "chapter":
      if (event.type === "CHAPTER_DONE") return { ...state, phase: "step" };
      return freeze(state);

    case "step":
      if (event.type === "PAUSE") return { ...state, phase: "paused" };
      if (event.type === "END") return { ...state, phase: "completing", saveFailed: false };
      if (event.type === "COMPLETE" || event.type === "SKIP") return advanceStep(state);
      return freeze(state);

    case "paused":
      if (event.type === "RESUME") return { ...state, phase: "step" };
      if (event.type === "END") return { ...state, phase: "completing", saveFailed: false };
      if (event.type === "SKIP") return advanceStep(state);
      return freeze(state);

    case "completing":
      if (event.type === "SAVED") return { ...state, phase: "summary", saveFailed: false };
      if (event.type === "SAVE_FAILED") return { ...state, phase: "summary", saveFailed: true };
      return freeze(state);

    case "summary":
      if (event.type === "RETURN") return createInitialExperienceState(0);
      return freeze(state);

    case "error":
      if (event.type === "RETRY") return { ...state, phase: "composing", error: null };
      if (event.type === "BACK") return createInitialExperienceState(0);
      return freeze(state);

    default:
      return freeze(state);
  }
}

export const ORB_STATE_BY_PHASE: Record<ExperiencePhase, "idle" | "holding" | "composing" | "reveal" | "chapter" | "step-stillness" | "summary"> = {
  idle: "idle",
  holding: "holding",
  composing: "composing",
  reveal: "reveal",
  chapter: "chapter",
  step: "step-stillness",
  paused: "step-stillness",
  completing: "summary",
  summary: "summary",
  error: "idle",
};
