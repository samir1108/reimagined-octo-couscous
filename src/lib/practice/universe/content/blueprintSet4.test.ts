import { describe, expect, it } from "vitest";
import { composeDomainPractices } from "../composer";
import { getTaxonomyDomain, TAXONOMY_DOMAINS } from "../taxonomy";
import type { PracticeLevel } from "../types";
import { BLUEPRINTS_SET_1 } from "./blueprintSet1";
import { BLUEPRINTS_SET_2 } from "./blueprintSet2";
import { BLUEPRINTS_SET_3 } from "./blueprintSet3";
import { BLUEPRINTS_SET_4 } from "./blueprintSet4";
import { CURATED_DOMAIN_SEEDS, PRIORITY_SEEDS_1, PRIORITY_SEEDS_2 } from "./index";

const LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];
const FAMILIES_J_L = new Set([
  "creative-expressive",
  "existential-philosophical",
  "advanced-integration",
]);

describe("blueprint set 4 (families J-L)", () => {
  it("contains 35 unique domain blueprints in families J-L", () => {
    expect(BLUEPRINTS_SET_4).toHaveLength(35);
    const ids = BLUEPRINTS_SET_4.map((blueprint) => blueprint.domainId);
    expect(new Set(ids).size).toBe(35);
    for (const blueprint of BLUEPRINTS_SET_4) {
      const domain = getTaxonomyDomain(blueprint.domainId);
      expect(domain, blueprint.domainId).toBeDefined();
      expect(FAMILIES_J_L.has(domain?.familyId ?? ""), blueprint.domainId).toBe(true);
      expect(PRIORITY_SEEDS_1[blueprint.domainId], blueprint.domainId).toBeUndefined();
      expect(PRIORITY_SEEDS_2[blueprint.domainId], blueprint.domainId).toBeUndefined();
    }
  });

  it("does not overlap with blueprint sets 1, 2 and 3", () => {
    const used = new Set(
      [...BLUEPRINTS_SET_1, ...BLUEPRINTS_SET_2, ...BLUEPRINTS_SET_3].map(
        (blueprint) => blueprint.domainId,
      ),
    );
    for (const blueprint of BLUEPRINTS_SET_4) {
      expect(used.has(blueprint.domainId), blueprint.domainId).toBe(false);
    }
  });

  it("gives every level a non-empty unique set of seed titles", () => {
    for (const blueprint of BLUEPRINTS_SET_4) {
      for (const level of LEVELS) {
        const titles = blueprint.levelSeeds[level] ?? [];
        expect(titles.length, `${blueprint.domainId} ${level}`).toBeGreaterThanOrEqual(1);
        const keys = titles.map((title) => title.trim().toLowerCase());
        expect(new Set(keys).size, `${blueprint.domainId} ${level} unique`).toBe(keys.length);
        expect(keys.every((title) => title.length > 2)).toBe(true);
      }
    }
  });

  it("covers all 160 taxonomy domains with curated seeds or blueprints", () => {
    expect(Object.keys(CURATED_DOMAIN_SEEDS)).toHaveLength(160);
    for (const domain of TAXONOMY_DOMAINS) {
      expect(CURATED_DOMAIN_SEEDS[domain.id], domain.id).toBeDefined();
    }
  });

  it("composes every blueprint domain to 60 practices with anchors preserved", () => {
    for (const blueprint of BLUEPRINTS_SET_4) {
      const domain = getTaxonomyDomain(blueprint.domainId);
      if (!domain) continue;
      const specs = composeDomainPractices(domain, {
        seeds: CURATED_DOMAIN_SEEDS[blueprint.domainId],
      });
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
