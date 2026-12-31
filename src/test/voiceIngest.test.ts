import { describe, expect, it } from "vitest";

import { ingestVoiceTranscript } from "@/lib/intelligence/voiceIngest";
import { journalSignals } from "@/lib/intelligence/journalIngest";
import type { Twin } from "@/lib/intelligence/twin";
import { TWIN_VERSION } from "@/lib/intelligence/twin";

/**
 * Spoken reflections were transcribed for the game and then thrown away.
 * These tests pin the new source: a transcript folds like journal text —
 * lexicon emotions at discounted validity (transcription mishears) — and
 * writes nothing when there is nothing to learn from.
 */

const at = "2026-12-13T09:00:00.000Z";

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
        eq: async (_c: string, value: string) => {
          this.rows = this.rows.filter((r) => r.user_id !== value);
          return { error: null };
        },
      }),
      select: (_columns: string) => ({
        eq: (_c: string, value: string) => ({
          order: (_cc: string, _o: Record<string, unknown>) => ({
            limit: async (count: number) => ({
              data: this.rows.filter((r) => r.user_id === value).slice(0, count),
              error: null,
            }),
          }),
        }),
      }),
    };
  }
}

describe("journalSignals source labelling", () => {
  it("stamps the requested source on every signal", () => {
    const signals = journalSignals("I feel anxious today.", "u1", at, "voice");
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.every((s) => s.source === "voice")).toBe(true);
  });

  it("defaults to journal for existing callers", () => {
    const signals = journalSignals("I feel anxious today.", "u1", at);
    expect(signals.every((s) => s.source === "journal")).toBe(true);
  });
});

describe("ingestVoiceTranscript", () => {
  it("folds a spoken reflection into the Twin like journal text", async () => {
    const store = new MemoryStore();
    await ingestVoiceTranscript(store, "u1", "I have been feeling anxious and overwhelmed lately.", at);
    expect(store.rows).toHaveLength(1);
    expect(store.rows[0].payload.twin.beliefs.emotion).toBeDefined();
    expect(store.rows[0].payload.version).toBe(TWIN_VERSION);
  });

  it("writes nothing for empty or contentless transcripts", async () => {
    const store = new MemoryStore();
    await ingestVoiceTranscript(store, "u1", "", at);
    await ingestVoiceTranscript(store, "u1", "ok", at);
    await ingestVoiceTranscript(store, "u1", "The weather is nice today.", at);
    expect(store.rows).toHaveLength(0);
  });

  it("does nothing without a user", async () => {
    const store = new MemoryStore();
    await ingestVoiceTranscript(store, "", "I feel anxious today.", at);
    expect(store.rows).toHaveLength(0);
  });
});
