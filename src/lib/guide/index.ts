// GUIDE V12 — public barrel.
// One entry point for the intelligence engine behind the Guide experience.

export * from "./types";
export * from "./families";
export * from "./modalities";
export { understandIntent, intentFamily, extractTopics, EMOTION_TERMS } from "./intent";
export {
  selectExploration,
  rankSuggestions,
  YOGA_PATH_LABEL,
  type SelectionInput,
} from "./selector";
export { buildSessionPlan, planCarryLine, nextStepIndex } from "./plan";
export { extractInsights, insightProvenanceNote, type ExtractInput } from "./insights";
export { buildExplorationDirective, buildOpeningDirective, renderContextBlock, type DirectiveInput } from "./directive";
export { buildContextItems, toBundle, type ContextSources } from "./context";
export {
  selectMasterLens,
  buildPracticeBridge,
  masterChatContext,
  buildMasterDirective,
  programContextFromEnrollment,
  familyOfMaster,
  type GuideMasterLens,
  type GuidePracticeBridge,
  type GuideProgramContext,
  type MasterLensInput,
  type MasterLensSource,
} from "./masters";
export { legacyModeForModality } from "./modes";