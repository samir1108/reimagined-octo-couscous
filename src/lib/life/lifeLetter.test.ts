import { describe, expect, it } from "vitest";
import { buildLifeLetter } from "./lifeLetter";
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
    created_at: partial.created_at ?? "2026-12-20T10:00:00.000Z",
  };
}

const now = new Date("2026-12-31T12:00:00.000Z");

describe("buildLifeLetter", () => {
  it("handles an empty window honestly", () => {
    const letter = buildLifeLetter([], now);
    expect(letter.entryCount).toBe(0);
    expect(letter.highlights).toEqual([]);
    expect(letter.summary).toContain("Nothing was captured");
  });

  it("counts kinds, moods, active days and keywords in the window", () => {
    const entries = [
      entry({ id: "a", content: "Work was heavy. Work pressure again.", entry_kind: "event", mood: "anxious", created_at: "2026-12-29T10:00:00.000Z" }),
      entry({ id: "b", content: "Work went well today.", entry_kind: "event", mood: "grateful", created_at: "2026-12-30T10:00:00.000Z" }),
      entry({ id: "c", content: "A quiet dream.", entry_kind: "dream", created_at: "2026-12-30T11:00:00.000Z" }),
      entry({ id: "old", content: "Old work memory.", entry_kind: "memory", created_at: "2026-11-01T10:00:00.000Z" }),
    ];
    const letter = buildLifeLetter(entries, now);
    expect(letter.entryCount).toBe(3);
    expect(letter.activeDays).toBe(2);
    expect(letter.byKind[0]).toEqual({ key: "event", count: 2 });
    expect(letter.topKeywords[0].key).toBe("work");
    expect(letter.moods.map((m) => m.key).sort()).toEqual(["anxious", "grateful"]);
    expect(letter.highlights[0].id).toBe("a");
  });

  it("supports the 30-day period", () => {
    const entries = [
      entry({ id: "old", content: "Last month", created_at: "2026-12-05T10:00:00.000Z" }),
    ];
    expect(buildLifeLetter(entries, now, 7).entryCount).toBe(0);
    expect(buildLifeLetter(entries, now, 30).entryCount).toBe(1);
  });
});
