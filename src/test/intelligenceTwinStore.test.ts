import { describe, expect, it } from "vitest";

import { TWIN_VERSION, emptyTwin, updateTwin } from "@/lib/intelligence/twin";
import {
  deserializeTwin,
  loadTwin,
  saveTwin,
  serializeTwin,
  type TwinStoreClient,
} from "@/lib/intelligence/twinStore";
import { ingestInput } from "@/lib/intelligence/ingest";
import type { UnderstoodInput } from "@/lib/intelligence/signals";

const signal = (value: number): UnderstoodInput =>
  ({
    id: "inp", modality: "text", source: "journal",
    occurredAt: "2026-12-06T09:00:00Z", ingestedAt: "2026-12-06T09:00:00Z",
    raw: null, summary: "", entities: [],
    signals: [{ id: "s", domain: "energy", construct: "e", provenance: "reported", confidence: value, evidence: ["a"], observedAt: "2026-12-06T09:00:00Z" }],
    relationships: [], informsConcepts: ["energy"], issues: [],
  }) as UnderstoodInput;

function spyClient(initial: Array<{ payload: unknown }> = [], error: { message: string } | null = null) {
  const state = { rows: [...initial], inserted: [] as Record<string, unknown>[], deleted: false };
  const client: TwinStoreClient = {
    from() {
      return {
        insert: async (rows) => {
          if (error) return { error };
          state.inserted.push(...rows);
          state.rows.push(...rows.map((row) => ({ payload: row.payload })));
          return { error: null };
        },
        delete: () => ({
          eq: async () => {
            if (error) return { error };
            state.deleted = true;
            state.rows = [];
            return { error: null };
          },
        }),
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: async () => ({ data: state.rows, error }),
            }),
          }),
        }),
      };
    },
  };
  return { client, state };
}

describe("serialise and deserialise", () => {
  it("round-trips a Twin", () => {
    const twin = updateTwin(emptyTwin("u1"), signal(0.8), 0.3, "2026-12-06T09:00:00Z").twin;
    const restored = deserializeTwin(serializeTwin(twin), "u1");
    expect(restored.beliefs.energy.estimate.mean).toBeCloseTo(twin.beliefs.energy.estimate.mean, 5);
    expect(restored.version).toBe(TWIN_VERSION);
  });

  it("returns an empty Twin for a missing payload", () => {
    expect(deserializeTwin(null, "u1").beliefs).toEqual({});
    expect(deserializeTwin(undefined, "u1").evidence).toEqual([]);
  });

  it("discards a payload from a different model version", () => {
    const stale = { version: "twin.v0", twin: emptyTwin("u1") };
    expect(deserializeTwin(stale, "u1").evidence).toEqual([]);
  });

  it("discards a malformed payload rather than throwing", () => {
    expect(() => deserializeTwin({ version: TWIN_VERSION, twin: "nonsense" }, "u1")).not.toThrow();
    expect(deserializeTwin({ version: TWIN_VERSION, twin: { beliefs: 1 } }, "u1").beliefs).toEqual({});
  });
});

describe("saving", () => {
  it("writes one current Twin, clearing the previous", async () => {
    const { client, state } = spyClient();
    const twin = updateTwin(emptyTwin("u1"), signal(0.7), 0.3).twin;
    const result = await saveTwin(client, "u1", twin);
    expect(result.saved).toBe(true);
    expect(state.deleted).toBe(true);
    expect(state.inserted).toHaveLength(1);
    expect(state.inserted[0].user_id).toBe("u1");
  });

  it("refuses to save without a reader", async () => {
    const { client } = spyClient();
    expect((await saveTwin(client, "", emptyTwin("u"))).saved).toBe(false);
  });

  it("never throws on a write failure", async () => {
    const { client } = spyClient([], { message: "permission denied" });
    const result = await saveTwin(client, "u1", emptyTwin("u1"));
    expect(result.saved).toBe(false);
    expect(result.reason).toContain("permission denied");
  });
});

describe("loading", () => {
  it("reads back what was saved", async () => {
    const twin = updateTwin(emptyTwin("u1"), signal(0.6), 0.3, "2026-12-06T09:00:00Z").twin;
    const { client } = spyClient([{ payload: serializeTwin(twin) }]);
    const loaded = await loadTwin(client, "u1");
    expect(loaded.beliefs.energy).toBeDefined();
  });

  it("returns an empty Twin when nothing is stored", async () => {
    const { client } = spyClient([]);
    expect((await loadTwin(client, "u1")).beliefs).toEqual({});
  });

  it("returns an empty Twin rather than throwing on an error", async () => {
    const { client } = spyClient([], { message: "timeout" });
    expect((await loadTwin(client, "u1")).evidence).toEqual([]);
  });
});

describe("the round trip through storage", () => {
  it("a saved Twin reads back with its beliefs intact", async () => {
    const { client } = spyClient();
    let twin = emptyTwin("u1");
    for (const value of [0.2, 0.25, 0.3, 0.28]) {
      twin = updateTwin(twin, signal(value), 0.3, "2026-12-06T09:00:00Z").twin;
    }
    await saveTwin(client, "u1", twin);
    const loaded = await loadTwin(client, "u1");
    expect(loaded.beliefs.energy.estimate.observations).toBe(twin.beliefs.energy.estimate.observations);
  });
});

describe("the ingest helper is unused here but keeps the types honest", () => {
  it("produces a valid envelope", () => {
    const input = ingestInput({
      modality: "text", source: "journal", occurredAt: "2026-12-06T09:00:00Z",
      signals: [{ domain: "energy", construct: "e", provenance: "reported", confidence: 0.5 }],
    });
    expect(input.understood).not.toBeNull();
  });
});