import { describe, expect, it } from "vitest";
import { composeDomainPractices } from "../composer";
import { getTaxonomyDomain } from "../taxonomy";
import type { PracticeLevel } from "../types";
import { PRIORITY_SEEDS_2 } from "./prioritySet2";

const LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

const EXPECTED_DOMAINS = [
  "work-intelligence",
  "health-intelligence",
  "shadow-work",
  "memory",
  "creative-thinking",
  "compassion",
  "discipline",
  "fear-intelligence",
  "communication",
  "resilience",
  "purpose",
  "gratitude",
];

describe("priority content set 2", () => {
  it("covers the 12 priority domains", () => {
    expect(Object.keys(PRIORITY_SEEDS_2).sort()).toEqual([...EXPECTED_DOMAINS].sort());
  });

  it("gives every level at least one complete curated seed", () => {
    for (const [domainId, levels] of Object.entries(PRIORITY_SEEDS_2)) {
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

  it("keeps the specified anchor practices at the right levels", () => {
    expect(PRIORITY_SEEDS_2["work-intelligence"].L0?.[0].name).toBe("Identify daily priorities");
    expect(PRIORITY_SEEDS_2["work-intelligence"].L1?.[0].name).toBe("15-minute focused work");
    expect(PRIORITY_SEEDS_2["health-intelligence"].L0?.[0].name).toBe("Basic health awareness");
    expect(PRIORITY_SEEDS_2["shadow-work"].L2?.[0].name).toBe("Journal patterns");
    expect(PRIORITY_SEEDS_2.memory.L3?.[0].name).toBe("Spaced repetition");
    expect(PRIORITY_SEEDS_2["creative-thinking"].L4?.[0].name).toBe("Complete projects");
    expect(PRIORITY_SEEDS_2.compassion.L3?.[0].name).toBe("Perspective taking");
    expect(PRIORITY_SEEDS_2.discipline.L3?.[0].name).toBe("Remove friction");
    expect(PRIORITY_SEEDS_2["fear-intelligence"].L4?.[0].name).toBe("Make values-based decisions");
    expect(PRIORITY_SEEDS_2.communication.L4?.[0].name).toBe("Handle difficult conversations");
    expect(PRIORITY_SEEDS_2.resilience.L5?.[0].name).toBe("Sustain adaptive coping");
    expect(PRIORITY_SEEDS_2.purpose.L2?.[0].name).toBe("Write purpose statement");
    expect(PRIORITY_SEEDS_2.gratitude.L1?.[0].name).toBe("Gratitude journal");
  });

  it("composes each curated domain to 10 practices per level with anchors preserved", () => {
    for (const domainId of EXPECTED_DOMAINS) {
      const domain = getTaxonomyDomain(domainId);
      expect(domain, domainId).toBeDefined();
      if (!domain) continue;
      const seeds = PRIORITY_SEEDS_2[domainId];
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
