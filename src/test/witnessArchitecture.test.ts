import { describe, expect, it } from "vitest";
import {
  LEVELS_PER_WORLD,
  WITNESS_LEVEL_COUNT,
  WITNESS_MECHANICS,
  WITNESS_WORLDS,
} from "@/games/witness/constants";
import { DEFAULT_WITNESS_SETTINGS } from "@/games/witness";

describe("THE WITNESS — module boundary (W-02)", () => {
  it("declares 7 worlds × 15 levels = 105 levels", () => {
    expect(WITNESS_WORLDS).toHaveLength(7);
    expect(LEVELS_PER_WORLD).toBe(15);
    expect(WITNESS_LEVEL_COUNT).toBe(105);
  });

  it("declares 12 distinct observation mechanics", () => {
    expect(WITNESS_MECHANICS).toHaveLength(12);
    expect(new Set(WITNESS_MECHANICS).size).toBe(12);
  });

  it("ships safe defaults: adaptive on, audio optional, standard text", () => {
    expect(DEFAULT_WITNESS_SETTINGS.adaptiveDifficulty).toBe(true);
    expect(DEFAULT_WITNESS_SETTINGS.textScale).toBe(1);
    expect(DEFAULT_WITNESS_SETTINGS.ambienceVolume).toBeGreaterThan(0);
  });
});
