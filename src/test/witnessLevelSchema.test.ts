import { describe, expect, it } from "vitest";
import {
  expectedLevelId,
  expectedTier,
  validateLevel,
  validateLevelSet,
} from "@/games/witness/levels/schema";
import { WITNESS_MECHANICS, WITNESS_WORLDS } from "@/games/witness/constants";
import type { WitnessLevel } from "@/games/witness/types";

function makeLevel(world: (typeof WITNESS_WORLDS)[number], index: number): WitnessLevel {
  const mech = WITNESS_MECHANICS[(index - 1) % WITNESS_MECHANICS.length];
  const secondary = WITNESS_MECHANICS[(index + 5) % WITNESS_MECHANICS.length];
  return {
    id: expectedLevelId(world, index),
    world,
    index,
    title: `Threshold ${index}`,
    objective: "Notice what moves and let it pass.",
    primary: mech,
    secondary: index % 3 === 0 ? secondary : undefined,
    tier: expectedTier(index),
    seed: 1000 + index,
    config: {},
    durationSeconds: 45,
    starThresholds: { silver: 60, gold: 85 },
  };
}

describe("THE WITNESS — level schema (W-15)", () => {
  it("accepts a well-formed level", () => {
    expect(validateLevel(makeLevel("arrival", 1))).toEqual([]);
    expect(validateLevel(makeLevel("sanctuary", 15))).toEqual([]);
  });

  it("rejects broken levels", () => {
    const l = makeLevel("garden", 7);
    expect(validateLevel({ ...l, id: "w1-l07" }).some((e) => e.includes("does not match"))).toBe(true);
    expect(validateLevel({ ...l, tier: "intro" }).some((e) => e.includes("tier"))).toBe(true);
    expect(validateLevel({ ...l, primary: "m99_unknown" as never }).some((e) => e.includes("primary"))).toBe(true);
    expect(validateLevel({ ...l, secondary: l.primary }).some((e) => e.includes("differ"))).toBe(true);
    expect(validateLevel({ ...l, starThresholds: { silver: 90, gold: 80 } }).some((e) => e.includes("threshold"))).toBe(true);
    expect(validateLevel({ ...l, objective: "short" }).some((e) => e.includes("objective"))).toBe(true);
  });

  it("accepts the full 7 × 15 contract", () => {
    const levels = WITNESS_WORLDS.flatMap((world) =>
      Array.from({ length: 15 }, (_, i) => makeLevel(world, i + 1)),
    );
    const res = validateLevelSet(levels);
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it("flags missing levels, duplicates and a missing mechanic", () => {
    const levels = WITNESS_WORLDS.flatMap((world) =>
      Array.from({ length: 15 }, (_, i) => makeLevel(world, i + 1)),
    );
    const without = levels.filter((l) => l.id !== "w3-l04");
    expect(validateLevelSet(without).errors.some((e) => e.includes("missing level 4"))).toBe(true);

    const dup = [...levels, { ...levels[0] }];
    expect(validateLevelSet(dup).errors.some((e) => e.includes("duplicate"))).toBe(true);

    const oneMechanic = levels.map((l) => ({ ...l, primary: WITNESS_MECHANICS[0] as never }));
    expect(validateLevelSet(oneMechanic).errors.some((e) => e.includes("primary mechanics"))).toBe(true);
  });
});
