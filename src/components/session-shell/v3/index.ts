export { StepStageV3, type StepStageV3Props } from "./StepStageV3";
export { FilmStrip, type FilmStripProps } from "./FilmStrip";
export { PathFrames, type PathFramesProps } from "./PathFrames";
export { HoldToSeal, type HoldToSealProps } from "./HoldToSeal";
export { ComposeScene, type ComposeSceneProps } from "./ComposeScene";
export { CrossingBeat, type CrossingBeatProps } from "./CrossingBeat";
export { ClosingScene, type ClosingSceneProps } from "./ClosingScene";
export { buildClosingCredits, type ClosingCredit } from "./credits";
export { stageTone, auraKeyForFamily, transitionForKind, LEGACY_FAMILY_AURA, KIND_TRANSITION } from "./stageTone";
export {
  stageReducer,
  stageFromInput,
  chromeFor,
  COMPOSE_TIMEOUT_MS,
  CHAPTER_MS,
  CROSSING_MS,
  HOLD_MS,
  type StagePhase,
  type StageEvent,
  type StageInput,
  type StageChrome,
} from "./stageMachine";
