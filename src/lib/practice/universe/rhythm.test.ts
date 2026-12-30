import { describe, expect, it } from "vitest";
import { parsePracticeId } from "./ids";
import {
  dueReviewEntries,
  isDueForReview,
  nextReviewAt,
  reviewIntervalDays,
  rhythmStats,
} from "./rhythm";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

const NOW = new Date("2026-12-30T15:00:00.000Z");

function dayKey(daysAgo: number): string {
  return new Date(NOW.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function makeEntry(
  practiceId: string,
  daysAgo = 0,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  const parsed = parsePracticeId(practiceId);
  if (!parsed) throw new Error(`bad id ${practiceId}`);
  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt: `${dayKey(daysAgo)}T10:00:00.000Z`,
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
    updatedAt: NOW.toISOString(),
    entries: Object.fromEntries(entries.map((entry) => [entry.practiceId, entry])),
  };
}

describe("spaced repetition intervals", () => {
  it("maps attempts to 1/3/7/14/30 days", () => {
    expect([1, 2, 3, 4, 5, 9].map(reviewIntervalDays)).toEqual([1, 3, 7, 14, 30, 30]);
  });

  it("computes the next review date", () => {
    const entry = makeEntry("observation:L0:1", 5);
    expect(nextReviewAt(entry)).toBe(`${dayKey(4)}T10:00:00.000Z`);
    expect(nextReviewAt({ ...entry, completedAt: "invalid" })).toBeNull();
  });

  it("builds a due queue ordered by overdue time", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 5),
      makeEntry("hatha-yoga:L0:1", 2),
      makeEntry("gratitude:L0:1", 4, { attempts: 3 }),
    ]);
    const due = dueReviewEntries(evidence, NOW);
    expect(due.map((item) => item.entry.practiceId)).toEqual([
      "observation:L0:1",
      "hatha-yoga:L0:1",
    ]);
    expect(due[0].nextReviewAt).toBe(`${dayKey(4)}T10:00:00.000Z`);
    expect(due[0].overdueMs).toBeGreaterThan(0);
  });

  it("respects longer intervals for repeated practice", () => {
    const repeated = makeEntry("observation:L0:1", 5, { attempts: 3 });
    expect(isDueForReview(repeated, NOW)).toBe(false);
    expect(dueReviewEntries(storeWith([repeated]), NOW)).toHaveLength(0);
  });
});

describe("streaks and consistency", () => {
  it("returns zeros for empty evidence", () => {
    const stats = rhythmStats({ version: 3, updatedAt: NOW.toISOString(), entries: {} }, NOW);
    expect(stats).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      lastPracticeDate: null,
      practicedToday: false,
      activeDaysLast7: 0,
      activeDaysLast30: 0,
      weeklyConsistency: 0,
      totalEntries: 0,
      totalMinutes: 0,
      averageSelfReport: 0,
      averageConfidence: 0,
    });
  });

  it("counts a streak that includes today", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 0),
      makeEntry("observation:L0:2", 1),
      makeEntry("observation:L0:3", 2),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
    expect(stats.practicedToday).toBe(true);
    expect(stats.activeDaysLast7).toBe(3);
    expect(stats.activeDaysLast30).toBe(3);
    expect(stats.weeklyConsistency).toBe(0.43);
    expect(stats.lastPracticeDate).toBe(dayKey(0));
  });

  it("keeps the streak alive from yesterday when today is not done yet", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 1),
      makeEntry("observation:L0:2", 2),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.currentStreak).toBe(2);
    expect(stats.practicedToday).toBe(false);
    expect(stats.lastPracticeDate).toBe(dayKey(1));
  });

  it("finds the longest streak across gaps", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 1),
      makeEntry("observation:L0:2", 3),
      makeEntry("observation:L0:3", 4),
      makeEntry("observation:L0:4", 5),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.currentStreak).toBe(1);
    expect(stats.longestStreak).toBe(3);
    expect(stats.activeDaysLast7).toBe(4);
  });

  it("counts multiple entries on the same day as one active day", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 1),
      makeEntry("observation:L0:2", 1),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.currentStreak).toBe(1);
    expect(stats.longestStreak).toBe(1);
    expect(stats.activeDaysLast7).toBe(1);
    expect(stats.totalEntries).toBe(2);
  });

  it("separates active days in the last 7 vs last 30 days", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 0),
      makeEntry("observation:L0:2", 20),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.activeDaysLast7).toBe(1);
    expect(stats.activeDaysLast30).toBe(2);
  });

  it("sums minutes and averages scores", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 0, { durationSec: 300, selfReport: 8, confidence: 6 }),
      makeEntry("observation:L0:2", 0, { durationSec: 600, selfReport: 6, confidence: 8 }),
    ]);
    const stats = rhythmStats(evidence, NOW);
    expect(stats.totalMinutes).toBe(15);
    expect(stats.averageSelfReport).toBe(7);
    expect(stats.averageConfidence).toBe(7);
  });
});
