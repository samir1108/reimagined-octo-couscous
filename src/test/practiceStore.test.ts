import { beforeEach, describe, expect, it } from "vitest";

import {
  loadPracticeState,
  observeSittingPractices,
  savePracticeState,
} from "@/lib/intelligence/practiceStore";
import { EMPTY_PRACTICE } from "@/lib/intelligence/practice";
import type { CompletedStepLike } from "@/lib/intelligence/sessionTwin";
import { loadBrainHint } from "@/lib/intelligence/brainContext";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";

/**
 * practice.ts was a complete mastery model with no caller: nothing observed,
 * nothing persisted, nothing read it back. These tests hold the new store to
 * its contract — a sitting becomes ledger entries, tap-throughs teach nothing,
 * and the next start can read readiness back.
 */

const at = "2026-12-12T09:00:00.000Z";

const step = (overrides: Partial<CompletedStepLike> = {}): CompletedStepLike => ({
  kind: "breathwork",
  title: "Breathe",
  durationSeconds: 300,
  plannedSeconds: 300,
  params: { widgetId: "box_breathing" },
  payload: { data: {} },
  ...overrides,
});

beforeEach(() => {
  localStorage.clear();
});

describe("the ledger survives between sittings", () => {
  it("round-trips through storage", () => {
    const observed = observeSittingPractices("u1", [step()], at);
    expect(observed.practices.box_breathing?.sittings).toBe(1);
    expect(loadPracticeState("u1")).toEqual(observed);
  });

  it("reads an empty ledger for a reader who has none", () => {
    expect(loadPracticeState("nobody")).toEqual(EMPTY_PRACTICE);
  });

  it("reads a corrupt entry as empty, never throws", () => {
    localStorage.setItem("sat.practice.v1.u1", "{not json");
    expect(loadPracticeState("u1")).toEqual(EMPTY_PRACTICE);
    localStorage.setItem("sat.practice.v1.u1", JSON.stringify({ practices: "nope" }));
    expect(loadPracticeState("u1")).toEqual(EMPTY_PRACTICE);
  });

  it("keeps readers' ledgers apart", () => {
    observeSittingPractices("u1", [step()], at);
    expect(loadPracticeState("u2")).toEqual(EMPTY_PRACTICE);
  });

  it("savePracticeState tolerates unavailable storage", () => {
    expect(() => savePracticeState("", EMPTY_PRACTICE)).not.toThrow();
    expect(() => savePracticeState("u1", EMPTY_PRACTICE)).not.toThrow();
  });
});

describe("a sitting becomes observations", () => {
  it("credits each distinct practice once per sitting, at mean evidence", () => {
    const state = observeSittingPractices(
      "u1",
      [
        step({ durationSeconds: 150 }), // 0.5 evidence
        step({ durationSeconds: 300 }), // 1.0 evidence
        step({ params: { widgetId: "body_scan_sensation" }, kind: "witness" }),
      ],
      at,
    );
    expect(state.practices.box_breathing?.sittings).toBe(1);
    expect(state.practices.box_breathing?.qualitySum).toBeCloseTo(0.75, 5);
    expect(state.practices.body_scan_sensation?.sittings).toBe(1);
    expect(state.sittings).toBe(2);
  });

  it("a tap-through sitting writes no observation", () => {
    const state = observeSittingPractices(
      "u1",
      [step({ durationSeconds: 0, payload: { data: {} } })],
      at,
    );
    expect(state).toEqual(EMPTY_PRACTICE);
    expect(loadPracticeState("u1")).toEqual(EMPTY_PRACTICE);
  });

  it("repeated sittings accumulate toward an established practice", () => {
    observeSittingPractices("u1", [step()], at);
    observeSittingPractices("u1", [step()], at);
    const state = observeSittingPractices("u1", [step()], at);
    expect(state.practices.box_breathing?.sittings).toBe(3);
    expect(state.practices.box_breathing?.level).toBeGreaterThan(1);
  });
});

describe("the next start can read readiness back", () => {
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

  function twinWithBeliefs(): Twin {
    const twin = emptyTwin("u1");
    twin.beliefs.energy = {
      concept: "energy",
      modelVersion: "blend.v1",
      estimate: { mean: 0.4, sd: 0.1, spread: 0.1, observations: 4, lastUpdated: at, evidenceIds: [] },
    };
    return twin;
  }

  it("the hint carries the strongest practice and its readiness now", async () => {
    for (let i = 0; i < 3; i += 1) observeSittingPractices("u1", [step()], at);
    const store = new MemoryStore();
    store.rows.push({
      user_id: "u1",
      computed_at: at,
      payload: { version: twinWithBeliefs().version, twin: twinWithBeliefs() },
    });

    const hint = await loadBrainHint(store, "u1", { gate: "morning", energy: "medium", minutes: 10 });
    expect(hint).not.toBeNull();
    expect(hint!.practice?.practiceId).toBe("box_breathing");
    expect(hint!.practice!.level).toBeGreaterThan(1);
    expect(hint!.practice!.readiness).toBeGreaterThan(0);
    expect(hint!.practice!.readiness).toBeLessThanOrEqual(1);
  });

  it("no established practice means no practice summary", async () => {
    const store = new MemoryStore();
    store.rows.push({
      user_id: "u1",
      computed_at: at,
      payload: { version: twinWithBeliefs().version, twin: twinWithBeliefs() },
    });
    const hint = await loadBrainHint(store, "u1", { gate: "morning", energy: "medium", minutes: 10 });
    expect(hint?.practice ?? null).toBeNull();
  });
});
