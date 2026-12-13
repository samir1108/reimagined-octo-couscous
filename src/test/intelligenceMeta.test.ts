import { describe, expect, it } from "vitest";

import {
  metaReport,
  metaSummary,
  readoutContradictions,
  reliabilityFor,
  trustworthyFor,
  type EngineReading,
  type ScoredPrediction,
} from "@/lib/intelligence/meta";

const pred = (engine: string, predicted: number, actual: number): ScoredPrediction => ({ engine, predicted, actual });

describe("reliability", () => {
  it("is one for a perfect engine", () => {
    const reading = reliabilityFor([pred("energy", 0.5, 0.5), pred("energy", 0.7, 0.7)]);
    expect(reading.reliability).toBe(1);
    expect(reading.mae).toBe(0);
  });

  it("falls as error grows", () => {
    const near = reliabilityFor([pred("energy", 0.5, 0.55), pred("energy", 0.5, 0.52)]);
    const far = reliabilityFor([pred("energy", 0.5, 0.9), pred("energy", 0.5, 0.95)]);
    expect(far.reliability).toBeLessThan(near.reliability);
    expect(near.reliability).toBeLessThan(1);
  });

  it("reports a consistent one-sided error as bias, not noise", () => {
    // Always predicting 0.3 when truth is 0.6 is bias — fixable, and different
    // from an engine that scatters around the truth.
    const biased = reliabilityFor([pred("e", 0.3, 0.6), pred("e", 0.3, 0.62), pred("e", 0.31, 0.58)]);
    expect(biased.biased).toBe(true);
    expect(biased.bias).toBeGreaterThan(0);
    const noisy = reliabilityFor([pred("e", 0.6, 0.65), pred("e", 0.2, 0.15), pred("e", 0.5, 0.55)]);
    expect(noisy.biased).toBe(false);
  });

  it("returns an empty reading for no predictions", () => {
    expect(reliabilityFor([])).toMatchObject({ n: 0, reliability: 0 });
  });

  it("does not let one lucky engine outrank a well-covered one", () => {
    const lucky = reliabilityFor([pred("lucky", 0.5, 0.5)]);
    const solid = reliabilityFor([
      pred("solid", 0.5, 0.51), pred("solid", 0.5, 0.49), pred("solid", 0.5, 0.5),
      pred("solid", 0.5, 0.52), pred("solid", 0.5, 0.48),
    ]);
    // The report only calls an engine trustworthy with enough evidence.
    const report = metaReport([pred("lucky", 0.5, 0.5), ...Array.from({ length: 5 }, () => pred("solid", 0.5, 0.5))]);
    expect(trustworthyFor(report, "solid")).toBe(true);
    expect(trustworthyFor(report, "lucky")).toBe(false);
  });
});

describe("the meta report", () => {
  it("ranks engines by reliability and names the weak ones", () => {
    const report = metaReport([
      pred("good", 0.5, 0.5), pred("good", 0.6, 0.6), pred("good", 0.4, 0.4),
      pred("bad", 0.5, 0.9), pred("bad", 0.5, 0.1), pred("bad", 0.5, 0.95),
    ]);
    expect(report.engines[0].engine).toBe("good");
    expect(report.trustworthy).toContain("good");
    expect(report.needsReassessment).toContain("bad");
  });

  it("names no engine trustworthy before three scores", () => {
    const report = metaReport([pred("once", 0.5, 0.5)]);
    expect(report.trustworthy).toEqual([]);
    expect(report.needsReassessment).toEqual([]);
  });

  it("says so when nothing has been scored", () => {
    const report = metaReport([]);
    expect(report.totalScored).toBe(0);
    expect(metaSummary(report)).toContain("No predictions have been scored");
  });

  it("summarises what needs work", () => {
    const report = metaReport([
      pred("good", 0.5, 0.5), pred("good", 0.5, 0.5), pred("good", 0.5, 0.5),
      pred("bad", 0.5, 0.95), pred("bad", 0.5, 0.95), pred("bad", 0.5, 0.95),
    ]);
    expect(report.needsReassessment).toContain("bad");
    expect(metaSummary(report)).toContain("need work");
  });
});

describe("contradictions between engines", () => {
  const reading = (engine: string, concept: string, value: number, observations = 4): EngineReading => ({
    engine, concept, value, observations,
  });

  it("reports two engines that disagree about the same concept", () => {
    const found = readoutContradictions([
      reading("energy", "state", 0.9),
      reading("body", "state", 0.1),
    ]);
    expect(found).toHaveLength(1);
    expect(found[0].concept).toBe("state");
    expect(Math.abs(found[0].gap)).toBeGreaterThan(0.3);
  });

  it("keeps both readings rather than averaging them", () => {
    // The whole point: energy high and body fatigued can both be true.
    const readings = [reading("energy", "state", 0.9), reading("body", "state", 0.1)];
    const found = readoutContradictions(readings);
    expect(found[0].a).not.toBe(found[0].b);
    // Both sources are still named; neither is discarded.
    expect([found[0].a, found[0].b].sort()).toEqual(["body", "energy"]);
  });

  it("ignores engines that agree", () => {
    expect(readoutContradictions([reading("a", "x", 0.5), reading("b", "x", 0.6)])).toEqual([]);
  });

  it("ignores a reading with too little evidence", () => {
    expect(readoutContradictions([reading("a", "x", 0.9, 1), reading("b", "x", 0.1, 1)])).toEqual([]);
  });

  it("ignores different concepts", () => {
    expect(readoutContradictions([reading("a", "x", 0.9), reading("b", "y", 0.1)])).toEqual([]);
  });
});