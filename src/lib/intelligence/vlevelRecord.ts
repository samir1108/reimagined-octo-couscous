/**
 * vlevelRecord.ts — record V-Level over time.
 *
 * The table `v_level_history` has existed for months with the right shape and
 * a service-role insert policy, and nothing has ever written to it. V-Level is
 * recomputed on every sitting and then discarded, so the app cannot answer the
 * only question a development framework exists to answer: *am I moving?*
 *
 * This module is the writer. It is pure: it produces the row the database
 * should hold, and a separate function supplies the values from a profile. No
 * database access lives here, so the whole thing is testable and both the
 * client and the edge function can call it.
 */

export type MicroLevel = "entering" | "deepening" | "mastery";

/** What a record needs, mirroring the table's columns. */
export interface VLevelRecord {
  userId: string;
  value: number;
  band: number;
  microLevel: MicroLevel;
  dimensionScores: Record<string, number>;
  witnessQuality?: number | null;
  loopPenalty?: number | null;
  integrationScore?: number | null;
  createdAt?: string;
}

/** What the engine computes on any sitting. */
export interface VLevelComputation {
  value: number;
  band: number;
  microLevel: MicroLevel;
  dimensionScores: Record<string, number>;
  witnessQuality: number;
  loopPenalty: number;
  integrationScore: number;
}

export interface ProfileInput {
  journeyDay?: number | null;
  dimensionBands?: Record<string, number> | null;
  witnessGap?: number | null;
  witnessStability?: number | null;
  witnessDepth?: number | null;
  loopSeverity?: Record<string, "none" | "active" | "acute"> | null;
  integrationScore?: number | null;
  vLevelBaseline?: number | null;
  vLevelPeak?: number | null;
  totalSessions?: number | null;
  regression?: { darkNightCount?: number; baselineHigher?: number } | null;
  lastSessionAt?: string | null;
}

/** A derived reading used for "did anything change?" */
export interface VLevelChange {
  direction: "rising" | "falling" | "flat";
  delta: number;
  /** How many records the comparison is based on. */
  observations: number;
  /** The spread of the recent window, so a 0.1 wobble isn't read as motion. */
  noise: number;
  /** True when the move is larger than the recent noise. */
  meaningful: boolean;
}

export const BAND_COUNT = 11;

/**
 * The smallest move that counts as development rather than wobble.
 *
 * V-Level is a 0–10 estimate built from four self-reported dimensions, so a
 * hundredth or two is measurement noise, not growth. Anything below this is
 * reported as flat unless the recent window is noisier still.
 */
export const MIN_MEANINGFUL_DELTA = 0.05;

/**
 * Build the row to insert. Pure, so the same computation always produces the
 * same row and a test can compare them without a clock.
 */
export function buildVLevelRecord(computed: VLevelComputation, userId: string): VLevelRecord {
  return {
    userId,
    value: round(computed.value, 2),
    band: Math.floor(computed.value),
    microLevel: computed.microLevel,
    dimensionScores: computed.dimensionScores,
    witnessQuality: round(computed.witnessQuality, 3),
    loopPenalty: round(computed.loopPenalty, 3),
    integrationScore: round(computed.integrationScore, 3),
  };
}

/**
 * Compare a run of records.
 *
 * `records` arrive oldest → newest, as the database returns them — they are a
 * time series, and sorting them by value would destroy it. A falling series
 * would read as rising, which is exactly what the first version of this did.
 *
 * The meaningful flag exists because a raw delta is meaningless: V-Level moves
 * in hundredths, so a sitting that ends 0.05 lower than the last one is noise,
 * not regression. A reading is only meaningful when it is larger than the
 * recent spread of the series.
 */
