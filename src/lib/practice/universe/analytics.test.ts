import { describe, expect, it } from "vitest";
import {
  domainMastery,
  familyMastery,
  practiceAnalytics,
  practiceDistribution,
  practiceInsights,
  practiceMomentum,
} from "./analytics";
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

describe("practice momentum", () => {
  const NOW = new Date("2026-12-30T15:00:00.000Z");
  const hoursAgo = (hours: number) =>
    new Date(NOW.getTime() - hours * 3600 * 1000).toISOString();

  it("returns zeros and an empty 30-day trend", () => {
    const momentum = practiceMomentum(emptyStore(), NOW);
    expect(momentum.currentStreak).toBe(0);
    expect(momentum.longestStreak).toBe(0);
    expect(momentum.practicedToday).toBe(false);
    expect(momentum.lastPracticeDate).toBeNull();
    expect(momentum.dueCount).toBe(0);
    expect(momentum.dueNextAt).toBeNull();
    expect(momentum.trend).toHaveLength(30);
    expect(momentum.trend[29].date).toBe("2026-12-30");
    expect(momentum.trend.every((point) => point.count === 0 && point.minutes === 0)).toBe(true);
  });

  it("aggregates streaks, minutes, due reviews and the 30-day trend", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", { completedAt: hoursAgo(1), durationSec: 600 }),
      makeEntry("observation:L0:2", { completedAt: hoursAgo(20), durationSec: 300, attempts: 3 }),
      makeEntry("observation:L0:3", { completedAt: hoursAgo(44), durationSec: 300, attempts: 3 }),
      makeEntry("hatha-yoga:L0:1", { completedAt: hoursAgo(240), durationSec: 600 }),
    ]);
    const momentum = practiceMomentum(evidence, NOW);
    expect(momentum.currentStreak).toBe(3);
    expect(momentum.longestStreak).toBe(3);
    expect(momentum.practicedToday).toBe(true);
    expect(momentum.activeDaysLast7).toBe(3);
    expect(momentum.activeDaysLast30).toBe(4);
    expect(momentum.totalEntries).toBe(4);
    expect(momentum.totalMinutes).toBe(30);
    expect(momentum.dueCount).toBe(1);
    expect(momentum.dueNextAt).toBeTruthy();
    expect(momentum.trend).toHaveLength(30);
    expect(momentum.trend[29]).toEqual({ date: "2026-12-30", count: 1, minutes: 10 });
    expect(momentum.trend[27].count).toBe(1);
    expect(momentum.trend[19].count).toBe(1);
  });
});

describe("practice distribution", () => {
  it("is empty for a fresh store", () => {
    const distribution = practiceDistribution(emptyStore());
    expect(distribution.byLevel).toEqual({ L0: 0, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 });
    expect(distribution.byFamily).toHaveLength(12);
    expect(distribution.byFamily.every((family) => family.completed === 0)).toBe(true);
  });

  it("surfaces due reviews, unlock-ready levels, strength and growth edge", () => {
    const NOW = new Date("2026-12-30T15:00:00.000Z");
    const observationIds = Array.from(
      { length: 6 },
      (_, index) => `observation:L0:${index + 1}`,
    );
    const evidence = storeWith([
      ...observationIds.map((id) =>
        makeEntry(id, {
          selfReport: 9,
          confidence: 8,
          completedAt: "2026-12-30T14:00:00.000Z",
        }),
      ),
      makeEntry("hatha-yoga:L0:1", {
        selfReport: 3,
        confidence: 3,
        completedAt: "2026-12-20T10:00:00.000Z",
        integration: undefined,
      }),
    ]);
    const insights = practiceInsights(evidence, { now: NOW });
    expect(insights.dueCount).toBe(1);
    expect(insights.unlockReady).toEqual([
      { domainId: "observation", domainName: "Observation", level: "L1" },
    ]);
    expect(insights.strongestFamily?.familyId).toBe("consciousness-awareness");
    expect(insights.weakestFamily?.familyId).toBe("spiritual-yogic");
    expect(insights.items[0].kind).toBe("due-review");
    expect(insights.items.map((item) => item.kind)).toEqual(
      expect.arrayContaining([
        "due-review",
        "unlock-ready",
        "next-practice",
        "momentum",
        "strength",
        "gap",
      ]),
    );
    expect(insights.nextSession).not.toBeNull();
  });

  it("returns only the next practice insight for empty evidence", () => {
    const insights = practiceInsights(emptyStore(), { now: new Date("2026-12-30T15:00:00.000Z") });
    expect(insights.dueCount).toBe(0);
    expect(insights.strongestFamily).toBeNull();
    expect(insights.weakestFamily).toBeNull();
    expect(insights.unlockReady).toEqual([]);
    expect(insights.nextSession).not.toBeNull();
    expect(insights.items.map((item) => item.kind)).toEqual(["next-practice"]);
  });

  it("counts completed practices by level and family", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1"),
      makeEntry("observation:L0:2"),
      makeEntry("bhakti-yoga:L2:1"),
    ]);
    const distribution = practiceDistribution(evidence);
    expect(distribution.byLevel).toEqual({ L0: 2, L1: 0, L2: 1, L3: 0, L4: 0, L5: 0 });

    const consciousness = distribution.byFamily.find(
      (family) => family.familyId === "consciousness-awareness",
    );
    expect(consciousness).toMatchObject({ completed: 2, total: 960, percent: 0 });

    const spiritual = distribution.byFamily.find(
      (family) => family.familyId === "spiritual-yogic",
    );
    expect(spiritual).toMatchObject({ completed: 1, total: 1380 });
  });
});
