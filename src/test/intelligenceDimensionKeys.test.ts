import { describe, expect, it } from "vitest";

import {
  DIMENSION_KEY_ALIASES,
  canonicalDimensionId,
  hasAliasKeys,
  normalizeDimensionScores,
  primaryDimensionScores,
} from "@/lib/intelligence/dimensionKeys";
import { calculateVLevel } from "@/lib/shared/vLevel";
import { PRIMARY_DIMENSIONS, DIMENSIONS } from "@/types/consciousness";

describe("dimension vocabulary", () => {
  it("maps the profile's key onto the canonical id", () => {
    // Onboarding writes `awareness`; the engine's canonical id is `spirit`.
    expect(canonicalDimensionId("awareness")).toBe("spirit");
    expect(canonicalDimensionId("spirit")).toBe("spirit");
  });

  it("leaves already-canonical keys alone", () => {
    for (const id of PRIMARY_DIMENSIONS) {
      expect(canonicalDimensionId(id), id).toBe(id);
    }
  });

  it("normalises a stored profile into canonical keys", () => {
    expect(normalizeDimensionScores({ thought: 3, emotion: 3, body: 3, awareness: 4 })).toEqual({
      thought: 3, emotion: 3, body: 3, spirit: 4,
    });
  });

  it("keeps an unknown key rather than dropping the data", () => {
    const out = normalizeDimensionScores({ thought: 3, mystery: 5 });
    expect(out.mystery).toBe(5);
    expect(out.thought).toBe(3);
  });

  it("lets the canonical key win when both are present", () => {
    // spirit is the documented value; awareness is the drift.
    const out = normalizeDimensionScores({ awareness: 1, spirit: 7 });
    expect(out.spirit).toBe(7);
  });

  it("reports which keys are aliases", () => {
    expect(hasAliasKeys({ thought: 1, awareness: 2 })).toEqual(["awareness"]);
    expect(hasAliasKeys({ thought: 1, spirit: 2 })).toEqual([]);
  });

  it("fills the four primary dimensions for the blend", () => {
    const out = primaryDimensionScores({ thought: 5, emotion: 4, body: 3, awareness: 6 });
    expect(out.thought).toBe(5);
    expect(out.spirit).toBe(6);
    expect(out.action).toBe(0);
    expect(out.connection).toBe(0);
  });

  it("declares every alias key as non-canonical", () => {
    for (const key of Object.keys(DIMENSION_KEY_ALIASES)) {
      expect(canonicalDimensionId(key), key).not.toBe(key);
    }
  });
});

describe("V-Level reads either stored key", () => {
  const profile = { journey_day: 100, v_level_peak: 5, v_level_baseline: 5 };

  it("does not collapse a developed reader to zero", () => {
    // The bug: the fourth primary dimension was always zero, so a reader at the
    // top of every dimension read as V-Level 0.7 — Sleeper.
    const asAwareness = calculateVLevel({ thought: 5, emotion: 5, body: 5, awareness: 5 }, profile);
    const asSpirit = calculateVLevel({ thought: 5, emotion: 5, body: 5, spirit: 5 }, profile);
    expect(asAwareness.value).toBe(3.6);
    expect(asSpirit.value).toBe(asAwareness.value);
    expect(asAwareness.value).toBeGreaterThan(3);
  });

  it("still reads a genuinely starved dimension as low", () => {
    // The weakest-link blend must survive the fix: imbalance must still count.
    const lopsided = calculateVLevel({ thought: 6, emotion: 6, body: 6, spirit: 1 }, profile);
    const even = calculateVLevel({ thought: 6, emotion: 6, body: 6, spirit: 6 }, profile);
    expect(lopsided.value).toBeLessThan(even.value);
  });

  it("caps the aliased dimension inside the calibration window", () => {
    // A brand-new reader at 9 on every dimension must still be capped.
    const early = calculateVLevel({ thought: 9, emotion: 9, body: 9, awareness: 9 }, { journey_day: 3 });
    expect(early.value).toBeLessThanOrEqual(1);
  });

  it("keeps the shape of the band scale", () => {
    const flat = DIMENSIONS.map((d) => d.id);
    expect(flat).toContain("spirit");
    expect(flat).toContain("thought");
  });
});