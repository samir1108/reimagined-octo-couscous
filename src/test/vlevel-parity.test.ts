/**
 * V-LEVEL PARITY — one formula, every surface.
 *
 * This suite originally checked that two implementations (a client calculator
 * and a server core) agreed. They no longer disagree by construction: the
 * client module re-exports the shared core, so parity is structural. What is
 * left to guard is the behaviour both surfaces depend on — the calibration
 * window, the ramp, the imbalance penalty, the loop penalty, the integration
 * reward, the decay and the warm-up — plus the shared CALIBRATION object that
 * every surface must import rather than restate.
 */

import { describe, it, expect } from "vitest";

import {
  calculateVLevel,
  applyTimeDecay,
  applyCalibrationCap,
  getWarmUpAdjustment,
  getDimensionCap,
  CALIBRATION as SHARED_CALIBRATION,
} from "@/lib/consciousness/vLevelCalculator";
import { CALIBRATION } from "@/types/consciousness";
import type { DimensionId } from "@/types/consciousness";

const dims = (patch: Partial<Record<DimensionId, number>> = {}) =>
  ({
    thought: 3,
    emotion: 3,
    body: 3,
    awareness: 3,
    action: 3,
    connection: 3,
    ...patch,
  }) as Record<DimensionId, number>;

describe("CALIBRATION constant", () => {
  it("has the same values on every surface", () => {
    expect(CALIBRATION.durationDays).toBe(30);
    expect(CALIBRATION.maxBandDuringCalibration).toBe(1.0);
    expect(SHARED_CALIBRATION.durationDays).toBe(30);
    expect(SHARED_CALIBRATION.maxBandDuringCalibration).toBe(1.0);
  });

  it("is one object, not two that can drift", () => {
    expect(SHARED_CALIBRATION).toBe(CALIBRATION);
  });
});

