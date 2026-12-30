import { describe, expect, it } from "vitest";
import { composeDomainPractices } from "../composer";
import { getTaxonomyDomain } from "../taxonomy";
import type { PracticeLevel } from "../types";
import { BLUEPRINTS_SET_1 } from "./blueprintSet1";
import { mergeDomainSeeds, seedsFromBlueprints } from "./blueprints";
import { CURATED_DOMAIN_SEEDS, PRIORITY_SEEDS_1, PRIORITY_SEEDS_2 } from "./index";

const LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];
const FAMILIES_A_C = new Set([
  "spiritual-yogic",
  "consciousness-awareness",
  "psychological-emotional",
]);

describe("blueprint set 1 (families A-C)", () => {
  it("contains 38 unique domain blueprints in families A-C", () => {
    expect(BLUEPRINTS_SET_1).toHaveLength(38);
    const ids = BLUEPRINTS_SET_1.map((blueprint) => blueprint.domainId);
    expect(new Set(ids).size).toBe(38);
    for (const blueprint of BLUEPRINTS_SET_1) {
      const domain = getTaxonomyDomain(blueprint.domainId);
      expect(domain, blueprint.domainId).toBeDefined();
      expect(FAMILIES_A_C.has(domain?.familyId ?? ""), blueprint.domainId).toBe(true);
      expect(PRIORITY_SEEDS_1[blueprint.domainId], blueprint.domainId).toBeUndefined();
      expect(PRIORITY_SEEDS_2[blueprint.domainId], blueprint.domainId).toBeUndefined();
    }
  });

  it("gives every level a non-empty unique set of seed titles", () => {
    for (const blueprint of BLUEPRINTS_SET_1) {
      for (const level of LEVELS) {
        const titles = blueprint.levelSeeds[level] ?? [];
        expect(titles.length, `${blueprint.domainId} ${level}`).toBeGreaterThanOrEqual(1);
        const keys = titles.map((title) => title.trim().toLowerCase());
        expect(new Set(keys).size, `${blueprint.domainId} ${level} unique`).toBe(keys.length);
        expect(keys.every((title) => title.length > 2)).toBe(true);
      }
    }
  });

  it("converts blueprints into seeds and merges without duplicates", () => {
    const seeds = seedsFromBlueprints(BLUEPRINTS_SET_1);
    expect(Object.keys(seeds)).toHaveLength(38);
    expect(seeds["hatha-yoga"].L0?.[0].name).toBe("Find a steady seated posture");

    const merged = mergeDomainSeeds(
      { ...PRIORITY_SEEDS_1, ...PRIORITY_SEEDS_2 },
      seeds,
    );
    expect(Object.keys(merged)).toHaveLength(24 + 38);
    for (const blueprint of BLUEPRINTS_SET_1) {
      expect(CURATED_DOMAIN_SEEDS[blueprint.domainId]).toBeDefined();
    }
  });

  it("composes every blueprint domain to 60 practices with anchors preserved", () => {
    for (const blueprint of BLUEPRINTS_SET_1) {
      const domain = getTaxonomyDomain(blueprint.domainId);
      if (!domain) continue;
      const specs = composeDomainPractices(domain, { seeds: CURATED_DOMAIN_SEEDS[blueprint.domainId] });
      expect(specs, blueprint.domainId).toHaveLength(60);

      for (const level of LEVELS) {
        const levelSpecs = specs.filter((spec) => spec.level === level);
        expect(levelSpecs, `${blueprint.domainId} ${level}`).toHaveLength(10);
        const names = levelSpecs.map((spec) => spec.name.toLowerCase());
        expect(new Set(names).size, `${blueprint.domainId} ${level} unique`).toBe(10);

        for (const title of blueprint.levelSeeds[level] ?? []) {
          expect(
            levelSpecs.some((spec) => spec.name.toLowerCase() === title.toLowerCase()),
            `${blueprint.domainId} ${level} ${title}`,
          ).toBe(true);
        }
      }
    }
  });
});
