import { describe, expect, it } from "vitest";

import {
  MIN_FORECAST_EVIDENCE,
  forecastReliability,
  intervalsAreHonest,
  isMature,
  predictionSummary,
  scoreForecast,
  validateForecast,
  type Forecast,
} from "@/lib/intelligence/prediction";

const forecast = (overrides: Partial<Forecast> = {}): Forecast => ({
  id: "f1",
  kind: "energy",
  value: 0.5,
  low: 0.35,
  high: 0.65,
  madeAt: "2026-12-01T09:00:00Z",
  horizonHours: 12,
  evidence: 10,
  modelVersion: "energy.v1",
  limitations: ["based on historical patterns, not a guarantee"],
  ...overrides,
});

describe("a forecast must be checkable", () => {
  it("accepts a well-formed forecast", () => {
    expect(validateForecast(forecast())).toEqual([]);
  });

  it("rejects a point estimate outside its own interval", () => {
    expect(validateForecast(forecast({ value: 0.9 })).map((i) => i.code)).toContain("interval");
  });

  it("rejects an interval with no width", () => {
    expect(validateForecast(forecast({ low: 0.5, high: 0.5 })).map((i) => i.code)).toContain("no_interval");
  });

  it("rejects a forecast with too little evidence", () => {
    expect(validateForecast(forecast({ evidence: MIN_FORECAST_EVIDENCE - 1 })).map((i) => i.code)).toContain("thin");
  });

  it("rejects a forecast that does not state its limits", () => {
    expect(validateForecast(forecast({ limitations: [] })).map((i) => i.code)).toContain("no_limitations");
  });

  it("rejects a zero horizon", () => {
    expect(validateForecast(forecast({ horizonHours: 0 })).map((i) => i.code)).toContain("horizon");
  });
});

describe("maturity", () => {
  it("is mature once its horizon has passed", () => {
    expect(isMature(forecast(), "2026-12-02T09:00:00Z")).toBe(true);
  });

  it("is not mature before its horizon", () => {
    expect(isMature(forecast(), "2026-12-01T10:00:00Z")).toBe(false);
  });
});

describe("scoring", () => {
  it("records whether the truth fell inside the interval", () => {
    const inside = scoreForecast(forecast(), 0.55);
    const outside = scoreForecast(forecast(), 0.95);
    expect(inside.within).toBe(true);
    expect(outside.within).toBe(false);
    expect(outside.error).toBeGreaterThan(inside.error);
  });
});

describe("reliability", () => {
  it("reports coverage and width together", () => {
    const scores = [
      scoreForecast(forecast({ id: "a" }), 0.5),
      scoreForecast(forecast({ id: "b" }), 0.55),
      scoreForecast(forecast({ id: "c" }), 0.95),
    ];
    const reliability = forecastReliability(scores);
    expect(reliability.scored).toBe(3);
    expect(reliability.coverage).toBeCloseTo(0.67, 2);
    expect(reliability.meanWidth).toBeCloseTo(0.3, 2);
  });

  it("says so when nothing has been scored", () => {
    expect(forecastReliability([]).scored).toBe(0);
    expect(predictionSummary(forecastReliability([]))).toContain("No forecast");
  });

  it("refuses to call a wide-interval model honest just because it is covered", () => {
    // Every forecast spans 0–1, so it always contains the truth and says nothing.
    const wide = Array.from({ length: 6 }, (_, i) =>
      scoreForecast(forecast({ id: `w${i}`, value: 0.5, low: 0, high: 1 }), i / 10),
    );
    const reliability = forecastReliability(wide);
    expect(reliability.coverage).toBe(1);
    expect(intervalsAreHonest(reliability)).toBe(false);
    expect(predictionSummary(reliability)).toContain("wide");
  });

  it("calls a tight, accurate model honest", () => {
    const tight = Array.from({ length: 6 }, (_, i) =>
      scoreForecast(forecast({ id: `t${i}`, value: 0.5, low: 0.45, high: 0.55 }), 0.5 + (i % 3) * 0.02),
    );
    const reliability = forecastReliability(tight);
    expect(intervalsAreHonest(reliability)).toBe(true);
    expect(predictionSummary(reliability)).toContain("inside their stated ranges");
  });

  it("reports low coverage as below where it needs to be", () => {
    const poor = Array.from({ length: 6 }, (_, i) =>
      scoreForecast(forecast({ id: `p${i}`, low: 0.49, high: 0.51 }), i % 2 === 0 ? 0.5 : 0.9),
    );
    expect(predictionSummary(forecastReliability(poor))).toContain("below where they need to be");
  });
});