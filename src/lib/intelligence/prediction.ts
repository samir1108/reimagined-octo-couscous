/**
 * prediction.ts — forecasts that can be held accountable.
 *
 * A forecast is not an insight until it has been scored. "You will feel
 * moderate energy tomorrow" is a sentence; "you were moderate, as predicted,
 * and the interval contained the truth" is a measurement of the model itself.
 *
 * So every forecast carries what it needs to be judged later — a horizon, an
 * interval, an evidence count, a model version, and its own stated limitations
 * — and nothing is shown to a reader as a prediction unless it can eventually
 * be checked.
 */

export interface Forecast {
  id: string;
  /** What is being forecast: "energy", "readiness", "adherence", ... */
  kind: string;
  /** The point estimate. */
  value: number;
  /** Lower bound of the interval. */
  low: number;
  /** Upper bound of the interval. */
  high: number;
  /** When the forecast was made. */
  madeAt: string;
  /** How far ahead it looks, in hours. */
  horizonHours: number;
  /** How many observations stand behind it. */
  evidence: number;
  /** Which model produced it. */
  modelVersion: string;
  /** What it cannot know. */
  limitations: string[];
}

export interface ForecastIssue {
  code: string;
  message: string;
}

export interface ScoredForecast {
  forecast: Forecast;
  actual: number;
  /** Whether the truth fell inside the stated interval. */
  within: boolean;
  /** Absolute distance from the point estimate. */
  error: number;
}

export interface ForecastReliability {
  scored: number;
  /** Share of forecasts whose interval contained the truth. */
  coverage: number;
  /** Mean absolute error of the point estimates. */
  mae: number;
  /** Mean interval width — a model that predicts everything 0–1 is covered but useless. */
  meanWidth: number;
}

/** A forecast under this many observations is not a forecast, it is a guess. */
export const MIN_FORECAST_EVIDENCE = 4;

/** Validate a forecast before it is stored or shown. */
export function validateForecast(forecast: Forecast): ForecastIssue[] {
  const issues: ForecastIssue[] = [];
  if (!(forecast.low <= forecast.value && forecast.value <= forecast.high)) {
    issues.push({ code: "interval", message: "The point estimate must sit inside its own interval." });
  }
  if (forecast.low === forecast.high) {
    issues.push({ code: "no_interval", message: "A forecast with no interval claims certainty it cannot have." });
  }
  if (forecast.evidence < MIN_FORECAST_EVIDENCE) {
    issues.push({ code: "thin", message: `Only ${forecast.evidence} observations; at least ${MIN_FORECAST_EVIDENCE} are needed.` });
  }
  if (forecast.horizonHours <= 0) {
    issues.push({ code: "horizon", message: "A forecast must look at least some time ahead." });
  }
  if (forecast.limitations.length === 0) {
    issues.push({ code: "no_limitations", message: "Every forecast must state what it cannot know." });
  }
  return issues;
}

/** True when a forecast is old enough to score against what happened. */
export function isMature(forecast: Forecast, now = new Date().toISOString()): boolean {
  const made = new Date(forecast.madeAt).getTime();
  const due = made + forecast.horizonHours * 3_600_000;
  return new Date(now).getTime() >= due;
}

/** Score one forecast against the outcome. */
export function scoreForecast(forecast: Forecast, actual: number): ScoredForecast {
  return {
    forecast,
    actual,
    within: actual >= forecast.low && actual <= forecast.high,
    error: Math.round(Math.abs(actual - forecast.value) * 1000) / 1000,
  };
}

/**
 * How well a run of forecasts did.
 *
 * Coverage and width are reported together on purpose. A model whose intervals
 * span the whole range is always "covered", so coverage alone is meaningless —
 * the width is what turns it into an honest report.
 */
export function forecastReliability(scores: ScoredForecast[]): ForecastReliability {
  if (scores.length === 0) return { scored: 0, coverage: 0, mae: 0, meanWidth: 0 };
  const covered = scores.filter((score) => score.within).length;
  const mae = scores.reduce((sum, score) => sum + score.error, 0) / scores.length;
  const width = scores.reduce((sum, score) => sum + (score.forecast.high - score.forecast.low), 0) / scores.length;
  return {
    scored: scores.length,
    coverage: Math.round((covered / scores.length) * 100) / 100,
    mae: Math.round(mae * 1000) / 1000,
    meanWidth: Math.round(width * 1000) / 1000,
  };
}

/** Whether a forecast's intervals are trustworthy enough to show unhedged. */
export function intervalsAreHonest(reliability: ForecastReliability, targetCoverage = 0.6): boolean {
  return reliability.scored >= 5 && reliability.coverage >= targetCoverage && reliability.meanWidth < 0.6;
}

/** A one-line reading of how the forecasting is going. */
export function predictionSummary(reliability: ForecastReliability): string {
  if (reliability.scored === 0) return "No forecast has been scored yet, so none can be trusted.";
  const coverage = Math.round(reliability.coverage * 100);
  if (intervalsAreHonest(reliability)) {
    return `Forecasts are landing inside their stated ranges ${coverage}% of the time.`;
  }
  if (reliability.meanWidth >= 0.6) {
    return "Forecasts are covered, but the ranges are so wide they say almost nothing.";
  }
  return `Forecasts have been right ${coverage}% of the time, below where they need to be.`;
}