export function readVLevelChange(records: Array<{ value: number }>, window = 7): VLevelChange {
  if (records.length < 2) {
    return { direction: "flat", delta: 0, observations: records.length, noise: 0, meaningful: false };
  }
  // Never reorder: order is time, not magnitude.
  const recent = records.slice(-window);
  const first = recent[0].value;
  const last = recent[recent.length - 1].value;
  const delta = round(last - first, 3);

  const values = recent.map((r) => r.value);
  // Median absolute deviation, not standard deviation: one bad sitting must not
  // inflate the noise it would have to exceed to count as change. A flat series
  // with a single dip has a large SD and would report itself as meaningless.
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const deviations = values.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const midDev = Math.floor(deviations.length / 2);
  const mad =
    deviations.length % 2 === 1 ? deviations[midDev] : (deviations[midDev - 1] + deviations[midDev]) / 2;
  const noise = round(mad, 3);

  // A standstill, not a plateau, when the window has not moved at all.
  const spread = Math.max(...values) - Math.min(...values);

  // Direction is only claimed when the move is bigger than the recent noise. A
  // series that wobbles 2.30 → 2.31 inside a ±0.03 band has not "risen"; it has
  // stood still, and reporting otherwise turns the noise of a weekly window
  // into a false story about development.
  const tolerance = Math.max(noise, MIN_MEANINGFUL_DELTA);

  return {
    direction: delta > tolerance ? "rising" : delta < -tolerance ? "falling" : "flat",
    delta,
    observations: recent.length,
    noise,
    meaningful: Math.abs(delta) > tolerance && spread > MIN_MEANINGFUL_DELTA,
  };
}

/**
 * The band as a probability rather than a floor.
 *
 * A floor of a noisy number is false precision: a reader whose estimate is
 * 2.6 is not firmly in band 2 — they are plausibly in band 3. This returns the
 * posterior over bands so the surface can say "Band 2 · 70%".
 */
export function bandPosterior(value: number, sd: number): Record<number, number> {
  const sd2 = Math.max(0.05, sd);
  const weights: Array<[number, number]> = [];
  let total = 0;

  for (let band = 0; band < BAND_COUNT; band += 1) {
    // Mass of the estimate inside this band's half-open interval.
    const lower = band;
    const upper = band + 1;
    const mass = normalCdf(upper, value, sd2) - normalCdf(lower, value, sd2);
    weights.push([band, Math.max(0, mass)]);
    total += Math.max(0, mass);
  }
  if (total <= 0) {
    // Degenerate: all the mass is outside the band range, so fall back to the
    // nearest band rather than returning an empty posterior.
    const fallback = Math.max(0, Math.min(BAND_COUNT - 1, Math.floor(value)));
    return Object.fromEntries(
      Array.from({ length: BAND_COUNT }, (_, band) => [band, band === fallback ? 1 : 0]),
    );
  }
  return Object.fromEntries(weights.map(([band, mass]) => [band, round(mass / total, 3)]));
}

/** The band with the most probability mass, and that mass. */
export function topBand(posterior: Record<number, number>): { band: number; probability: number } {
  let band = 0;
  let probability = 0;
  for (const [key, value] of Object.entries(posterior)) {
    if (value > probability) {
      probability = value;
      band = Number(key);
    }
  }
  return { band, probability };
}

/** Rows the database should return, turned into a trend the UI can render. */
export function vLevelSummary(records: Array<{ value: number; band: number }>) {
  if (records.length === 0) {
    return { current: null, change: null, posterior: {} as Record<number, number>, coverage: 0 };
  }
  const latest = records[records.length - 1];
  const change = readVLevelChange(records);
  return {
    current: { value: latest.value, band: latest.band },
    change,
    posterior: bandPosterior(latest.value, Math.max(0.1, change.noise)),
    coverage: records.length,
  };
}

/* ── helpers ── */

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

/** Abramowitz and Stegun 7.1.26 for the normal CDF. */
function normalCdf(x: number, mean: number, sd: number): number {
  const z = (x - mean) / (sd * Math.SQRT2);
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - (Math.exp(-z * z) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? p : 1 - p;
}