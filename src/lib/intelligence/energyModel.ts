/**
 * energyModel.ts — energy as a measured latent, not a discarded button.
 *
 * The reader taps low/medium/high once, before a sitting. That reading has been
 * thrown away ever since: it shapes the sitting it was given and nothing else,
 * so the app cannot say anything about a reader's energy over a month, cannot
 * tell whether mornings are worse than evenings, and cannot forecast.
 *
 * This model does three things with the same three-button input:
 *
 *   1. Treats each tap as a noisy observation of a continuous latent, through an
 *      ordered probit — because "medium" from someone whose range is narrow is
 *      not the same absolute level as "medium" from someone whose range is wide.
 *   2. Tracks the reader's own baseline, so the same tap means the same thing
 *      each time *for that reader*.
 *   3. Fits a circadian term, so the model can say "your energy at 21h reads
 *      0.2 lower than your 09h average" rather than a single flat number.
 *
 * The forecast is only emitted once there is enough evidence to support it —
 * a model with six readings must not produce a curve.
 */

/** What the reader tapped, or what a journal implies. */
export type EnergyReport = "low" | "medium" | "high";

/** A single dated reading. */
export interface EnergyObservation {
  report: EnergyReport;
  /** Local hour, 0–23. */
  hour: number;
  /** ISO timestamp. */
  observedAt: string;
  /** How much this reading is trusted; a journal line is weaker than a tap. */
  weight?: number;
}

export interface EnergyState {
  /** Continuous latent, 0–1. */
  level: number;
  /** Uncertainty on `level`. */
  sd: number;
  /** Reader-specific thresholds: where "low" ends and "medium" begins. */
  cutLow: number;
  cutHigh: number;
  observations: number;
  /** Circadian coefficients, fitted once enough dated readings exist. */
  circadian: { amplitude: number; phase: number; base: number };
  lastUpdated: string;
}

export const EMPTY_ENERGY: EnergyState = {
  level: 0.5,
  sd: 0.3,
  cutLow: 1 / 3,
  cutHigh: 2 / 3,
  observations: 0,
  circadian: { amplitude: 0, phase: 9, base: 0.5 },
  lastUpdated: "",
};

/**
 * Ordered probit: given a latent level, the probability the reader chose each
 * report. The cut points are thresholds on the latent, so "low" is the mass
 * below the first cut and "high" is the mass above the second.
 */
export function reportProbabilities(x: number, cutLow: number, cutHigh: number): Record<EnergyReport, number> {
  const level = Math.max(0.001, Math.min(0.999, x));
  const belowLow = normalCdf(cutLow, level, 0.2);
  const belowHigh = normalCdf(cutHigh, level, 0.2);
  return {
    low: belowLow,
    high: 1 - belowHigh,
    // The middle band is the mass between the two cuts.
    medium: Math.max(0, belowHigh - belowLow),
  };
}

/**
 * The most likely latent given a report, under the reader's own cut points.
 *
 * This is the inverse step: from what they said, to what it implies. The three
 * readings are placed at the midpoints of the bands their cuts define, so a
 * reader whose cuts are wide and a reader whose cuts are narrow get genuinely
 * different implied levels for the same word — which is the whole point of
 * keeping the cuts reader-specific.
 */
export function impliedLevel(report: EnergyReport, cutLow: number, cutHigh: number): number {
  const lowMid = cutLow * 0.5;
  const highMid = cutHigh + (1 - cutHigh) * 0.5;
  switch (report) {
    case "low":
      return clamp(lowMid, 0.05, 0.45);
    case "high":
      return clamp(highMid, 0.55, 0.95);
    default:
      return (cutLow + cutHigh) / 2;
  }
}

/**
 * Fold one reading in.
 *
 * The cut points move so they stay reader-specific: a reader who only ever taps
 * "medium" should not have that label pinned to 0.5 forever, it should drift
 * toward wherever their actual centre of gravity is.
 */
export function observeEnergy(state: EnergyState, observation: EnergyObservation): EnergyState {
  const weight = clamp01(observation.weight ?? 1);
  const implied = impliedLevel(observation.report, state.cutLow, state.cutHigh);

  const n = state.observations + weight;
  const denominator = state.observations + weight;
  const level = (state.level * state.observations + implied * weight) / denominator;
  const sd = Math.max(0.05, state.sd * Math.sqrt(1 / (1 + state.observations * weight)));

  // Pull the reader's own thresholds toward their answers: if they say "high",
  // their notion of high is wherever they are now.
  const drift = 0.1 * weight;
  const cutLow = clamp(state.cutLow + (level < state.cutLow ? -drift : drift), 0.2, 0.45);
  const cutHigh = clamp(state.cutHigh + (level > state.cutHigh ? drift : -drift), 0.55, 0.8);

  return {
    level,
    sd,
    cutLow,
    cutHigh,
    observations: n,
    circadian: state.circadian,
    lastUpdated: observation.observedAt,
  };
}

