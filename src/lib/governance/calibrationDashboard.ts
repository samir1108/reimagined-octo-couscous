/**
 * calibrationDashboard.ts — one report shape for forecast trust (F23).
 * Uses prediction.ts: coverage + width together, never coverage alone.
 */
import {
  forecastReliability,
  intervalsAreHonest,
  predictionSummary,
  type ScoredForecast,
} from "@/lib/intelligence/prediction";

export interface CalibrationReport {
  scored: number;
  coverage: number;
  mae: number;
  meanWidth: number;
  honest: boolean;
  summary: string;
  /** True when there is enough scored history to trust the dashboard. */
  ready: boolean;
}

export function buildCalibrationReport(scores: readonly ScoredForecast[]): CalibrationReport {
  const reliability = forecastReliability([...scores]);
  return {
    scored: reliability.scored,
    coverage: reliability.coverage,
    mae: reliability.mae,
    meanWidth: reliability.meanWidth,
    honest: intervalsAreHonest(reliability),
    summary: predictionSummary(reliability),
    ready: reliability.scored >= 5,
  };
}
