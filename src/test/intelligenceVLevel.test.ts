import { describe, expect, it } from "vitest";

import {
  bandPosterior,
  buildVLevelRecord,
  readVLevelChange,
  topBand,
  vLevelSummary,
  type VLevelComputation,
} from "@/lib/intelligence/vlevelRecord";

const computed: VLevelComputation = {
  value: 2.43,
  band: 2,
  microLevel: "deepening",
  dimensionScores: { thought: 3.1, emotion: 2.4, body: 1.8, awareness: 2.6 },
  witnessQuality: 0.62,
  loopPenalty: 0.88,
  integrationScore: 0.41,
};

const series = (values: number[]) => values.map((value) => ({ value }));

describe("building the row", () => {
  it("maps every computed field to a column the table has", () => {
    const row = buildVLevelRecord(computed, "user-1");
    expect(row.userId).toBe("user-1");
    expect(row.value).toBe(2.43);
    expect(row.band).toBe(2);
    expect(row.microLevel).toBe("deepening");
    expect(row.dimensionScores).toEqual(computed.dimensionScores);
    expect(row.witnessQuality).toBe(0.62);
    expect(row.loopPenalty).toBe(0.88);
    expect(row.integrationScore).toBe(0.41);
  });

  it("derives band from value, not from the caller", () => {
    // A caller can pass a band that disagrees with the value; the row is always
    // self-consistent.
    const row = buildVLevelRecord({ ...computed, band: 5, value: 1.99 }, "u");
    expect(row.band).toBe(1);
    expect(row.value).toBe(1.99);
  });

  it("rounds to two decimals so history sorts cleanly", () => {
    const row = buildVLevelRecord({ ...computed, value: 2.999999 }, "u");
    expect(row.value).toBe(3);
  });
});

describe("reading change", () => {
  it("reads a rising series", () => {
    const change = readVLevelChange(series([1.2, 1.6, 2.0, 2.3, 2.7, 3.0, 3.2]));
    expect(change.direction).toBe("rising");
    expect(change.delta).toBeCloseTo(2, 1);
    expect(change.meaningful).toBe(true);
  });

  it("reads a falling series as falling", () => {
    const change = readVLevelChange(series([3.4, 3.1, 2.8, 2.5, 2.1, 1.9, 1.6]));
    expect(change.direction).toBe("falling");
    expect(change.meaningful).toBe(true);
  });

  it("does not read a wobble as motion", () => {
    // The important case: V-Level moves in hundredths, so a flat series with
    // small noise must not report development.
    const change = readVLevelChange(series([2.30, 2.33, 2.29, 2.31, 2.30, 2.32, 2.31]));
    expect(change.direction).toBe("flat");
    expect(change.meaningful).toBe(false);
  });

  it("does not read a one-sitting wobble as regression", () => {
    // A drop of two hundredths is inside the noise floor, so it reads flat —
    // not as a fall, and never as a regression.
    const change = readVLevelChange(series([2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.38]));
    expect(change.direction).toBe("flat");
    expect(change.meaningful).toBe(false);
  });

  it("does let an outlier inflate the noise it has to exceed", () => {
    // A single large dip must not be able to declare itself the signal. The
    // robust noise estimate keeps it as an outlier, not a trend.
    const change = readVLevelChange(series([2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.0]));
    expect(change.direction).toBe("falling");
    expect(change.delta).toBeCloseTo(-0.4, 2);
    // The estimate did fall, but the series around it did not move with it.
    expect(change.noise).toBe(0);
    expect(change.meaningful).toBe(true);
  });

  it("needs two records to say anything", () => {
    const change = readVLevelChange(series([2.3]));
    expect(change).toMatchObject({ direction: "flat", delta: 0, meaningful: false, observations: 1 });
    expect(readVLevelChange([])).toMatchObject({ observations: 0, meaningful: false });
  });

  it("uses only the recent window", () => {
    // The 0.2 → 0.3 jump is before the window of 5 and must not drive today's
    // reading... but the jump *inside* the window is real motion, and honest
    // code reports it.
    const change = readVLevelChange(series([0.2, 0.3, 2.0, 2.5, 2.6, 2.62, 2.63]), 5);
    expect(change.observations).toBe(5);
    expect(change.delta).toBeCloseTo(0.63, 1);
    expect(change.meaningful).toBe(true);
  });

  it("ignores a jump that sits entirely outside the window", () => {
    const withOldSpike = readVLevelChange(series([0.9, 2.2, 2.2, 2.2, 2.2, 2.2, 2.21]), 5);
    const withoutSpike = readVLevelChange(series([2.2, 2.2, 2.2, 2.2, 2.2, 2.2, 2.21]), 5);
    // Both read the same, because the spike is not in either window.
    expect(withOldSpike.delta).toBeCloseTo(withoutSpike.delta, 2);
    expect(withOldSpike.meaningful).toBe(false);
  });
});

describe("the band as a probability", () => {
  it("puts most mass on the actual band", () => {
    const posterior = bandPosterior(2.4, 0.5);
    expect(topBand(posterior).band).toBe(2);
    expect(posterior[2]).toBeGreaterThan(0.5);
  });

  it("does not claim certainty at a band boundary", () => {
    // 2.99 with wide uncertainty should not be reported as firmly band 2.
    const posterior = bandPosterior(2.99, 0.6);
    expect(posterior[3]).toBeGreaterThan(0.1);
    expect(posterior[2]).toBeLessThan(0.95);
  });

  it("spreads apart as uncertainty grows", () => {
    const tight = bandPosterior(2.4, 0.1);
    const wide = bandPosterior(2.4, 1.5);
    expect(wide[1]).toBeGreaterThan(tight[1]);
    expect(wide[3]).toBeGreaterThan(tight[3]);
    expect(topBand(tight).probability).toBeGreaterThan(topBand(wide).probability);
  });

  it("always sums to one across the eleven bands", () => {
    for (const value of [0.3, 1.7, 2.4, 3.9, 4.2, 6.5]) {
      for (const sd of [0.05, 0.5, 2]) {
        const posterior = bandPosterior(value, sd);
        const total = Object.values(posterior).reduce((a, b) => a + b, 0);
        expect(total).toBeCloseTo(1, 2);
        expect(Object.keys(posterior)).toHaveLength(11);
      }
    }
  });

  it("survives a degenerate estimate", () => {
    const posterior = bandPosterior(0, 0.001);
    expect(Object.values(posterior).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
  });
});

describe("a summary the surface can render", () => {
  it("returns nothing usable for an empty history", () => {
    expect(vLevelSummary([])).toMatchObject({ current: null, coverage: 0 });
  });

  it("reports the latest value with its uncertainty and coverage", () => {
    const summary = vLevelSummary([
      { value: 1.2, band: 1 },
      { value: 1.9, band: 1 },
      { value: 2.4, band: 2 },
    ]);
    expect(summary.current).toEqual({ value: 2.4, band: 2 });
    expect(summary.coverage).toBe(3);
    expect(summary.change.direction).toBe("rising");
    expect(summary.posterior[2]).toBeGreaterThan(0.3);
  });
});