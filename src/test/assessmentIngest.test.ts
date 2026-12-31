import { describe, expect, it } from "vitest";

import {
  elderBandSignals,
  ingestAssessmentReading,
} from "@/lib/intelligence/assessmentIngest";
import { toIntelligenceSignal } from "@/lib/intelligence/humanSignal";
import type { Twin } from "@/lib/intelligence/twin";
import { TWIN_VERSION } from "@/lib/intelligence/twin";

/**
 * The elder assessment already produced a full baseline reading — energy,
 * body, thought, awareness, action, connection — but the Twin shaping the
 * first sitting started from zero. These tests pin the new source: bands
 * become assessment evidence at honest confidence, and the fold persists.
 */

const at = "2026-12-13T09:00:00.000Z";

describe("elderBandSignals", () => {
  it("maps every band onto its intelligence domain", () => {
    const signals = elderBandSignals(
      { thought: 6, emotion: 4, body: 8, awareness: 5, action: 7, connection: 3 },
      "u1",
      at,
    );
    expect(signals).toHaveLength(6);
    const byType = new Map(signals.map((s) => [s.signalType, s]));
    expect(byType.get("elder:thought")?.dimension).toBe("thought");
    expect(byType.get("elder:action")?.dimension).toBe("behaviour");
    expect(byType.get("elder:connection")?.dimension).toBe("relationship");
    expect(byType.get("elder:body")?.dimension).toBe("body");
  });

  it("normalises the 0-10 band scale and clamps outliers", () => {
    const signals = elderBandSignals({ emotion: 8, body: 12, thought: -2 }, "u1", at);
    const byType = new Map(signals.map((s) => [s.signalType, s.confidence]));
    expect(byType.get("elder:emotion")).toBeCloseTo(0.8, 10);
    expect(byType.get("elder:body")).toBe(1);
    expect(byType.get("elder:thought")).toBe(0);
  });

  it("skips non-numeric bands and tolerates missing input", () => {
    expect(elderBandSignals({ emotion: "high", body: null }, "u1", at)).toHaveLength(0);
    expect(elderBandSignals(null, "u1", at)).toHaveLength(0);
    expect(elderBandSignals(undefined, "u1", at)).toHaveLength(0);
  });

  it("is assessment evidence — reported provenance through the adapter", () => {
    const [signal] = elderBandSignals({ emotion: 5 }, "u1", at);
    expect(signal.evidenceType).toBe("assessment");
    expect(toIntelligenceSignal(signal)?.provenance).toBe("reported");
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

describe("ingestAssessmentReading persists the fold", () => {
  it("writes beliefs for the assessed concepts", async () => {
    const store = new MemoryStore();
    await ingestAssessmentReading(
      store,
      "u1",
      { thought: 6, emotion: 4, body: 8, awareness: 5, action: 7, connection: 3 },
      at,
    );
    expect(store.rows).toHaveLength(1);
    const beliefs = store.rows[0].payload.twin.beliefs;
    // Thought is informed by both the thought and awareness bands (matrix),
    // so it lands between 0.5 and 0.6 rather than exactly on either.
    expect(beliefs.thought?.estimate.mean).toBeGreaterThan(0.5);
    expect(beliefs.thought?.estimate.mean).toBeLessThan(0.6);
    expect(beliefs.emotion?.estimate.mean).toBeCloseTo(0.4, 5);
    expect(beliefs.body_awareness).toBeDefined();
    expect(store.rows[0].payload.version).toBe(TWIN_VERSION);
  });

  it("writes nothing for an empty reading", async () => {
    const store = new MemoryStore();
    await ingestAssessmentReading(store, "u1", {}, at);
    expect(store.rows).toHaveLength(0);
  });

  it("does nothing without a user", async () => {
    const store = new MemoryStore();
    await ingestAssessmentReading(store, "", { emotion: 5 }, at);
    expect(store.rows).toHaveLength(0);
  });
});