describe("V-Level: the unified formula", () => {
  it("stays valid across the calibration boundary", () => {
    const high = dims({ thought: 5, emotion: 5, body: 5, awareness: 5, action: 7, connection: 7 });
    for (const journeyDay of [15, 30, 31]) {
      const result = calculateVLevel(high, { journey_day: journeyDay });
      expect(result.value, `day ${journeyDay}`).toBeGreaterThanOrEqual(1.0);
      expect(result.band).toBeGreaterThanOrEqual(0);
    }
  });

  it("holds the band to the calibration cap inside the first 30 days", () => {
    const high = dims({ thought: 6, emotion: 6, body: 6, awareness: 6, action: 6, connection: 6 });
    const early = calculateVLevel(high, { journey_day: 15 });
    expect(early.value).toBeLessThanOrEqual(CALIBRATION.maxBandDuringCalibration);
  });

  it("releases the cap once calibration ends", () => {
    const high = dims({ thought: 6, emotion: 6, body: 6, awareness: 6, action: 6, connection: 6 });
    const early = calculateVLevel(high, { journey_day: 15 });
    const late = calculateVLevel(high, { journey_day: 365 });
    expect(late.value).toBeGreaterThan(early.value);
  });

  it("handles a zeroed dimension without collapsing", () => {
    const result = calculateVLevel(dims({ thought: 0 }), { journey_day: 50 });
    expect(result.value).toBeGreaterThanOrEqual(0);
    expect(result.band).toBeGreaterThanOrEqual(0);
  });

  it("rewards a balanced profile over an imbalanced one", () => {
    const balanced = calculateVLevel(dims(), { journey_day: 100 });
    const imbalanced = calculateVLevel(
      dims({ thought: 5, emotion: 1, body: 1, awareness: 1, action: 3, connection: 3 }),
      { journey_day: 100 },
    );
    expect(balanced.value).toBeGreaterThan(imbalanced.value);
  });

  it("derives the integration score from the profile, not from the inputs", () => {
    // `integration_score` is accepted in the profile type but the formula
    // derives its own score from baseline, peak, journey, sessions and
    // dimension balance. Both surfaces do this identically.
    const fromExplicit = calculateVLevel(dims(), { journey_day: 100, integration_score: 0.2 });
    const fromDerived = calculateVLevel(dims(), { journey_day: 100, integration_score: 0.9 });
    expect(fromExplicit.integrationScore).toBe(fromDerived.integrationScore);

    // The bonus is a multiplier, so its band is 1.0–1.1 — never a penalty.
    const base = calculateVLevel(dims(), {
      journey_day: 100,
      v_level_baseline: 0,
      v_level_peak: 0,
      total_sessions: 0,
      dimension_bands: { thought: 3, emotion: 3, body: 3, awareness: 3 },
    });
    const rich = calculateVLevel(dims(), {
      journey_day: 100,
      v_level_baseline: 2.0,
      v_level_peak: 3.0,
      total_sessions: 50,
      dimension_bands: { thought: 3, emotion: 3, body: 3, awareness: 3 },
    });
    expect(rich.integrationScore).toBeGreaterThan(base.integrationScore);
    expect(rich.integrationScore).toBeLessThanOrEqual(1);
    expect(rich.value).toBeGreaterThan(base.value);
  });

  it("holds the integration bonus inside 1.0–1.1", () => {
    const floor = calculateVLevel(dims(), { journey_day: 100 });
    const ceiling = calculateVLevel(dims(), {
      journey_day: 1000,
      total_sessions: 1000,
      v_level_baseline: 5,
      v_level_peak: 5,
      dimension_bands: { thought: 5, emotion: 5, body: 5, awareness: 5 },
      regression: { dark_night_count: 3, baseline_highest: 4.5 },
    });
    // The multiplier is a reward by construction: it can only lift the value.
    expect(ceiling.integrationScore).toBeGreaterThanOrEqual(floor.integrationScore);
    expect(ceiling.integrationScore).toBeLessThanOrEqual(1);
  });

  it("derives a micro-level from the fractional part", () => {
    const fractional = dims({ thought: 2.3, emotion: 2.3, body: 2.3, awareness: 2.3 });
    const result = calculateVLevel(fractional, { journey_day: 50 });
    expect(["entering", "deepening", "mastery"]).toContain(result.microLevel);
    expect(typeof result.value).toBe("number");
    expect(result.calculatedAt).toBeDefined();
  });

  it("penalizes acute and active loops", () => {
    const calm = calculateVLevel(dims(), { journey_day: 100, loop_severity: {} });
    const acute = calculateVLevel(
      dims(),
      {
        journey_day: 100,
        loop_severity: { worth_loop: "acute", safety_loop: "acute", control_loop: "active" },
      },
    );
    expect(acute.loopPenalty).toBeLessThan(calm.loopPenalty);
    expect(acute.value).toBeLessThan(calm.value);
  });

  it("rewards a higher derived integration score", () => {
    const low = calculateVLevel(dims(), {
      journey_day: 100,
      v_level_baseline: 0,
      v_level_peak: 0,
      total_sessions: 0,
      dimension_bands: { thought: 3, emotion: 3, body: 3, awareness: 3 },
    });
    const high = calculateVLevel(dims(), {
      journey_day: 100,
      v_level_baseline: 2.0,
      v_level_peak: 3.0,
      total_sessions: 50,
      dimension_bands: { thought: 3, emotion: 3, body: 3, awareness: 3 },
    });
    expect(high.integrationScore).toBeGreaterThan(low.integrationScore);
    expect(high.value).toBeGreaterThan(low.value);
  });

  it("rewards witness quality", () => {
    const low = calculateVLevel(
      dims(),
      { journey_day: 100, witness_gap: 0.2, witness_stability: 0.2, witness_depth: 0.2 },
    );
    const high = calculateVLevel(
      dims(),
      { journey_day: 100, witness_gap: 0.9, witness_stability: 0.9, witness_depth: 0.9 },
    );
    expect(high.witnessQuality).toBeGreaterThan(low.witnessQuality);
    expect(high.value).toBeGreaterThan(low.value);
  });

  it("caps the value at 8.0", () => {
    const result = calculateVLevel(dims({ thought: 8, emotion: 8, body: 8, awareness: 8 }), {
      journey_day: 1000,
      total_sessions: 1000,
      integration_score: 1,
      witness_gap: 1,
      witness_stability: 1,
      witness_depth: 1,
    });
    expect(result.value).toBeLessThanOrEqual(8.0);
  });
});

