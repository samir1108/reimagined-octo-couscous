import { describe, expect, it } from "vitest";
import {
  DEFAULT_PRACTICES_PER_LEVEL,
  PRIORITY_DOMAIN_IDS,
  PRIORITY_PRACTICES_PER_LEVEL,
  UNIVERSE_LEVELS,
  getDomainPractices,
  getLevelPractices,
  getUniversePracticeById,
  getUniversePractices,
  getUniverseStats,
} from "./library";
import { parsePracticeId } from "./ids";
import { TAXONOMY_DOMAINS } from "./taxonomy";

describe("practice universe library", () => {
  it("reports the full universe: 12 families, 160 domains, 10,320 practices", () => {
    const stats = getUniverseStats();
    expect(stats.families).toBe(12);
    expect(stats.domains).toBe(160);
    expect(stats.practices).toBe(24 * 6 * 15 + 136 * 6 * 10);
    expect(stats.practices).toBe(10320);
    for (const level of UNIVERSE_LEVELS) {
      expect(stats.perLevel[level]).toBe(24 * 15 + 136 * 10);
    }
  });

  it("gives priority domains 15 practices per level and the rest 10", () => {
    expect(PRIORITY_DOMAIN_IDS.size).toBe(24);
    expect(getDomainPractices("observation")).toHaveLength(6 * PRIORITY_PRACTICES_PER_LEVEL);
    expect(getDomainPractices("hatha-yoga")).toHaveLength(6 * DEFAULT_PRACTICES_PER_LEVEL);
    expect(getLevelPractices("observation", "L2")).toHaveLength(15);
    expect(getLevelPractices("hatha-yoga", "L2")).toHaveLength(10);
  });

  it("has globally unique, valid practice ids", () => {
    const all = getUniversePractices();
    const ids = new Set<string>();
    for (const spec of all) {
      expect(ids.has(spec.id)).toBe(false);
      ids.add(spec.id);
      const parsed = parsePracticeId(spec.id);
      expect(parsed).not.toBeNull();
      expect(parsed?.domainId).toBe(spec.domainId);
      expect(parsed?.level).toBe(spec.level);
    }
    expect(ids.size).toBe(10320);
  });

  it("has at least 10 unique titles per level for all 160 domains", () => {
    for (const domain of TAXONOMY_DOMAINS) {
      const practices = getDomainPractices(domain.id);
      expect(practices.length, domain.id).toBeGreaterThanOrEqual(60);
      for (const level of UNIVERSE_LEVELS) {
        const levelPractices = practices.filter((spec) => spec.level === level);
        expect(levelPractices.length, `${domain.id} ${level}`).toBeGreaterThanOrEqual(10);
        const names = levelPractices.map((spec) => spec.name.toLowerCase());
        expect(new Set(names).size, `${domain.id} ${level}`).toBe(names.length);
      }
    }
  });

  it("resolves practices by id and keeps curated anchors", () => {
    const spec = getUniversePracticeById("observation:L0:1");
    expect(spec).toBeDefined();
    expect(spec?.name).toBe("30-second surroundings observation");
    expect(spec?.instructions.length).toBeGreaterThanOrEqual(3);
    expect(getUniversePracticeById("missing:L0:1")).toBeUndefined();
  });

  it("gives every practice a complete schema", () => {
    for (const spec of getUniversePractices()) {
      expect(spec.objective.length).toBeGreaterThan(10);
      expect(spec.instructions.length).toBeGreaterThanOrEqual(3);
      expect(spec.instructions.length).toBeLessThanOrEqual(6);
      expect(spec.inputs.length).toBeGreaterThanOrEqual(1);
      expect(spec.outputs.length).toBeGreaterThanOrEqual(1);
      expect(spec.durationSec).toBeGreaterThan(0);
      expect(spec.progression.unlockCondition.length).toBeGreaterThan(5);
    }
  });
});
