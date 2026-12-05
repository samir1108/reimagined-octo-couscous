/**
 * The session brain — public surface.
 *
 * `composeSessionDraft` builds a whole sitting locally: shape, engines,
 * widgets, copy, and a duration that fits the reader's time. The server
 * composer only rewrites copy inside it.
 */

export type {
  SessionDraft,
  SessionInput,
  SlotContext,
  SlotRole,
  StepDraft,
  StepEngine,
  StepEngineId,
} from "./types";

export { composeSessionDraft, describeDraft, sizeSteps } from "./architect";
export { ARC_ROLE_WEIGHTS, ARCS, arcForInput, arcForIntent, arcFromPhases, expandArc, getArc, roleForPhase } from "./arcs";
export { ENGINE_IDS, STEP_ENGINES, allEngineWidgetIds, enginesFor, getEngine } from "./engines";
export { hashSeed, pick, pickFresh, seedString } from "./seededRandom";
export { draftIsValid, validateDraft } from "./validator";
export type { DraftIssue, DraftValidation } from "./validator";