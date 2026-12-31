/**
 * experimentEngine.ts — N-of-1 causal experiments + forecast calibration (F18).
 *
 * Wraps the tested `causal.ts` and `prediction.ts` into one workflow:
 * propose a question → alternating baseline/exposure blocks → estimate the
 * effect with an honest interval → say what it may and may not claim.
 *
 * Never claims cause from a single phase or without an actionable interval.
 */
import {
  canStart,
  estimateEffect,
  isActionable,
  recordMeasurement,
  type EffectEstimate,
  type Experiment,
} from "./causal";
import {
  forecastReliability,
  intervalsAreHonest,
  predictionSummary,
  type ForecastReliability,
  type ScoredForecast,
} from "./prediction";

/** Days per phase block in the alternating design. */
export const PHASE_BLOCK_DAYS = 3;

export interface ProposeExperimentInput {
  id: string;
  question: string;
  intervention: string;
  metric: string;
  metricScale?: number;
  confounders?: string[];
  consentGiven?: boolean;
}

export function proposeExperiment(input: ProposeExperimentInput): Experiment {
  return {
    id: input.id,
    question: input.question,
    intervention: input.intervention,
    metric: input.metric,
    metricScale: input.metricScale ?? 1,
    baseline: [],
    exposure: [],
    confounders: input.confounders ?? [],
    status: "proposed",
    consentGiven: Boolean(input.consentGiven),
  };
}

/** Start only when consent + a stated metric/intervention (canStart). */
export function startExperiment(experiment: Experiment): { experiment: Experiment; started: boolean } {
  if (!canStart(experiment)) return { experiment, started: false };
  return { experiment: { ...experiment, status: "running" }, started: true };
}

/** Deterministic alternating blocks: baseline → exposure → baseline → … */
export function phaseForDay(dayIndex: number, blockDays: number = PHASE_BLOCK_DAYS): "baseline" | "exposure" {
  const block = Math.floor(Math.max(0, dayIndex) / Math.max(1, blockDays));
  return block % 2 === 0 ? "baseline" : "exposure";
}

/** Record one day's measurement into whichever phase the design assigns. */
export function recordExperimentDay(experiment: Experiment, dayIndex: number, value: number): Experiment {
  return recordMeasurement(experiment, phaseForDay(dayIndex), value);
}

export interface ExperimentVerdict {
  estimate: EffectEstimate;
  actionable: boolean;
  /** What the surface may say. */
  sentence: string;
  /** What it must not claim. */
  caveat: string;
}

/** Evaluate the effect; only `actionable` results deserve an action. */
export function evaluateExperiment(experiment: Experiment): ExperimentVerdict {
  const estimate = estimateEffect(experiment);
  const actionable = isActionable(estimate);
  let caveat: string;
  if (!estimate.sufficient) {
    caveat = "Not enough observations in each phase yet — this is not a result.";
  } else if (!estimate.clear) {
    caveat = "The interval crosses zero — this is not yet a clear effect.";
  } else if (!actionable) {
    caveat = "The effect is small — worth noticing, not worth acting on.";
  } else if (experiment.confounders.length > 0) {
    caveat = `Personal pattern, not proof — uncontrolled: ${experiment.confounders.join(", ")}.`;
  } else {
    caveat = "Personal pattern, not proof — keep observing.";
  }
  return { estimate, actionable, sentence: estimate.sentence, caveat };
}

export interface PredictionCalibration {
  reliability: ForecastReliability;
  honest: boolean;
  summary: string;
}

/** How trustworthy the forecasts are (coverage + width, never coverage alone). */
export function predictionCalibration(scores: ScoredForecast[]): PredictionCalibration {
  const reliability = forecastReliability(scores);
  return {
    reliability,
    honest: intervalsAreHonest(reliability),
    summary: predictionSummary(reliability),
  };
}
