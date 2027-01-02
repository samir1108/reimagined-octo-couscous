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

describe("master practice analytics", () => {
  it("reports a clean slate for empty evidence", () => {
    const analytics = practiceAnalytics(emptyStore());
    expect(analytics.families).toHaveLength(18);
    expect(analytics.domains).toHaveLength(300);
    expect(analytics.totals).toEqual({
      families: 18,
      domains: 300,
      startedDomains: 0,
      completedPractices: 0,
      totalPractices: 3000,
      percent: 0,
      sampleSize: 0,
      masteredLevels: 0,
    });
    expect(analytics.levelDistribution).toEqual({
      L0: 300,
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

  it("aggregates master mastery rows from evidence", () => {
    const ramanaIds = ["ramana:L0:1", "ramana:L0:2", "ramana:L0:3"];
    const evidence = storeWith([
      ...ramanaIds.map((id) => makeEntry(id, { selfReport: 9, confidence: 8 })),
      makeEntry("swatmarama:L0:1", { selfReport: 4, confidence: 3 }),
    ]);
    const analytics = practiceAnalytics(evidence);

    const ramana = analytics.domains.find((row) => row.domainId === "ramana");
    expect(ramana).toMatchObject({
      currentLevel: "L1",
      completed: 3,
      total: 14,
      percent: 21,
      sampleSize: 3,
      averageSelfReport: 9,
      averageConfidence: 8,
      capabilityScore: 0.85,
      signal: "strength",
    });
    expect(ramana?.nextPracticeId).toBe("ramana:L1:1");

    const swatmarama = analytics.domains.find((row) => row.domainId === "swatmarama");
    expect(swatmarama).toMatchObject({
      currentLevel: "L0",
      completed: 1,
      total: 10,
      percent: 10,
      signal: "uncertainty",
      capabilityScore: 0.35,
    });

    expect(analytics.totals.startedDomains).toBe(2);
    expect(analytics.totals.completedPractices).toBe(4);
    expect(analytics.totals.sampleSize).toBe(4);
    expect(analytics.totals.masteredLevels).toBe(1);
    expect(analytics.levelDistribution.L1).toBe(1);
    expect(analytics.levelDistribution.L0).toBe(299);
  });

  it("builds family mastery rows with strongest/weakest masters", () => {
    const evidence = storeWith([
      ...["ramana:L0:1", "ramana:L0:2", "ramana:L0:3"].map((id) =>
        makeEntry(id, { selfReport: 9, confidence: 8 }),
      ),
      makeEntry("poonja:L0:1", { selfReport: 3, confidence: 3 }),
      makeEntry("poonja:L0:2", { selfReport: 3, confidence: 3 }),
    ]);
    const analytics = practiceAnalytics(evidence);

    const vedanta = analytics.families.find(
      (row) => row.familyId === "self-inquiry-vedanta",
    );
    expect(vedanta).toMatchObject({
      startedDomains: 2,
      completedPractices: 5,
      sampleSize: 5,
      masteredLevels: 1,
      strongestDomainId: "ramana",
      weakestDomainId: "poonja",
    });

    const bhakti = analytics.families.find((row) => row.familyId === "bhakti-devotion");
    expect(bhakti?.startedDomains).toBe(0);
    expect(bhakti?.strongestDomainId).toBeNull();
  });

  it("exposes the same data through the helper accessors", () => {
    const evidence = storeWith([makeEntry("ramana:L0:1")]);
    expect(domainMastery(evidence)).toHaveLength(300);
    expect(familyMastery(evidence)).toHaveLength(18);
    expect(domainMastery(evidence)[0].domainId).toBe("adiyogi");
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
      makeEntry("ramana:L0:1", { completedAt: hoursAgo(1), durationSec: 600 }),
      makeEntry("ramana:L0:2", { completedAt: hoursAgo(20), durationSec: 300, attempts: 3 }),
      makeEntry("ramana:L0:3", { completedAt: hoursAgo(44), durationSec: 300, attempts: 3 }),
      makeEntry("swatmarama:L0:1", { completedAt: hoursAgo(240), durationSec: 600 }),
    ]);
    const momentum = practiceMomentum(evidence, NOW);
    expect(momentum.currentStreak).toBe(3);
    expect(momentum.longestStreak).toBe(3);
    expect(momentum.practicedToday).toBe(true);
    expect(momentum.activeDaysLast7).toBe(3);
    expect(momentum.activeDaysLast30).toBe(4);
    expect(momentum.totalEntries).toBe(4);
    expect(momentum.totalMinutes).toBe(30);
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
    expect(distribution.byFamily).toHaveLength(18);
    expect(distribution.byFamily.every((family) => family.completed === 0)).toBe(true);
  });

  it("surfaces due reviews, unlock-ready levels, strength and growth edge", () => {
    const NOW = new Date("2026-12-30T15:00:00.000Z");
    const evidence = storeWith([
      ...["ramana:L0:1", "ramana:L0:2", "ramana:L0:3"].map((id) =>
        makeEntry(id, {
          selfReport: 9,
          confidence: 8,
          completedAt: "2026-12-30T14:00:00.000Z",
        }),
      ),
      makeEntry("swatmarama:L0:1", {
        selfReport: 3,
        confidence: 3,
        completedAt: "2026-12-20T10:00:00.000Z",
        integration: undefined,
      }),
    ]);
    const insights = practiceInsights(evidence, { now: NOW });
    expect(insights.dueCount).toBe(1);
    expect(insights.unlockReady).toEqual([
      { domainId: "ramana", domainName: "Ramana Maharshi", level: "L1" },
    ]);
    expect(insights.items[0].kind).toBe("due-review");
    expect(insights.items.map((item) => item.kind)).toEqual(
      expect.arrayContaining(["due-review", "unlock-ready", "next-practice"]),
    );
    expect(insights.nextSession).not.toBeNull();
  });

  it("returns only the next practice insight for empty evidence", () => {
    const insights = practiceInsights(emptyStore(), {
      now: new Date("2026-12-30T15:00:00.000Z"),
    });
    expect(insights.dueCount).toBe(0);
    expect(insights.strongestFamily).toBeNull();
    expect(insights.weakestFamily).toBeNull();
    expect(insights.unlockReady).toEqual([]);
    expect(insights.nextSession).not.toBeNull();
    expect(insights.items.map((item) => item.kind)).toEqual(["next-practice"]);
  });

  it("counts completed practices by level and family", () => {
    const evidence = storeWith([
      makeEntry("ramana:L0:1"),
      makeEntry("ramana:L0:2"),
      makeEntry("chaitanya:L2:1"),
    ]);
    const distribution = practiceDistribution(evidence);
    expect(distribution.byLevel).toEqual({ L0: 2, L1: 0, L2: 1, L3: 0, L4: 0, L5: 0 });

    const vedanta = distribution.byFamily.find(
      (family) => family.familyId === "self-inquiry-vedanta",
    );
    expect(vedanta?.completed).toBe(2);

    const bhakti = distribution.byFamily.find((family) => family.familyId === "bhakti-devotion");
    expect(bhakti?.completed).toBe(1);
  });
});
