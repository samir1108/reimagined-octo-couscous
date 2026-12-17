import { describe, expect, it } from "vitest";

import { ingestEnergyReport, loadBrainHint } from "@/lib/intelligence/brainContext";
import { TWIN_VERSION, type Twin } from "@/lib/intelligence/twin";

/**
 * The energy tap was a live self-report that shaped one sitting and was then
 * discarded. These tests hold the new path to its promise: an energy tap must
 * actually become a Twin observation (not be silently rejected by ingestion),
 * and enough taps must turn into a reading the decider can use.
 */

interface Row {
  user_id: string;
  payload: { version: string; twin: Twin };
  computed_at: string;
}

class MemoryStore {
  rows: Row[] = [];

  from(_table: string) {
    return {
      insert: async (rows: Row[]) => {
        this.rows.push(...rows);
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

function storedEnergy(store: MemoryStore): { observations: number; mean: number } | null {
  const belief = store.rows[0]?.payload.twin.beliefs.energy;
  return belief ? { observations: belief.estimate.observations, mean: belief.estimate.mean } : null;
}

describe("the energy tap reaches the Twin", () => {
  it("is accepted as a real observation, not rejected by ingestion", async () => {
    const store = new MemoryStore();
    await ingestEnergyReport(store, "user-1", "low");
    expect(store.rows).toHaveLength(1);
    expect(storedEnergy(store)?.observations).toBe(1);
  });

  it("records the tap's direction as the estimate", async () => {
    const low = new MemoryStore();
    await ingestEnergyReport(low, "u", "low");
    const high = new MemoryStore();
    await ingestEnergyReport(high, "u", "high");
    expect(storedEnergy(low)!.mean).toBeLessThan(storedEnergy(high)!.mean);
  });

  it("accumulates across sittings instead of overwriting", async () => {
    const store = new MemoryStore();
    await ingestEnergyReport(store, "u", "low");
    await ingestEnergyReport(store, "u", "medium");
    await ingestEnergyReport(store, "u", "high");
    expect(storedEnergy(store)?.observations).toBeCloseTo(3);
  });

  it("does nothing when no energy was given", async () => {
    const store = new MemoryStore();
    await ingestEnergyReport(store, "u", null);
    expect(store.rows).toHaveLength(0);
  });

  it("does nothing without a user", async () => {
    const store = new MemoryStore();
    await ingestEnergyReport(store, "", "low");
    expect(store.rows).toHaveLength(0);
  });
});

describe("the brain says nothing until it knows enough", () => {
  it("returns null for a reader with no Twin", async () => {
    const store = new MemoryStore();
    expect(await loadBrainHint(store, "u", { gate: "morning", energy: "medium", minutes: 10 })).toBeNull();
  });

  it("returns a hint once the Twin holds observations", async () => {
    const store = new MemoryStore();
    // Seed a serialised Twin directly; the ingest path is exercised above.
    store.rows.push({
      user_id: "u",
      computed_at: new Date().toISOString(),
      payload: {
        version: TWIN_VERSION,
        twin: {
          id: "u",
          version: TWIN_VERSION,
          updatedAt: new Date().toISOString(),
          beliefs: {
            energy: {
              concept: "energy",
              modelVersion: "blend.v1",
              estimate: { mean: 0.3, sd: 0.1, spread: 0.1, observations: 4, lastUpdated: new Date().toISOString(), evidenceIds: [] },
            },
            stress: {
              concept: "stress",
              modelVersion: "blend.v1",
              estimate: { mean: 0.7, sd: 0.1, spread: 0.1, observations: 4, lastUpdated: new Date().toISOString(), evidenceIds: [] },
            },
          },
          evidence: [],
          pending: [],
        },
      },
    });
    const hint = await loadBrainHint(store, "u", { gate: "evening", energy: "low", minutes: 10 });
    expect(hint).not.toBeNull();
    expect(typeof hint!.action).toBe("string");
    expect(hint!.reason.length).toBeGreaterThan(0);
  });
});
