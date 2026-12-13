import { describe, expect, it } from "vitest";

import {
  MIN_PHASE_SAMPLES,
  canStart,
  estimateEffect,
  isActionable,
  recordMeasurement,
  type Experiment,
} from "@/lib/intelligence/causal";

const experiment = (overrides: Partial<Experiment> = {}): Experiment => ({
  id: "e1",
  question: "does breathwork lower my reactivity?",
  intervention: "5 minutes of breathwork before a hard conversation",
  metric: "reactivity",
  metricScale: 10,
  baseline: [],
  exposure: [],
  confounders: ["sleep quality", "time of day"],
  status: "running",
  consentGiven: true,
  ...overrides,
});

describe("starting honestly", () => {
  it("starts only with consent, a metric, and an intervention", () => {
    expect(canStart(experiment())).toBe(true);
    expect(canStart(experiment({ consentGiven: false }))).toBe(false);
    expect(canStart(experiment({ metric: "" }))).toBe(false);
    expect(canStart(experiment({ intervention: "" }))).toBe(false);
  });
});

describe("recording", () => {
  it("files a measurement into the right phase", () => {
    const after = recordMeasurement(recordMeasurement(experiment(), "baseline", 8), "exposure", 4);
    expect(after.baseline).toEqual([8]);
    expect(after.exposure).toEqual([4]);
  });

  it("keeps values inside the metric's scale", () => {
    const after = recordMeasurement(experiment(), "baseline", 99);
    expect(after.baseline[0]).toBe(10);
    const below = recordMeasurement(experiment(), "baseline", -5);
    expect(below.baseline[0]).toBe(0);
  });
});

describe("estimating the effect", () => {
  it("refuses to estimate from too little data", () => {
    const estimate = estimateEffect(experiment({ baseline: [8, 8], exposure: [4] }));
    expect(estimate.sufficient).toBe(false);
    expect(estimate.clear).toBe(false);
    expect(estimate.sentence).toContain("Not enough comparable occasions");
  });

  it("measures a real drop with an interval that excludes zero", () => {
    const estimate = estimateEffect(experiment({
      baseline: [8, 9, 8, 9, 8],
      exposure: [4, 3, 4, 3, 4],
    }));
    expect(estimate.sufficient).toBe(true);
    expect(estimate.effect).toBeLessThan(0);
    expect(estimate.clear).toBe(true);
    expect(estimate.low).toBeLessThan(0);
    expect(estimate.sentence).toContain("encouraging");
  });

  it("says a null result is null rather than dressing it up", () => {
    const estimate = estimateEffect(experiment({
      baseline: [5, 6, 5, 6, 9, 3],
      exposure: [5, 5, 6, 5, 8, 4],
    }));
    expect(estimate.clear).toBe(false);
    expect(estimate.sentence).toContain("crosses zero");
  });

  it("names the confounders it cannot control", () => {
    const estimate = estimateEffect(experiment({
      baseline: [8, 9, 8], exposure: [4, 3, 4],
    }));
    expect(estimate.sentence).toContain("does not control for");
    expect(estimate.sentence).toContain("sleep quality");
  });

  it("never claims proof", () => {
    const estimate = estimateEffect(experiment({ baseline: [9, 9, 9], exposure: [1, 1, 1] }));
    expect(estimate.sentence).toContain("not proof");
  });

  it("reports the means it compared", () => {
    const estimate = estimateEffect(experiment({
      baseline: [8, 8, 8, 8], exposure: [4, 4, 4, 4],
    }));
    expect(estimate.baselineMean).toBe(8);
    expect(estimate.exposureMean).toBe(4);
    expect(estimate.effect).toBe(-4);
  });
});

describe("acting on a result", () => {
  it("is actionable when clear and large enough", () => {
    const estimate = estimateEffect(experiment({
      baseline: [8, 9, 8, 9], exposure: [4, 3, 4, 3],
    }));
    expect(isActionable(estimate)).toBe(true);
  });

  it("is not actionable when the interval crosses zero", () => {
    const estimate = estimateEffect(experiment({
      baseline: [5, 6, 5, 6, 9, 3], exposure: [5, 5, 6, 5, 8, 4],
    }));
    expect(isActionable(estimate)).toBe(false);
  });

  it("is not actionable when the effect is tiny", () => {
    const estimate = estimateEffect(experiment({
      baseline: [5, 5, 5, 5, 5], exposure: [5.05, 5.05, 5.05, 5.05, 5.05],
    }));
    expect(isActionable(estimate)).toBe(false);
  });
});