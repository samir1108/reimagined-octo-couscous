import { describe, expect, it } from "vitest";

import {
  EMPTY_ENERGY,
  circadianExtremes,
  fitCircadian,
  forecastAt,
  forecastCurve,
  impliedLevel,
  isUnusualForReader,
  observeEnergy,
  reportProbabilities,
  type EnergyObservation,
  type EnergyState,
} from "@/lib/intelligence/energyModel";

const obs = (report: "low" | "medium" | "high", hour: number): EnergyObservation => ({
  report,
  hour,
  observedAt: `2026-12-01T${String(hour).padStart(2, "0")}:00:00Z`,
});

/** Feed a sequence of readings, returning the state. */
function feed(readings: EnergyObservation[]): EnergyState {
  let state = EMPTY_ENERGY;
  for (const r of readings) state = observeEnergy(state, r);
  return state;
}

describe("reader-specific thresholds", () => {
  it("maps the three reports onto distinct levels", () => {
    const low = impliedLevel("low", 1 / 3, 2 / 3);
    const mid = impliedLevel("medium", 1 / 3, 2 / 3);
    const high = impliedLevel("high", 1 / 3, 2 / 3);
    expect(low).toBeLessThan(mid);
    expect(mid).toBeLessThan(high);
    expect(mid).toBeCloseTo(0.5, 5);
  });

  it("respects a reader whose range is different", () => {
    // A reader whose band sits high in the range implies a higher level from
    // "high" than a reader whose band sits low: the cut points, not the word,
    // decide what the word means to them.
    const highBanded = impliedLevel("high", 0.5, 0.9);
    const lowBanded = impliedLevel("high", 0.2, 0.5);
    expect(highBanded).toBeGreaterThan(lowBanded);
    expect(lowBanded).toBeLessThanOrEqual(0.75);
  });

  it("produces a proper probability distribution", () => {
    const p = reportProbabilities(0.5, 1 / 3, 2 / 3);
    const total = p.low + p.medium + p.high;
    expect(total).toBeCloseTo(1, 5);
    expect(p.low).toBeLessThan(p.medium);
    expect(p.high).toBeLessThan(p.medium);
  });

  it("shifts the most likely report as the level moves", () => {
    expect(reportProbabilities(0.1, 1 / 3, 2 / 3).low).toBeGreaterThan(0.9);
    expect(reportProbabilities(0.9, 1 / 3, 2 / 3).high).toBeGreaterThan(0.9);
  });
});

describe("tracking the latent", () => {
  it("moves toward a run of lows", () => {
    const state = feed([obs("low", 9), obs("low", 9), obs("low", 9), obs("low", 9)]);
    expect(state.level).toBeLessThan(0.3);
    expect(state.observations).toBe(4);
  });

  it("settles on the middle for a run of mediums", () => {
    const state = feed([obs("medium", 9), obs("medium", 9), obs("medium", 9)]);
    expect(state.level).toBeGreaterThan(0.4);
    expect(state.level).toBeLessThan(0.6);
  });

  it("shrinks uncertainty with observations but never to zero", () => {
    const early = feed([obs("high", 9), obs("high", 9)]);
    const late = feed(Array.from({ length: 12 }, () => obs("high", 9)));
    expect(late.sd).toBeLessThan(early.sd);
    expect(late.sd).toBeGreaterThan(0);
  });

  it("holds both extremes when readings swing", () => {
    const state = feed([obs("low", 9), obs("high", 9), obs("low", 9), obs("high", 9)]);
    expect(state.level).toBeGreaterThan(0.3);
    expect(state.level).toBeLessThan(0.7);
  });
});

describe("the circadian term", () => {
  const dayShape: EnergyObservation[] = [
    obs("high", 9), obs("high", 10), obs("high", 11),
    obs("medium", 14), obs("medium", 15),
    obs("low", 20), obs("low", 21), obs("low", 22),
  ];

  it("fits a curve only when there is enough evidence", () => {
    const thin = fitCircadian(EMPTY_ENERGY, dayShape.slice(0, 4));
    expect(thin.circadian.amplitude).toBe(0);
    const thick = fitCircadian(feed(dayShape), dayShape);
    expect(thick.circadian.amplitude).toBeGreaterThan(0);
  });

  it("finds the peak near the morning and the trough near the evening", () => {
    const state = fitCircadian(feed(dayShape), dayShape);
    const { peak, trough } = circadianExtremes(state);
    expect(peak).not.toBeNull();
    expect(peak).toBeLessThan(14);
    expect(trough).not.toBeNull();
    expect(trough).toBeGreaterThan(14);
    expect(forecastAt(state, 10).level).toBeGreaterThan(forecastAt(state, 22).level);
  });

  it("returns no curve before the fit exists", () => {
    expect(forecastCurve(EMPTY_ENERGY)).toBeNull();
    expect(forecastCurve(feed(dayShape))).toBeNull();
  });

  it("returns a curve once fitted", () => {
    const state = fitCircadian(feed(dayShape), dayShape);
    const curve = forecastCurve(state);
    expect(curve).not.toBeNull();
    expect(curve).toHaveLength(24);
    expect(Math.min(...curve!.map((p) => p.level))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...curve!.map((p) => p.level))).toBeLessThanOrEqual(1);
  });
});

describe("the forecast's honesty", () => {
  it("is more uncertain without a circadian fit than with one", () => {
    const unfitted = forecastAt(EMPTY_ENERGY, 14);
    const state = fitCircadian(
      feed([obs("high", 9), obs("high", 10), obs("high", 11), obs("medium", 14), obs("low", 20), obs("low", 21), obs("low", 22), obs("medium", 15)]),
      [obs("high", 9), obs("high", 10), obs("high", 11), obs("medium", 14), obs("medium", 15), obs("low", 20), obs("low", 21), obs("low", 22)],
    );
    expect(unfitted.uncertainty).toBeGreaterThan(forecastAt(state, 10).uncertainty);
  });

  it("reports a reading as unusual only far outside the reader's own range", () => {
    // A reader who always taps medium has cuts that have drifted toward their
    // own centre, so "medium" is — correctly — never unusual for them.
    const steady = feed(Array.from({ length: 8 }, () => obs("medium", 9)));
    expect(isUnusualForReader(steady, "medium")).toBe(false);
    // And a fresh reader who taps high on a low-running day is flagged.
    const lowRun = feed([obs("low", 9), obs("low", 9), obs("low", 9), obs("low", 9)]);
    expect(isUnusualForReader(lowRun, "high")).toBe(true);
  });
});