import { describe, expect, it } from "vitest";

import { calculateVLevel, computeIntegrationScoreV2 } from "@/lib/shared/vLevel";
import { computeVLevel } from "@/lib/consciousness/vLevelCore";
import { canonicalDimensionId, normalizeDimensionScores } from "@/lib/intelligence/dimensionKeys";

/**
 * The vocabulary contract.
 *
 * The engine's canonical dimension id is `spirit`, but onboarding, the
 * orchestrator, the composer and `user_consciousness_profile` all write
 * `awareness`. Both keys occur in live code, so no reader may assume one.
 *
 * This class of bug has now been fixed in six places. Every one of them read
 * `dims.awareness` alone, which zeroed the dimension for a profile stored as
 * `spirit` and silently collapsed the weakest-link blend — a fully developed
 * reader was computing as V-Level 0.7.
 */

const PROFILE = { journey_day: 100, v_level_peak: 5, v_level_baseline: 5 };

const asAwareness = { thought: 5, emotion: 5, body: 5, awareness: 5 };
const asSpirit = { thought: 5, emotion: 5, body: 5, spirit: 5 };

describe("V-Level is invariant to the stored key", () => {
  it("computes the same value either way", () => {
    expect(calculateVLevel(asAwareness, PROFILE).value).toBe(calculateVLevel(asSpirit, PROFILE).value);
  });

  it("does not collapse a developed reader to the bottom band", () => {
    const value = calculateVLevel(asAwareness, PROFILE).value;
    expect(value).toBeGreaterThan(3);
  });

  it("keeps the weakest-link property under either key", () => {
    const starved =
      calculateVLevel({ thought: 5, emotion: 5, body: 5, spirit: 1 }, PROFILE).value;
    const developed = calculateVLevel(asSpirit, PROFILE).value;
    expect(starved).toBeLessThan(developed);
  });
});

describe("the integration score is invariant too", () => {
  it("reads the fourth dimension under either key", () => {
    const a = computeIntegrationScoreV2({ dimension_bands: asAwareness, journey_day: 100, total_sessions: 50 }, 0);
    const b = computeIntegrationScoreV2({ dimension_bands: asSpirit, journey_day: 100, total_sessions: 50 }, 0);
    expect(a).toBe(b);
    // A balanced reader must not score zero balance.
    expect(a).toBeGreaterThan(0);
  });

  it("still distinguishes a balanced from a lopsided reader", () => {
    const balanced = computeIntegrationScoreV2({ dimension_bands: asSpirit, journey_day: 100, total_sessions: 50 }, 0);
    const lopsided = computeIntegrationScoreV2(
      { dimension_bands: { thought: 7, emotion: 7, body: 7, spirit: 1 }, journey_day: 100, total_sessions: 50 },
      0,
    );
    expect(lopsided).toBeLessThan(balanced);
  });
});

describe("the second V-Level implementation agrees", () => {
  const common = {
    witnessGap: 2, witnessStability: 3, witnessDepth: 3,
    journeyDay: 100, totalSessions: 50,
    loopSeverity: {} as Record<string, string>,
    integrationScore: 0.5, vLevelBaseline: 5, vLevelPeak: 5,
  };

  it("computes the same blended score and value either way", () => {
    // `components.blendedScore` is where the four-dimension blend lands, so it
    // is the direct readout of whether the fourth key was found.
    const a = computeVLevel({ dimensionBands: asAwareness, ...common });
    const b = computeVLevel({ dimensionBands: asSpirit, ...common });
    expect(a.components.blendedScore).toBe(b.components.blendedScore);
    expect(a.value).toBe(b.value);
    expect(a.band).toBe(b.band);
  });

  it("still reports a lopsided reader below a balanced one", () => {
    const lopsided = computeVLevel({ dimensionBands: { thought: 7, emotion: 7, body: 7, spirit: 1 }, ...common });
    const balanced = computeVLevel({ dimensionBands: asSpirit, ...common });
    expect(lopsided.components.blendedScore).toBeLessThan(balanced.components.blendedScore);
    expect(lopsided.value).toBeLessThan(balanced.value);
  });

  it("does not read a developed reader as near-zero", () => {
    const v = computeVLevel({ dimensionBands: asSpirit, ...common });
    expect(v.components.blendedScore).toBeGreaterThan(3);
  });
});

describe("normalising a stored profile", () => {
  it("maps the alias onto the canonical id", () => {
    expect(normalizeDimensionScores(asAwareness)).toEqual({
      thought: 5, emotion: 5, body: 5, spirit: 5,
    });
  });

  it("leaves a canonical profile untouched", () => {
    expect(normalizeDimensionScores(asSpirit)).toEqual(asSpirit);
  });

  it("agrees with the type's own definition of aliases", () => {
    expect(canonicalDimensionId("awareness")).toBe("spirit");
  });
});