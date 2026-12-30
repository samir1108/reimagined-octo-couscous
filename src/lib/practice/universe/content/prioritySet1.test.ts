import { describe, expect, it } from "vitest";
import { composeDomainPractices } from "../composer";
import { getTaxonomyDomain } from "../taxonomy";
import type { PracticeLevel } from "../types";
import { PRIORITY_SEEDS_1 } from "./prioritySet1";

const LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

const EXPECTED_DOMAINS = [
  "observation",
  "self-inquiry",
  "bhakti-yoga",
  "karma-yoga",
  "jnana-yoga",
  "raja-yoga",
  "kriya-yoga",
  "tantra",
  "neuroscience",
  "emotional-intelligence",
  "relationship-intelligence",
  "financial-intelligence",
];

describe("priority content set 1", () => {
  it("covers the 12 priority domains", () => {
    expect(Object.keys(PRIORITY_SEEDS_1).sort()).toEqual([...EXPECTED_DOMAINS].sort());
  });

  it("gives every level at least one complete curated seed", () => {
    for (const [domainId, levels] of Object.entries(PRIORITY_SEEDS_1)) {
      for (const level of LEVELS) {
        const seeds = levels[level] ?? [];
        expect(seeds.length, `${domainId} ${level}`).toBeGreaterThanOrEqual(1);
        for (const seed of seeds) {
          expect(seed.name.length, `${domainId} ${level}`).toBeGreaterThan(2);
          expect(seed.objective?.length ?? 0, `${domainId} ${level} objective`).toBeGreaterThan(10);
          expect(seed.instructions?.length ?? 0, `${domainId} ${level} instructions`).toBeGreaterThanOrEqual(3);
          expect(seed.instructions?.length ?? 0, `${domainId} ${level} instructions`).toBeLessThanOrEqual(6);
        }
      }
    }
  });

  it("keeps the user's specified anchor practices at the right levels", () => {
    expect(PRIORITY_SEEDS_1.observation.L0?.[0].name).toBe("30-second surroundings observation");
    expect(PRIORITY_SEEDS_1.observation.L4?.[0].name).toBe("Real-time reaction observation");
    expect(PRIORITY_SEEDS_1["self-inquiry"].L1?.[0].name).toBe("Who is experiencing this thought?");
    expect(PRIORITY_SEEDS_1["bhakti-yoga"].L2?.[0].name).toBe("Mantra or nama-japa");
    expect(PRIORITY_SEEDS_1["karma-yoga"].L3?.[0].name).toBe("Observe attachment to results");
    expect(PRIORITY_SEEDS_1["jnana-yoga"].L3?.[0].name).toBe("Neti-Neti contemplation");
    expect(PRIORITY_SEEDS_1["raja-yoga"].L2?.[0].name).toBe("5-minute Dharana");
    expect(PRIORITY_SEEDS_1.tantra.L1?.[0].name).toBe("Sensory awareness meditation");
    expect(PRIORITY_SEEDS_1.neuroscience.L5?.[0].name).toBe("Evaluate behavioural changes using evidence");
    expect(PRIORITY_SEEDS_1["emotional-intelligence"].L4?.[0].name).toBe("Respond rather than react");
    expect(PRIORITY_SEEDS_1["relationship-intelligence"].L2?.[0].name).toBe("Practice active listening");
    expect(PRIORITY_SEEDS_1["financial-intelligence"].L2?.[0].name).toBe("Create a basic budget");
  });

  it("composes each curated domain to 10 practices per level with anchors preserved", () => {
    for (const domainId of EXPECTED_DOMAINS) {
      const domain = getTaxonomyDomain(domainId);
      expect(domain, domainId).toBeDefined();
      if (!domain) continue;
      const seeds = PRIORITY_SEEDS_1[domainId];
      const specs = composeDomainPractices(domain, { seeds });

      expect(specs, domainId).toHaveLength(60);
      for (const level of LEVELS) {
        const levelSpecs = specs.filter((spec) => spec.level === level);
        expect(levelSpecs, `${domainId} ${level}`).toHaveLength(10);
        const names = levelSpecs.map((spec) => spec.name.toLowerCase());
        expect(new Set(names).size, `${domainId} ${level} uniqueness`).toBe(10);

        for (const seed of seeds[level] ?? []) {
          const anchor = levelSpecs.find(
            (spec) => spec.name.toLowerCase() === seed.name.trim().toLowerCase(),
          );
          expect(anchor, `${domainId} ${level} anchor ${seed.name}`).toBeDefined();
          expect(anchor?.objective).toBe(seed.objective);
          expect(anchor?.instructions).toEqual(seed.instructions);
        }
      }
    }
  });
});
