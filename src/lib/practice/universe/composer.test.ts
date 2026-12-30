import { describe, expect, it } from "vitest";
import { composeAllPractices, composeDomainPractices } from "./composer";
import { getTaxonomyDomain } from "./taxonomy";
import type { PracticeLevel, PracticeSpec } from "./types";

const LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

const observation = getTaxonomyDomain("observation")!;

function uniqueCount(values: string[]): number {
  return new Set(values).size;
}

describe("practice composer", () => {
  it("composes 60 unique practices for one domain by default", () => {
    const specs = composeDomainPractices(observation);
    expect(specs).toHaveLength(60);
    expect(uniqueCount(specs.map((spec) => spec.id))).toBe(60);

    for (const level of LEVELS) {
      const levelSpecs = specs.filter((spec) => spec.level === level);
      expect(levelSpecs).toHaveLength(10);
      expect(uniqueCount(levelSpecs.map((spec) => spec.name.toLowerCase()))).toBe(10);
    }
  });

  it("fills every required schema field", () => {
    const specs = composeDomainPractices(observation);
    for (const spec of specs) {
      expect(spec.id).toContain(`observation:${spec.level}:`);
      expect(spec.domainId).toBe("observation");
      expect(spec.name.length).toBeGreaterThan(2);
      expect(spec.category.length).toBeGreaterThan(0);
      expect(spec.difficulty).toBeGreaterThanOrEqual(1);
      expect(spec.difficulty).toBeLessThanOrEqual(5);
      expect(spec.durationSec).toBeGreaterThan(0);
      expect(spec.objective.length).toBeGreaterThan(10);
      expect(spec.instructions.length).toBeGreaterThanOrEqual(3);
      expect(spec.instructions.length).toBeLessThanOrEqual(6);
      expect(spec.inputs.length).toBeGreaterThanOrEqual(1);
      expect(spec.outputs.length).toBeGreaterThanOrEqual(1);
      expect(spec.progression.unlockCondition.length).toBeGreaterThan(5);
      expect(spec.tags?.includes("consciousness-awareness")).toBe(true);
    }
  });

  it("chains progression from L0 to L5", () => {
    const specs = composeDomainPractices(observation);
    const byLevel = (level: PracticeLevel) => specs.filter((spec) => spec.level === level);
    expect(byLevel("L0")[0].progression.nextLevel).toBe("L1");
    expect(byLevel("L4")[0].progression.nextLevel).toBe("L5");
    expect(byLevel("L5")[0].progression.nextLevel).toBeNull();
  });

  it("scales the count per level and respects an explicit count", () => {
    const specs = composeDomainPractices(observation, { practicesPerLevel: 16 });
    expect(specs).toHaveLength(96);
    expect(uniqueCount(specs.map((spec) => spec.id))).toBe(96);
    const clamped = composeDomainPractices(observation, { practicesPerLevel: 99 });
    expect(clamped).toHaveLength(120);
  });

  it("is deterministic", () => {
    expect(composeDomainPractices(observation)).toEqual(composeDomainPractices(observation));
  });

  it("uses custom seeds first and fills the rest", () => {
    const specs = composeDomainPractices(observation, {
      seeds: {
        L0: [
          {
            name: "30-second surroundings observation",
            objective: "Notice the room around you.",
            instructions: ["Sit still.", "Look around.", "Name three things you see."],
            minutes: 1,
          },
        ],
      },
    });
    const l0 = specs.filter((spec) => spec.level === "L0");
    expect(l0).toHaveLength(10);
    expect(l0[0].name).toBe("30-second surroundings observation");
    expect(l0[0].durationSec).toBe(60);
    expect(l0[0].instructions[0]).toBe("Sit still.");
    expect(uniqueCount(l0.map((spec) => spec.name.toLowerCase()))).toBe(10);
  });

  it("composes the full 160-domain universe to 9,600 unique practices", () => {
    const specs = composeAllPractices();
    expect(specs).toHaveLength(9600);
    expect(uniqueCount(specs.map((spec) => spec.id))).toBe(9600);

    const grouped = new Map<string, PracticeSpec[]>();
    for (const spec of specs) {
      const key = `${spec.domainId}|${spec.level}`;
      const bucket = grouped.get(key);
      if (bucket) bucket.push(spec);
      else grouped.set(key, [spec]);
    }
    expect(grouped.size).toBe(160 * 6);
    for (const bucket of grouped.values()) {
      expect(bucket).toHaveLength(10);
      expect(uniqueCount(bucket.map((spec) => spec.name.toLowerCase()))).toBe(10);
    }
  });
});
