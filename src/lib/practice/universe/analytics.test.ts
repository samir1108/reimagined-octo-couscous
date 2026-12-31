import { describe, expect, it } from "vitest";
import { domainMastery, familyMastery, practiceAnalytics } from "./analytics";
import { parsePracticeId } from "./ids";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

function emptyStore(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: "2026-01-01T00:00:00.000Z", entries: {} };
}

function makeEntry(
  practiceId: string,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  const parsed = parsePracticeId(practiceId);
  if (!parsed) throw new Error(`bad id ${practiceId}`);
  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt: "2026-01-01T10:00:00.000Z",
    selfReport: 8,
    confidence: 7,
    attempts: 1,
    integration: "Reading",
    ...overrides,
  };
}

function storeWith(entries: PracticeEvidenceEntryV3[]): PracticeEvidenceV3 {
  return {
    version: 3,
    updatedAt: "2026-01-01T00:00:00.000Z",
    entries: Object.fromEntries(entries.map((entry) => [entry.practiceId, entry])),
  };
}

describe("practice analytics", () => {
  it("reports a clean slate for empty evidence", () => {
    const analytics = practiceAnalytics(emptyStore());
    expect(analytics.families).toHaveLength(12);
    expect(analytics.domains).toHaveLength(160);
    expect(analytics.totals).toEqual({
      families: 12,
      domains: 160,
      startedDomains: 0,
      completedPractices: 0,
      totalPractices: 10320,
      percent: 0,
      sampleSize: 0,
      masteredLevels: 0,
    });
    expect(analytics.levelDistribution).toEqual({
      L0: 160,
      L1: 0,
      L2: 0,
      L3: 0,
      L4: 0,
      L5: 0,
    });
    for (const family of analytics.families) {
      expect(family.signal).toBe("untouched");
      expect(family.confidenceLevel).toBe("none");
      expect(family.strongestDomainId).toBeNull();
      expect(family.weakestDomainId).toBeNull();
    }
  });

  it("aggregates domain mastery rows from evidence", () => {
    const observationIds = Array.from(
      { length: 8 },
      (_, index) => `observation:L0:${index + 1}`,
    );
    const evidence = storeWith([
      ...observationIds.map((id) => makeEntry(id, { selfReport: 9, confidence: 8 })),
      makeEntry("hatha-yoga:L0:1", { selfReport: 4, confidence: 3 }),
      makeEntry("hatha-yoga:L0:2", { selfReport: 4, confidence: 3 }),
    ]);
    const analytics = practiceAnalytics(evidence);

    const observation = analytics.domains.find((row) => row.domainId === "observation");
    expect(observation).toMatchObject({
      currentLevel: "L1",
      completed: 8,
      total: 90,
      percent: 9,
      sampleSize: 8,
      averageSelfReport: 9,
      averageConfidence: 8,
      capabilityScore: 0.85,
      signal: "strength",
    });
    expect(observation?.nextPracticeId).toBe("observation:L1:1");

    const hatha = analytics.domains.find((row) => row.domainId === "hatha-yoga");
    expect(hatha).toMatchObject({
      currentLevel: "L0",
      completed: 2,
      total: 60,
      percent: 3,
      signal: "uncertainty",
      capabilityScore: 0.35,
    });

    expect(analytics.totals.startedDomains).toBe(2);
    expect(analytics.totals.completedPractices).toBe(10);
    expect(analytics.totals.sampleSize).toBe(10);
    expect(analytics.totals.masteredLevels).toBe(1);
    expect(analytics.levelDistribution.L1).toBe(1);
    expect(analytics.levelDistribution.L0).toBe(159);
  });

  it("builds family mastery rows with level, confidence and strongest/weakest domains", () => {
    const observationIds = Array.from(
      { length: 8 },
      (_, index) => `observation:L0:${index + 1}`,
    );
    const evidence = storeWith([
      ...observationIds.map((id) => makeEntry(id, { selfReport: 9, confidence: 8 })),
      makeEntry("breath-awareness:L0:1", { selfReport: 3, confidence: 3 }),
      makeEntry("breath-awareness:L0:2", { selfReport: 3, confidence: 3 }),
      makeEntry("breath-awareness:L0:3", { selfReport: 3, confidence: 3 }),
    ]);
    const analytics = practiceAnalytics(evidence);

    const consciousness = analytics.families.find(
      (row) => row.familyId === "consciousness-awareness",
    );
    expect(consciousness).toMatchObject({
      startedDomains: 2,
      completedPractices: 11,
      averageLevelIndex: 0.5,
      masteredLevels: 1,
      sampleSize: 11,
      signal: "strength",
      confidenceLevel: "medium",
      strongestDomainId: "observation",
      weakestDomainId: "breath-awareness",
    });
    expect(consciousness?.capabilityScore).toBeGreaterThan(0.4);
    expect(consciousness?.capabilityScore).toBeLessThan(0.7);

    const spiritual = analytics.families.find((row) => row.familyId === "spiritual-yogic");
    expect(spiritual?.startedDomains).toBe(0);
    expect(spiritual?.strongestDomainId).toBeNull();
  });

  it("exposes the same data through the helper accessors", () => {
    const evidence = storeWith([makeEntry("observation:L0:1")]);
    expect(domainMastery(evidence)).toHaveLength(160);
    expect(familyMastery(evidence)).toHaveLength(12);
    expect(domainMastery(evidence)[0].domainId).toBe("bhakti-yoga");
  });
});
