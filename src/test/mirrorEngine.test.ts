import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  mirrorsForObservation,
  reduceMirrorState,
  reduceMirrorStates,
  saveMirrorStates,
} from "@/lib/human/mirrorEngine";
import { normaliseObservation, type Observation } from "@/lib/intelligence/observation";

const NOW = Date.parse("2026-12-31T12:00:00.000Z");
const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231170000_mirror_states.sql"), "utf8");

function obs(overrides: Partial<Observation>): Observation {
  return normaliseObservation({
    userId: "u1",
    source: "journal",
    dimensionKey: "emotional_regulation",
    layer: "state",
    kind: "reported",
    value: 0.5,
    confidence: 0.7,
    observedAt: "2026-12-30T12:00:00.000Z",
    ...overrides,
  });
}

describe("mirror engine — lazy 118×7 reducer (F11)", () => {
  it("resolves observations to mirror definitions by mirrorId or dimension suffix", () => {
    const byDimension = mirrorsForObservation(obs({ dimensionKey: "body_awareness" }));
    expect(byDimension.some((m) => m.id === "physical.body_awareness")).toBe(true);
    const byId = mirrorsForObservation(
      obs({ mirrorId: "emotional.emotional_regulation", dimensionKey: null }),
    );
    expect(byId[0].id).toBe("emotional.emotional_regulation");
    expect(mirrorsForObservation(obs({ dimensionKey: "not_a_mirror_suffix", mirrorId: null }))).toEqual([]);
  });

  it("reduces the seven layers from evidence (state, pattern, trigger, capacity, trajectory, integration)", () => {
    const list = [
      obs({ id: "o1", value: 0.4, confidence: 0.6, observedAt: "2026-11-25T12:00:00.000Z", context: "work" }),
      obs({ id: "o2", value: 0.6, confidence: 0.8, observedAt: "2026-12-15T12:00:00.000Z", context: "family" }),
      obs({ id: "o3", value: 0.8, confidence: 0.8, source: "session", observedAt: "2026-12-30T12:00:00.000Z" }),
    ];
    const state = reduceMirrorState("emotional.emotional_regulation", list, NOW);
    expect(state).not.toBeNull();
    expect(state!.label).toBe("Emotional Regulation");
    expect(state!.observations).toBe(3);
    expect(state!.layers.state.value).toBeGreaterThan(0.6);
    expect(state!.layers.state.value).toBeLessThan(0.8);
    expect(state!.layers.state.confidence).toBeCloseTo(0.73, 2);
    expect(state!.layers.pattern.occurrences).toBe(3);
    expect(state!.layers.trigger.contexts).toEqual(["work", "family"]);
    expect(state!.layers.capacity.level).toBeGreaterThan(6);
    expect(state!.layers.trajectory.delta30d).not.toBeNull();
    expect(state!.layers.capacity.trend).toBe("up");
    expect(state!.layers.integration.value).toBeCloseTo(0.8, 2);
    expect(state!.layers.belief.ids).toEqual([]);
    expect(state!.layers.belief.confidence).toBe(0);
  });

  it("stays lazy: only mirrors with evidence are computed; unknown stays null", () => {
    const states = reduceMirrorStates([obs({ dimensionKey: "body_awareness" })], NOW);
    expect(Object.keys(states)).toEqual(["physical.body_awareness"]);
    expect(reduceMirrorState("emotional.emotional_regulation", [], NOW)).toBeNull();
    expect(reduceMirrorState("does.not_exist", [obs({})], NOW)).toBeNull();
    // null value → null state value, never invented
    const nullState = reduceMirrorState(
      "emotional.emotional_regulation",
      [obs({ value: null })],
      NOW,
    );
    expect(nullState!.layers.state.value).toBeNull();
  });

  it("upserts best-effort and the migration ships the table + RLS", async () => {
    const states = reduceMirrorStates([obs({ dimensionKey: "body_awareness" })], NOW);
    const calls: Record<string, unknown>[] = [];
    const client = {
      from() {
        return {
          upsert: async (rows: Record<string, unknown>[]) => {
            calls.push(...rows);
            return { error: null };
          },
        };
      },
    };
    expect(await saveMirrorStates(client, "u1", states)).toBe(1);
    expect(calls[0]).toMatchObject({ user_id: "u1", mirror_id: "physical.body_awareness" });
    expect(await saveMirrorStates(client, "u1", {})).toBe(0);
    const failing = { from: () => ({ upsert: async () => ({ error: { message: "x" } }) }) };
    expect(await saveMirrorStates(failing, "u1", states)).toBe(0);

    expect(sql).toContain("create table if not exists public.mirror_states");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("auth.uid() = user_id");
  });
});
