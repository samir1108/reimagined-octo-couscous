import { describe, expect, it } from "vitest";
import {
  UNIVERSE_LEVELS,
  getDomainPractices,
  getLevelPractices,
  getUniversePracticeById,
  getUniversePractices,
  getUniverseStats,
} from "./library";
import { parsePracticeId } from "./ids";
import { TAXONOMY_DOMAINS } from "./taxonomy";
import { FLAGSHIP_MASTER_IDS, LIGHT_MASTER_IDS } from "./masters/roster";

describe("master practice universe library", () => {
  it("reports the full universe: 18 categories, 300 masters, 3,000 practices", () => {
    const stats = getUniverseStats();
    expect(stats.families).toBe(18);
    expect(stats.domains).toBe(300);
    expect(stats.practices).toBe(3000);
    expect(stats.practices).toBe(
      FLAGSHIP_MASTER_IDS.length * 14 +
        (300 - FLAGSHIP_MASTER_IDS.length - LIGHT_MASTER_IDS.length) * 10 +
        LIGHT_MASTER_IDS.length * 6,
    );
    const totalPerLevel = UNIVERSE_LEVELS.reduce((sum, level) => sum + stats.perLevel[level], 0);
    expect(totalPerLevel).toBe(3000);
  });

  it("gives flagship masters 14, standard masters 10 and light masters 6 practices", () => {
    expect(FLAGSHIP_MASTER_IDS).toHaveLength(40);
    expect(LIGHT_MASTER_IDS).toHaveLength(40);
    expect(getDomainPractices("ramana")).toHaveLength(14);
    expect(getDomainPractices("swatmarama")).toHaveLength(10);
    expect(getDomainPractices("mirror-maya")).toHaveLength(6);
    expect(getLevelPractices("ramana", "L0")).toHaveLength(3);
    expect(getLevelPractices("swatmarama", "L0")).toHaveLength(2);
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
    expect(ids.size).toBe(3000);
  });

  it("has unique titles per master and at least one practice per level", () => {
    for (const domain of TAXONOMY_DOMAINS) {
      const practices = getDomainPractices(domain.id);
      expect(practices.length, domain.id).toBeGreaterThanOrEqual(6);
      for (const level of UNIVERSE_LEVELS) {
        const levelPractices = practices.filter((spec) => spec.level === level);
        expect(levelPractices.length, `${domain.id} ${level}`).toBeGreaterThanOrEqual(1);
        const names = levelPractices.map((spec) => spec.name.toLowerCase());
        expect(new Set(names).size, `${domain.id} ${level}`).toBe(names.length);
      }
    }
  });

  it("attributes some practices to several masters", () => {
    const all = getUniversePractices();
    const coAttributed = all.filter((spec) => (spec.masterIds?.length ?? 0) > 1);
    expect(coAttributed.length).toBeGreaterThanOrEqual(750);
    for (const spec of all) {
      expect(spec.masterIds?.includes(spec.domainId), spec.id).toBe(true);
    }
  });

  it("resolves practices by id", () => {
    const spec = getUniversePracticeById("ramana:L0:1");
    expect(spec).toBeDefined();
    expect(spec?.masterIds?.includes("ramana")).toBe(true);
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
