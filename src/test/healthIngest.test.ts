import { describe, expect, it } from "vitest";

import {
  healthHumanSignals,
  ingestHealthSamples,
  normalizeHrv,
  normalizeRhr,
  normalizeSleepScore,
  type HealthSampleLike,
} from "@/lib/intelligence/healthIngest";
import { toIntelligenceSignal } from "@/lib/intelligence/humanSignal";
import type { Twin } from "@/lib/intelligence/twin";
import { TWIN_VERSION } from "@/lib/intelligence/twin";

/**
 * Wearable samples were posted to the bio ledger and invisible to the Twin
 * shaping sittings. These tests pin the honest parts: conservative
 * normalisation anchors, sensor provenance (estimated, discounted validity),
 * and a fold that actually persists beliefs.
 */

const at = "2026-12-13T07:00:00.000Z";
const sample = (metric: HealthSampleLike["metric"], value: number): HealthSampleLike => ({ metric, value });

describe("normalisation anchors", () => {
  it("sleep scores accept both 0-100 and 0-1 scales", () => {
    expect(normalizeSleepScore(82)).toBeCloseTo(0.82, 10);
    expect(normalizeSleepScore(0.82)).toBeCloseTo(0.82, 10);
    expect(normalizeSleepScore(140)).toBe(1);
  });

  it("hrv anchors weak at 20ms and strong at 60ms", () => {
    expect(normalizeHrv(20)).toBeCloseTo(0.2, 10);
    expect(normalizeHrv(60)).toBeCloseTo(0.8, 10);
    expect(normalizeHrv(120)).toBe(1);
  });

  it("resting heart rate inverts", () => {
    expect(normalizeRhr(45)).toBeCloseTo(0.85, 10);
    expect(normalizeRhr(85)).toBeCloseTo(0.15, 10);
    expect(normalizeRhr(100)).toBe(0);
  });
});

describe("healthHumanSignals", () => {
  it("maps each known metric to its domain as sensor evidence", () => {
    const signals = healthHumanSignals(
      [sample("sleep_score", 80), sample("hrv_rmssd", 55), sample("rhr", 52)],
      "u1",
      at,
    );
    expect(signals).toHaveLength(3);
    expect(signals.every((s) => s.evidenceType === "sensor")).toBe(true);
    expect(signals.every((s) => s.validity === 0.7)).toBe(true);
    expect(signals.find((s) => s.signalType === "sleep_score")?.dimension).toBe("energy");
    expect(signals.find((s) => s.signalType === "resting_heart_rate")?.dimension).toBe("body");
  });

  it("sensor evidence adapts to estimated provenance, discounted", () => {
    const [signal] = healthHumanSignals([sample("sleep_score", 80)], "u1", at);
    const adapted = toIntelligenceSignal(signal);
    expect(adapted?.provenance).toBe("estimated");
    expect(adapted?.confidence).toBeCloseTo(0.8 * 0.7, 10);
  });

  it("drops unknown metrics and non-finite values", () => {
    const signals = healthHumanSignals(
      [sample("spo2", 98), sample("hrv_rmssd", Number.NaN), sample("sleep_score", 70)],
      "u1",
      at,
    );
    expect(signals.map((s) => s.signalType)).toEqual(["sleep_score"]);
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

describe("ingestHealthSamples persists the fold", () => {
  it("good sleep and hrv write an energy belief", async () => {
    const store = new MemoryStore();
    await ingestHealthSamples(store, "u1", [sample("sleep_score", 85), sample("hrv_rmssd", 60)], at);
    expect(store.rows).toHaveLength(1);
    expect(store.rows[0].payload.twin.beliefs.energy).toBeDefined();
    expect(store.rows[0].payload.version).toBe(TWIN_VERSION);
  });

  it("writes nothing for empty or unmapped samples", async () => {
    const store = new MemoryStore();
    await ingestHealthSamples(store, "u1", [], at);
    await ingestHealthSamples(store, "u1", [sample("spo2", 98)], at);
    expect(store.rows).toHaveLength(0);
  });

  it("does nothing without a user", async () => {
    const store = new MemoryStore();
    await ingestHealthSamples(store, "", [sample("sleep_score", 80)], at);
    expect(store.rows).toHaveLength(0);
  });
});