/** Observations per hour bucket, for the circadian fit. */
export function bucketByHour(observations: EnergyObservation[], bucketHours = 3): Record<number, number[]> {
  const buckets: Record<number, number[]> = {};
  for (const observation of observations) {
    const bucket = Math.floor(observation.hour / bucketHours) * bucketHours;
    (buckets[bucket] ??= []).push(observation.hour);
  }
  return buckets;
}

/**
 * Fit a single-harmonic circadian term to dated readings.
 *
 * Returns the state unchanged when there is not enough evidence: a curve
 * fitted to four readings is decoration, and decoration in a model that will
 * later be used to advise is worse than no curve at all.
 */
export function fitCircadian(state: EnergyState, observations: EnergyObservation[]): EnergyState {
  if (observations.length < 8) return state;

  const byHour: Record<number, number[]> = {};
  for (const observation of observations) {
    (byHour[observation.hour] ??= []).push(impliedLevel(observation.report, state.cutLow, state.cutHigh));
  }
  const points: Array<{ hour: number; value: number }> = [];
  for (const [hour, values] of Object.entries(byHour)) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    points.push({ hour: Number(hour), value: mean });
  }
  if (points.length < 3) return state;

  // Single-harmonic least squares by brute force over phase and amplitude —
  // cheap, and the grid is fine enough that the answer is stable to 15 minutes.
  let best = { amplitude: 0, phase: 9, error: Number.POSITIVE_INFINITY };
  const base = points.reduce((sum, p) => sum + p.value, 0) / points.length;
  for (let phase = 0; phase < 24; phase += 0.25) {
    for (let amplitude = 0; amplitude <= 0.4; amplitude += 0.05) {
      let error = 0;
      for (const point of points) {
        const predicted = base + amplitude * Math.cos((2 * Math.PI * (point.hour - phase)) / 24);
        error += (point.value - predicted) ** 2;
      }
      if (error < best.error) best = { amplitude, phase, error };
    }
  }

  return { ...state, circadian: { amplitude: best.amplitude, phase: best.phase, base } };
}

/**
 * The model's expected energy at a given hour.
 *
 * Without a fit the model has no opinion about time of day, so it returns its
 * overall level with wider uncertainty rather than borrowing a shape it has not
 * earned — a reader's current state stays honest, but says less.
 */
export function forecastAt(state: EnergyState, hour: number): { level: number; uncertainty: number } {
  const { amplitude, phase, base } = state.circadian;
  if (amplitude <= 0) {
    return { level: clamp01(base), uncertainty: state.sd * 1.4 };
  }
  const circadian = amplitude * Math.cos((2 * Math.PI * (hour - phase)) / 24);
  return { level: clamp01(base + circadian), uncertainty: state.sd * 0.9 };
}

/** A day curve, for the reader-facing chart. Null when unfitted. */
export function forecastCurve(state: EnergyState): Array<{ hour: number; level: number }> | null {
  if (state.observations < 8 || state.circadian.amplitude <= 0) return null;
  return Array.from({ length: 24 }, (_, hour) => {
    const { amplitude, phase, base } = state.circadian;
    return { hour, level: clamp01(base + amplitude * Math.cos((2 * Math.PI * (hour - phase)) / 24)) };
  });
}

/** The trough and the peak of the fitted day. */
export function circadianExtremes(state: EnergyState): { trough: number | null; peak: number | null } {
  const { amplitude, phase } = state.circadian;
  if (amplitude <= 0) return { trough: null, peak: null };
  return { trough: Math.round(((phase + 12) % 24) * 10) / 10, peak: Math.round(phase * 10) / 10 };
}

/**
 * Whether today's reading sits outside this reader's own normal range.
 *
 * The test compares the reading against where the reader has actually been, not
 * against a fixed band: a reader who has run low and suddenly taps "high" is
 * having an unusual day, and that is worth noticing even before the cut points
 * have drifted far enough to encode it.
 */
export function isUnusualForReader(state: EnergyState, report: EnergyReport): boolean {
  if (state.observations === 0) return false;
  const { cutLow, cutHigh } = state;
  const level = impliedLevel(report, cutLow, cutHigh);
  // Distance from where this reader usually sits, measured against their own
  // spread rather than an absolute band.
  const departure = Math.abs(level - state.level);
  const usual = Math.max(0.15, state.sd);
  if (report === "low") return level < cutLow && departure > usual;
  if (report === "high") return level > cutHigh && departure > usual;
  return false;
}

/* ── helpers ── */

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function normalCdf(x: number, mean: number, sd: number): number {
  const z = (x - mean) / sd;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - (Math.exp(-z * z) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? p : 1 - p;
}