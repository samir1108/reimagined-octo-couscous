import { describe, expect, it } from "vitest";
import { format, subDays } from "date-fns";
import type { LifeEntryRow } from "@/lib/life/captureService";
import {
  EMPTY_DIARY_FILTERS,
  buildActivityGrid,
  computeDiaryStats,
  excerptAroundMatch,
  filterEntries,
  groupEntriesByDay,
  hasActiveFilters,
  highlightSegments,
  wordCount,
} from "@/lib/life/diaryInsights";

function entry(overrides: Partial<LifeEntryRow> & { id: string; content: string; created_at: string }): LifeEntryRow {
  return {
    title: null,
    entry_kind: "text",
    analysis_status: "complete",
    mood: null,
    source_channel: "text",
    duration_ms: null,
    ...overrides,
  };
}

const iso = (daysAgo: number) => subDays(new Date(), daysAgo).toISOString();

describe("diary filters", () => {
  const entries = [
    entry({ id: "a", content: "I walked by the river", entry_kind: "text", created_at: iso(0), mood: "Calm" }),
    entry({ id: "b", content: "A strange dream about flying", entry_kind: "dream", created_at: iso(1), analysis_status: "pending" }),
    entry({ id: "c", content: "Angry meeting at work about the quarterly planning", entry_kind: "emotion", created_at: iso(40), mood: "Angry" }),
  ];

  it("filters by kind", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, kind: "dream" });
    expect(result.map((e) => e.id)).toEqual(["b"]);
  });

  it("searches title and content case-insensitively", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, query: "RIVER" });
    expect(result.map((e) => e.id)).toEqual(["a"]);
  });

  it("filters unread entries", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, status: "unread" });
    expect(result.map((e) => e.id)).toEqual(["b"]);
  });

  it("filters by mood", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, mood: "Angry" });
    expect(result.map((e) => e.id)).toEqual(["c"]);
  });

  it("filters by range", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, range: "30d" });
    expect(result.map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("filters by exact day", () => {
    const result = filterEntries(entries, { ...EMPTY_DIARY_FILTERS, day: format(new Date(), "yyyy-MM-dd") });
    expect(result.map((e) => e.id)).toEqual(["a"]);
  });

  it("sorts oldest first and longest first", () => {
    expect(filterEntries(entries, { ...EMPTY_DIARY_FILTERS, sort: "oldest" }).map((e) => e.id)).toEqual(["c", "b", "a"]);
    expect(filterEntries(entries, { ...EMPTY_DIARY_FILTERS, sort: "longest" }).map((e) => e.id)).toEqual(["c", "b", "a"]);
  });

  it("detects active filters", () => {
    expect(hasActiveFilters(EMPTY_DIARY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_DIARY_FILTERS, query: "x" })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_DIARY_FILTERS, sort: "oldest" })).toBe(true);
  });
});

describe("diary stats", () => {
  it("counts words, kinds, moods and streaks", () => {
    const entries = [
      entry({ id: "1", content: "one two three", created_at: iso(0), mood: "Calm" }),
      entry({ id: "2", content: "one two", created_at: iso(1), entry_kind: "dream", mood: "Calm" }),
      entry({ id: "3", content: "one", created_at: iso(2), entry_kind: "dream" }),
      entry({ id: "4", content: "one two", created_at: iso(10), mood: "Angry" }),
    ];
    const stats = computeDiaryStats(entries);
    expect(stats.total).toBe(4);
    expect(stats.words).toBe(8);
    expect(stats.avgWords).toBe(2);
    expect(stats.activeDays).toBe(4);
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
    expect(stats.kindCounts).toEqual({ text: 2, dream: 2 });
    expect(stats.moodCounts[0]).toEqual({ mood: "Calm", count: 2 });
  });

  it("keeps a streak alive when the last entry was yesterday", () => {
    const stats = computeDiaryStats([
      entry({ id: "1", content: "a", created_at: iso(1) }),
      entry({ id: "2", content: "b", created_at: iso(2) }),
    ]);
    expect(stats.currentStreak).toBe(2);
  });

  it("returns empty stats for no entries", () => {
    const stats = computeDiaryStats([]);
    expect(stats.total).toBe(0);
    expect(stats.currentStreak).toBe(0);
    expect(stats.longestStreak).toBe(0);
    expect(stats.avgWords).toBe(0);
  });
});

describe("activity grid and grouping", () => {
  it("builds a chronological grid ending today", () => {
    const grid = buildActivityGrid([
      entry({ id: "1", content: "a", created_at: iso(0) }),
      entry({ id: "2", content: "b", created_at: iso(0) }),
    ]);
    expect(grid).toHaveLength(84);
    expect(grid[83].key).toBe(format(new Date(), "yyyy-MM-dd"));
    expect(grid[83].count).toBe(2);
    expect(grid[83].level).toBe(4);
    expect(grid[0].count).toBe(0);
    expect(grid[0].level).toBe(0);
  });

  it("groups entries into labelled day sections", () => {
    const entries = [
      entry({ id: "1", content: "a", created_at: iso(0) }),
      entry({ id: "2", content: "b", created_at: iso(0) }),
      entry({ id: "3", content: "c", created_at: iso(1) }),
    ];
    const groups = groupEntriesByDay(entries);
    expect(groups).toHaveLength(2);
    expect(groups[0].label).toBe("Today");
    expect(groups[0].entries).toHaveLength(2);
    expect(groups[1].label).toBe("Yesterday");
  });
});

describe("highlighting", () => {
  it("splits around every match", () => {
    const segments = highlightSegments("I walked by the river and saw a river", "river");
    expect(segments.filter((s) => s.match).map((s) => s.text)).toEqual(["river", "river"]);
    expect(segments.map((s) => s.text).join("")).toBe("I walked by the river and saw a river");
  });

  it("returns one non-matching segment when the query is empty", () => {
    expect(highlightSegments("hello", "")).toEqual([{ text: "hello", match: false }]);
  });

  it("returns an excerpt centred around the match", () => {
    const content = `${"a ".repeat(80)}needle ${"b ".repeat(80)}`;
    const excerpt = excerptAroundMatch(content, "needle", 40);
    expect(excerpt).toContain("needle");
    expect(excerpt.length).toBeLessThanOrEqual(50);
  });

  it("counts words safely", () => {
    expect(wordCount("   ")).toBe(0);
    expect(wordCount("one two  three")).toBe(3);
  });
});
