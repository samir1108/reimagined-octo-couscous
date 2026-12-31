import { describe, expect, it } from "vitest";

import {
  ingestJournalEntry,
  ingestJournalText,
  journalSignals,
} from "@/lib/intelligence/journalIngest";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";

/**
 * A journal was the one source the Twin never read: it was stored and analysed
 * elsewhere, and invisible to the model that shapes sittings. These tests hold
 * the fold to its contract — the reader's own words become evidence, quietly,
 * with evidence attached, and never more than the words support.
 */

const AT = "2026-12-12T08:00:00.000Z";

describe("journalSignals", () => {
  it("finds an emotion in the reader's own sentence, with the evidence attached", () => {
    const signals = journalSignals("I have been so anxious about work all week.", "u1", AT);
    expect(signals.length).toBeGreaterThan(0);
    const anxious = signals.find((s) => s.signalType === "Anxiety");
    expect(anxious).toBeDefined();
    expect(anxious!.dimension).toBe("emotion");
    expect(anxious!.evidenceType).toBe("self_report");
    expect(anxious!.userId).toBe("u1");
    expect(anxious!.evidence![0]).toContain("anxious");
  });

  it("keeps confidence modest: a word is a possibility, not a conclusion", () => {
    const signals = journalSignals("I am a bit worried about tomorrow.", "u1", AT);
    expect(signals.every((s) => s.confidence <= 0.85)).toBe(true);
  });

  it("returns nothing for writing with no lexicon signal", () => {
    expect(journalSignals("The train was on time and the soup was good.", "u1", AT)).toHaveLength(0);
  });

  it("returns nothing for a two-character note", () => {
    expect(journalSignals("ok", "u1", AT)).toHaveLength(0);
    expect(journalSignals("", "u1", AT)).toHaveLength(0);
  });

  it("maps confusion to thought, not to emotion", () => {
    const signals = journalSignals("I am confused and don't know what to do next.", "u1", AT);
    const confusion = signals.find((s) => s.signalType === "Confusion");
    expect(confusion?.dimension).toBe("thought");
  });
});

describe("ingestJournalText", () => {
  it("moves the emotion belief when the writing carries one", () => {
    const twin = emptyTwin("u1");
    const { twin: next, moved } = ingestJournalText(twin, "I feel anxious and tense today.", AT);
    expect(moved.map((m) => m.concept)).toContain("emotion");
    expect(next.beliefs.emotion?.estimate.observations).toBeGreaterThanOrEqual(1);
  });

  it("does not move anything for neutral writing", () => {
    const twin = emptyTwin("u1");
    const { twin: next, moved } = ingestJournalText(twin, "Bought groceries and called my sister.", AT);
    expect(moved).toHaveLength(0);
    expect(next).toBe(twin);
  });

  it("shapes a sad entry differently from a calm one", () => {
    const sad = ingestJournalText(emptyTwin("u"), "I feel so sad and lonely tonight.", AT);
    const calm = ingestJournalText(emptyTwin("u"), "I feel calm and peaceful at last.", AT);
    const sadMean = sad.twin.beliefs.emotion?.estimate.mean ?? 0;
    const calmMean = calm.twin.beliefs.emotion?.estimate.mean ?? 0;
    expect(sadMean).not.toBe(calmMean);
  });

  it("is pure: the same fold twice produces the same Twin", () => {
    const a = ingestJournalText(emptyTwin("u"), "Feeling overwhelmed and anxious.", AT);
    const b = ingestJournalText(emptyTwin("u"), "Feeling overwhelmed and anxious.", AT);
    expect(a.twin.beliefs.emotion?.estimate.mean).toBe(b.twin.beliefs.emotion?.estimate.mean);
    expect(a.twin.beliefs.emotion?.estimate.observations).toBe(b.twin.beliefs.emotion?.estimate.observations);
  });
});

interface Row {
  user_id: string;
  payload: { version: string; twin: Twin };
  computed_at: string;
}

class MemoryStore {
  rows: Row[] = [];
  observed: Row[] = [];

  from(table: string) {
    return {
      insert: async (rows: Row[]) => {
        if (table === "evidence_records") this.observed.push(...rows);
        else this.rows.push(...rows);
        return { error: null };
      },
      delete: () => ({
        eq: async (_column: string, value: string) => {
          this.rows = this.rows.filter((row) => row.user_id !== value);
          return { error: null };
        },
      }),
      select: (_columns: string) => ({
        eq: (_column: string, value: string) => ({
          order: (_c: string, _o: Record<string, unknown>) => ({
            limit: async (count: number) => ({
              data: this.rows.filter((row) => row.user_id === value).slice(0, count),
              error: null,
            }),
          }),
        }),
      }),
    };
  }
}

describe("ingestJournalEntry persists a fold", () => {
  it("writes the emotion belief to the snapshot", async () => {
    const store = new MemoryStore();
    await ingestJournalEntry(store, "u1", "I have been anxious all morning.", AT);
    expect(store.rows).toHaveLength(1);
    expect(store.rows[0].payload.twin.beliefs.emotion).toBeDefined();
  });

  it("writes nothing when the entry carries no signal", async () => {
    const store = new MemoryStore();
    await ingestJournalEntry(store, "u1", "Got milk, eggs, and bread.", AT);
    expect(store.rows).toHaveLength(0);
  });

  it("accumulates a second entry into the same belief", async () => {
    const store = new MemoryStore();
    await ingestJournalEntry(store, "u1", "Feeling anxious about the deadline.", AT);
    await ingestJournalEntry(store, "u1", "Still anxious, still tense.", AT);
    expect(store.rows).toHaveLength(1);
    const observations = store.rows[0].payload.twin.beliefs.emotion?.estimate.observations ?? 0;
    expect(observations).toBeGreaterThanOrEqual(2);
  });
});