describe("Dimension cap ramp", () => {
  it("ramps in step with the journey day", () => {
    expect(getDimensionCap(0, false)).toBe(1.5);
    expect(getDimensionCap(7, false)).toBe(2.5);
    expect(getDimensionCap(14, false)).toBe(3.5);
    expect(getDimensionCap(30, false)).toBe(4.5);
    expect(getDimensionCap(60, false)).toBe(5.5);
    expect(getDimensionCap(90, false)).toBe(6.5);
    expect(getDimensionCap(180, false)).toBe(7.0);
    expect(getDimensionCap(365, false)).toBe(7.5);
  });

  it("holds a single calibration cap for the whole window", () => {
    expect(getDimensionCap(15, true)).toBe(3.5);
    expect(getDimensionCap(100, true)).toBe(3.5);
  });
});

describe("Calibration cap", () => {
  it("caps inside the window and releases after it", () => {
    expect(applyCalibrationCap(5.0, 15)).toBe(1.0);
    expect(applyCalibrationCap(0.5, 15)).toBe(0.5);
    expect(applyCalibrationCap(5.0, 31)).toBe(5.0);
  });
});

describe("Time decay", () => {
  it("leaves a fresh sitting untouched", () => {
    const result = applyTimeDecay(dims(), new Date().toISOString());
    expect(result.thought).toBe(3);
  });

  it("decays with the gap and caps at 50 days", () => {
    const fresh = applyTimeDecay(dims(), new Date().toISOString());
    const weekOld = applyTimeDecay(dims(), new Date(Date.now() - 7 * 86400000).toISOString());
    const monthOld = applyTimeDecay(dims(), new Date(Date.now() - 30 * 86400000).toISOString());
    const twoMonths = applyTimeDecay(dims(), new Date(Date.now() - 60 * 86400000).toISOString());
    expect(fresh.thought).toBe(3);
    expect(weekOld.thought).toBeLessThan(3);
    expect(monthOld.thought).toBeLessThan(weekOld.thought);
    expect(twoMonths.thought).toBeCloseTo(2.5, 1);
  });

  it("is monotonic and never goes below zero", () => {
    const weekOld = applyTimeDecay(dims(), new Date(Date.now() - 7 * 86400000).toISOString());
    const monthOld = applyTimeDecay(dims(), new Date(Date.now() - 30 * 86400000).toISOString());
    const yearOld = applyTimeDecay(dims(), new Date(Date.now() - 365 * 86400000).toISOString());
    expect(monthOld.thought).toBeLessThanOrEqual(weekOld.thought);
    expect(yearOld.thought).toBeLessThanOrEqual(monthOld.thought);

    const floor = applyTimeDecay(dims({ thought: 0.1 }), new Date(Date.now() - 30 * 86400000).toISOString());
    expect(floor.thought).toBe(0);
  });
});

describe("Warm-up adjustment", () => {
  it("asks nothing of a recent sitting", () => {
    expect(getWarmUpAdjustment(1).levelDrop).toBe(0);
    expect(getWarmUpAdjustment(3).levelDrop).toBe(0);
  });

  it("drops half a level after a longer absence", () => {
    const adj = getWarmUpAdjustment(7);
    expect(adj.levelDrop).toBe(0.5);
    expect(adj.restoresAfterSessions).toBe(1);
    expect(adj.message).toContain("gently");
  });
});