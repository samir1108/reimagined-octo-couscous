/**
 * stageMachine — the V3 sitting's scene state machine.
 *
 * One scene at a time: compose → overture → chapter → step → crossing → closing.
 * Pure and dependency-free so the flow can be tested without React.
 */

export type StagePhase =
  | "compose"
  | "compose_error"
  | "overture"
  | "chapter"
  | "step"
  | "crossing"
  | "closing";

export const COMPOSE_TIMEOUT_MS = 12000;
export const CHAPTER_MS = 2200;
export const CROSSING_MS = 1400;
export const HOLD_MS = 1600;

export type StageEvent =
  | { type: "READY" }
  | { type: "TIMEOUT" }
  | { type: "FAIL" }
  | { type: "RETRY" }
  | { type: "BEGIN" }
  | { type: "CHAPTER_DONE" }
  | { type: "STEP_SETTLED" }
  | { type: "CROSSING_DONE"; next: number | null }
  | { type: "FINISH" };

export function stageReducer(phase: StagePhase, event: StageEvent): StagePhase {
  switch (event.type) {
    case "READY":
      return phase === "compose" || phase === "compose_error" ? "overture" : phase;
    case "TIMEOUT":
    case "FAIL":
      return "compose_error";
    case "RETRY":
      return "compose";
    case "BEGIN":
      return "chapter";
    case "CHAPTER_DONE":
      return phase === "chapter" ? "step" : phase;
    case "STEP_SETTLED":
      return "crossing";
    case "CROSSING_DONE":
      return event.next == null ? "closing" : "chapter";
    case "FINISH":
      return "closing";
    default:
      return phase;
  }
}

export interface StageInput {
  ready: boolean;
  composeFailed?: boolean;
  isOverture: boolean;
  finished: boolean;
  cursor: number;
  totalSteps: number;
  activeStep: boolean;
  crossing: boolean;
  chapterDone: boolean;
}

/** Initial phase for a fresh mount or a resume after reload. */
export function stageFromInput(input: StageInput): StagePhase {
  if (input.finished) return "closing";
  if (!input.ready) return input.composeFailed ? "compose_error" : "compose";
  if (input.isOverture) return "overture";
  if (input.totalSteps > 0 && input.cursor >= input.totalSteps) return "closing";
  if (input.crossing) return "crossing";
  if (input.activeStep) return "step";
  if (input.chapterDone) return "step";
  return "chapter";
}

/**
 * Which pre-stage chrome is allowed for a phase. Exported so the shell and
 * the tests share one source of truth (V3 plan invariants I1–I3).
 */
export interface StageChrome {
  pageHeader: boolean;
  progressRail: boolean;
  chapterCard: boolean;
  orbStage: boolean;
  guideBubble: boolean;
}

export function chromeFor(phase: StagePhase): StageChrome {
  const bare = {
    pageHeader: false,
    progressRail: false,
    chapterCard: false,
    orbStage: false,
    guideBubble: false,
  };
  if (phase === "chapter") return { ...bare, chapterCard: true };
  return bare;
}
