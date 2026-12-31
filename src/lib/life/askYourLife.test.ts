import { describe, expect, it } from "vitest";
import { askYourLife, questionKeywords } from "./askYourLife";
import type { LifeEntryRow } from "./captureService";

function entry(partial: Partial<LifeEntryRow>): LifeEntryRow {
  return {
    id: partial.id ?? "e1",
    title: partial.title ?? null,
    content: partial.content ?? "",
    entry_kind: partial.entry_kind ?? "text",
    analysis_status: partial.analysis_status ?? "complete",
    mood: partial.mood ?? null,
    source_channel: partial.source_channel ?? null,
    duration_ms: partial.duration_ms ?? null,
    created_at: partial.created_at ?? "2026-12-01T10:00:00.000Z",
  };
}

describe("questionKeywords", () => {
  it("drops stopwords and keeps meaningful words", () => {
    expect(questionKeywords("When do I feel anxious about work?")).toEqual([
      "anxious",
      "work",
    ]);
  });
});

describe("askYourLife", () => {
  const entries = [
    entry({
      id: "a",
      content: "I feel anxious before every meeting with my manager.",
      created_at: "2026-12-20T10:00:00.000Z",
    }),
    entry({
      id: "b",
      content: "Grateful for a quiet morning walk.",
      mood: "grateful",
      created_at: "2026-12-21T10:00:00.000Z",
    }),
    entry({
      id: "c",
      content: "Anxious again. Work pressure is heavy this week. Work deadlines.",
      created_at: "2026-12-22T10:00:00.000Z",
    }),
  ];

  it("returns nothing for a stopword-only question", () => {
    const result = askYourLife(entries, "what is it");
    expect(result.keywords).toEqual([]);
    expect(result.citations).toEqual([]);
  });

  it("finds and ranks matching entries with citations", () => {
    const result = askYourLife(entries, "When am I anxious about work?");
    expect(result.totalMatches).toBe(2);
    expect(result.citations[0].entryId).toBe("c");
    expect(result.citations[0].excerpt.toLowerCase()).toContain("anxious");
    expect(result.answer).toContain("anxious");
  });

  it("says so when nothing matches", () => {
    const result = askYourLife(entries, "What about scuba diving?");
    expect(result.totalMatches).toBe(0);
    expect(result.answer).toContain("scuba");
  });

  it("respects the citation limit", () => {
    const result = askYourLife(entries, "anxious", 1);
    expect(result.citations).toHaveLength(1);
    expect(result.totalMatches).toBe(2);
  });
});
