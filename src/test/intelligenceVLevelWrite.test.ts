import { describe, expect, it } from "vitest";

import { readVLevelHistory, recordVLevel } from "@/lib/intelligence/recordVLevel";
import type { VLevelClient } from "@/lib/intelligence/recordVLevel";
import { buildVLevelRecord, bandPosterior, readVLevelChange, topBand } from "@/lib/intelligence/vlevelRecord";
import type { VLevelComputation } from "@/lib/intelligence/vlevelRecord";

const computed: VLevelComputation = {
  value: 2.43, band: 2, microLevel: "deepening",
  dimensionScores: { thought: 3.1, emotion: 2.4, body: 1.8, awareness: 2.6 },
  witnessQuality: 0.62, loopPenalty: 0.88, integrationScore: 0.41,
};

interface Spy {
  inserted: Record<string, unknown>[];
  error: { message: string } | null;
}

function spyDb(
  values: Array<{ value: number; band: number }> = [],
  error: { message: string } | null = null,
): VLevelClient & Spy {
  const chain = {
    eq: () => chain,
    order: () => chain,
    limit: async () => ({ data: values, error }),
  };
  const client: VLevelClient & Spy = {
    inserted: [],
    error,
    from: () => ({
      insert: async (rows: Record<string, unknown>[]) => {
        client.inserted.push(...rows);
        return { error };
      },
      select: () => chain,
    }),
  };
  return client;
}

describe("writing the row the app never wrote", () => {
  it("inserts a complete row for one sitting", async () => {
    const spy = spyDb();
    const result = await recordVLevel({ supabase: spy, userId: "u1", computed, sessionId: "s1" });
    expect(result.written).toBe(true);
    expect(spy.inserted).toHaveLength(1);
    expect(spy.inserted[0]).toMatchObject({
      user_id: "u1",
      value: 2.43,
      band: 2,
      micro_level: "deepening",
      session_id: "s1",
    });
    expect(spy.inserted[0].dimension_scores).toEqual(computed.dimensionScores);
  });

  it("writes nothing when there is no computation", async () => {
    const spy = spyDb();
    const result = await recordVLevel({ supabase: spy, userId: "u1", computed: null });
    expect(result.written).toBe(false);
    expect(result.reason).toBe("no computation to record");
    expect(spy.inserted).toHaveLength(0);
  });

  it("writes nothing for a missing reader", async () => {
    const spy = spyDb();
    const result = await recordVLevel({ supabase: spy, userId: "", computed });
    expect(result.written).toBe(false);
    expect(spy.inserted).toHaveLength(0);
  });

  it("fails a sitting-open step silently, not the sitting", async () => {
    const spy = spyDb([], { message: "permission denied" });
    const result = await recordVLevel({ supabase: spy, userId: "u1", computed });
    expect(result.written).toBe(false);
    expect(result.reason).toContain("permission denied");
  });
});

describe("reading the series back", () => {
  it("returns it oldest-first, because the query is newest-first", async () => {
    const spy = spyDb([
      { value: 2.4, band: 2 },
      { value: 1.9, band: 1 },
      { value: 1.2, band: 1 },
    ]);
    const rows = await readVLevelHistory(spy, "u1");
    expect(rows.map((r) => r.value)).toEqual([1.2, 1.9, 2.4]);
  });

  it("returns nothing usable on an error", async () => {
    const spy = spyDb([], { message: "timeout" });
    expect(await readVLevelHistory(spy, "u1")).toEqual([]);
  });
});

describe("the round trip", () => {
  it("a written series reads back as a trend with a band posterior", async () => {
    const spy = spyDb();
    for (const value of [1.2, 1.6, 2.0, 2.43]) {
      await recordVLevel({
        supabase: spy, userId: "u1",
        computed: { ...computed, value, band: Math.floor(value) },
      });
    }
    expect(spy.inserted).toHaveLength(4);

    const series = [...spy.inserted].map((r) => ({ value: r.value as number, band: r.band as number }));
    const change = readVLevelChange(series);
    expect(change.direction).toBe("rising");
    expect(change.meaningful).toBe(true);

    const latest = series[series.length - 1];
    const posterior = bandPosterior(latest.value, Math.max(0.1, change.noise));
    expect(topBand(posterior).band).toBe(2);
    expect(posterior[2]).toBeGreaterThan(0.3);
    // Not a floor: the reader at 2.43 is plausibly band 3.
    expect(posterior[3]).toBeGreaterThan(0);
  });

  it("keeps row and record consistent through buildVLevelRecord", () => {
    const row = buildVLevelRecord(computed, "u1");
    const built = buildVLevelRecord(computed, "u1");
    expect(row).toEqual(built);
    expect(row.band).toBe(Math.floor(row.value));
  });
});