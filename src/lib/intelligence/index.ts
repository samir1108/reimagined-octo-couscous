/**
 * The intelligence layer — the Personal Twin and the engines around it.
 *
 * Phase 0  ingestion, canonical model, Twin
 * Phase 2  energy
 * Phase 3  observation (ten capabilities)
 * Phase 4  V-Level history, H-Level breadth
 * Phase 5  life patterns (avoidance, triggers, purpose)
 * Phase 6  practice (mastery, readiness, regression)
 * Phase 7  knowledge graph (empirical / construct / tradition)
 * Phase 8  prediction (forecasts, scored)
 * Phase 9  causal (N-of-1 experiments)
 * Phase 10 discovery (emergent patterns)
 * Phase 11 meta (engine reliability, contradictions)
 * Phase 12 multimodal (fusion, missingness)
 *
 * The one rule that runs through all of it: never confuse what the reader
 * reported, what the model inferred, and what the statistics estimated.
 */

export * from "./signals";
export * from "./ingest";
export * from "./frameworkMap";
export * from "./assessmentIngest";
export * from "./latentVars";
export * from "./healthIngest";
export * from "./patternGraph";
export * from "./voiceIngest";
export * from "./humanSignal";
export * from "./journalIngest";
export * from "./ontology";
export * from "./dimensionKeys";
export * from "./twin";
export * from "./decision";
export * from "./impactBridge";
export * from "./vlevelRecord";
export * from "./recordVLevel";
export * from "./witnessSessions";
export * from "./energyModel";
export * from "./observationModel";
export * from "./hLevel";
export * from "./lifePatterns";
export * from "./practice";
export * from "./knowledge";
export * from "./prediction";
export {
  MIN_PHASE_SAMPLES,
  estimateEffect,
  recordMeasurement,
  canStart,
} from "./causal";
export type { ExperimentStatus, Experiment, EffectEstimate } from "./causal";
// `causal.isActionable` (n-of-1 effect) and `ingest.isActionable` (signal
// readiness) share a name but not a meaning; keep both, disambiguated.
export { isActionable as causalIsActionable } from "./causal";
export * from "./discovery";
export * from "./meta";
export {
  EXPECTED_MODALITIES,
  fuse,
  modalityCanSpeak,
  permitted,
  fuseSummary,
} from "./multimodal";
export type { ModalObservation, FusedEstimate } from "./multimodal";
// `multimodal.Modality` (text/voice/sensor) and `signals.Modality` (the
// reported sense) also collide; alias the fused one.
export type { Modality as ModalModality } from "./multimodal";