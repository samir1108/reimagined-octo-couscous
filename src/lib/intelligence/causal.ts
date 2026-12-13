/**
 * causal.ts — N-of-1 experiments, where a reader is their own subject.
 *
 * A correlation says two things happened together. A causal claim says one
 * *changed* the other, and that requires a design: a baseline measured before an
 * intervention, an intervention recorded while it runs, and an estimate that
 * states its own uncertainty rather than a single number dressed as fact.
 *
 * Every natural experiment is unblinded and small, so this module is built to be
 * *honest about its limits* rather than to produce impressive effects. It will
 * refuse to estimate from too little data, it names the confounders it cannot
 * control, and the sentence it produces says "encouraging pattern" when the
 * evidence supports exactly that and no more.
 */

export type ExperimentStatus = "proposed" | "running" | "closed";

export interface Experiment {
  id: string;
  /** The question, in the reader's words. */
  question: string;
  /** What is being tried. */
  intervention: string;
  /** What is being measured, and how it is scaled (e.g. 0–1, 1–10). */
  metric: string;
  metricScale: number;
  /** Measurements taken before the intervention. */
  baseline: number[];
  /** Measurements taken during the intervention. */
  exposure: number[];
  /** Things that could produce the effect without the intervention. */
  confounders: string[];
  status: ExperimentStatus;
  /** A natural experiment still needs the reader to agree to it. */
  consentGiven: boolean;
}

export interface EffectEstimate {
  /** intervention mean minus baseline mean. */
  effect: number;
  /** 95% interval on the effect. */
  low: number;
  high: number;
  baselineMean: number;
  exposureMean: number;
  nBaseline: number;
  nExposure: number;
  /** Whether the interval excludes zero. */
  clear: boolean;
  /** Whether there is enough data to say anything at all. */
  sufficient: boolean;
  /** What a surface may say. */
  sentence: string;
}

/** Measurements needed in *each* phase before an effect can be estimated. */
export const MIN_PHASE_SAMPLES = 3;

/** Standard error of the difference of two means (Welch). */
function standardError(baseline: number[], exposure: number[]): number {
  const varOf = (values: number[]): number => {
    if (values.length < 2) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1);
  };
  return Math.sqrt(varOf(baseline) / baseline.length + varOf(exposure) / exposure.length);
}

function mean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/** Estimate the effect of the intervention, with its uncertainty. */
export function estimateEffect(experiment: Experiment): EffectEstimate {
  const { baseline, exposure } = experiment;
  const baselineMean = round(mean(baseline), 3);
  const exposureMean = round(mean(exposure), 3);
  const sufficient = baseline.length >= MIN_PHASE_SAMPLES && exposure.length >= MIN_PHASE_SAMPLES;

  if (!sufficient) {
    return {
      effect: 0, low: 0, high: 0, baselineMean, exposureMean,
      nBaseline: baseline.length, nExposure: exposure.length,
      clear: false, sufficient: false,
      sentence: `Not enough comparable occasions yet — ${baseline.length} before, ${exposure.length} during, and ${MIN_PHASE_SAMPLES} of each are needed.`,
    };
  }

  const effect = exposureMean - baselineMean;
  const se = standardError(baseline, exposure);
  const margin = 1.96 * se;
  const low = round(effect - margin, 3);
  const high = round(effect + margin, 3);
  const clear = low > 0 || high < 0;

  return {
    effect: round(effect, 3),
    low,
    high,
    baselineMean,
    exposureMean,
    nBaseline: baseline.length,
    nExposure: exposure.length,
    clear,
    sufficient: true,
    sentence: sentenceFor(experiment, effect, low, high, clear),
  };
}

function sentenceFor(experiment: Experiment, effect: number, low: number, high: number, clear: boolean): string {
  const dir = effect < 0 ? "lower" : "higher";
  const base = `${experiment.metric} was ${Math.abs(round(effect, 2))} ${dir} during ${experiment.intervention}`;
  const range = `(95% interval ${low} to ${high})`;
  const verdict = clear
    ? `The interval does not cross zero, which is encouraging.`
    : `The interval crosses zero, so this is not yet a clear result.`;
  const caveat = experiment.confounders.length > 0
    ? ` It does not control for ${experiment.confounders.join(", ")}.`
    : "";
  return `${base} ${range}. ${verdict} This is a personal pattern, not proof.${caveat}`;
}

/** Record one measurement into the right phase. Returns a new experiment. */
export function recordMeasurement(
  experiment: Experiment,
  phase: "baseline" | "exposure",
  value: number,
): Experiment {
  const clamped = Math.max(0, Math.min(experiment.metricScale, value));
  return phase === "baseline"
    ? { ...experiment, baseline: [...experiment.baseline, clamped] }
    : { ...experiment, exposure: [...experiment.exposure, clamped] };
}

/** Whether an experiment may be started: consent, and a stated metric. */
export function canStart(experiment: Experiment): boolean {
  return experiment.consentGiven && experiment.metric.trim().length > 0 && experiment.intervention.trim().length > 0;
}

/** Whether the effect is strong enough to act on rather than merely notice. */
export function isActionable(estimate: EffectEstimate, minEffect = 0.15): boolean {
  return estimate.sufficient && estimate.clear && Math.abs(estimate.effect) >= minEffect;
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}