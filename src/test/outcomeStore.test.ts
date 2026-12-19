import { describe, expect, it } from "vitest";

import {
  loadOutcomes,
  recordOutcome,
  recordOutcomeFeedback,
  sittingOutcomeTarget,
} from "@/lib/intelligence/outcomeStore";
import type { SessionPlan } from "@/lib/session-shell/types";

/**
 * E6 — the outcome store. One row per sitting; feedback attaches later; reads
 * are newest-first and tolerant of failure.
 */

interface Row {
  [key: string]: unknown;
}

function fakeClient(rows: Row[] = [], opts: { fail?: boolean } = {}) {
  const calls: Array<{ table: string; op: string; payload?: unknown }> = [];
  const client = {
    from(table: string) {
      return {
        async insert(payload: Row[]) {
          calls.push({ table, op: "insert", payload });
          if (opts.fail) return { error: { message: "boom" } };
          rows.push(...payload);
          return { error: null };
        },
        select(columns: string) {
          calls.push({ table, op: "select", payload: columns });
          const chain = {
            eq: (_col: string, _val: string) => chain,
            order: (_col: string, _opts: { ascending: boolean }) => chain,
            async limit(n: number) {
              if (opts.fail) return { data: null, error: { message: "boom" } };
              return { data: rows.slice(0, n), error: null };
            },
          };
          return chain;
        },
        update(values: Row) {
          return {
            eq(_col: string, _val: string) {
              return {
                async eq(_c2: string, _v2: string) {
                  calls.push({ table, op: "update", payload: values });
                  if (opts.fail) return { error: { message: "boom" } };
                  for (const r of rows) Object.assign(r, values);
                  return { error: null };
                },
              };
            },
          };
        },
      };
    },
  };
  return { client, rows, calls };
}

const plan = (over: Partial<SessionPlan> = {}): SessionPlan =>
  ({
    id: "s1",
    intent: "",
    intro: "",
    steps: [],
    ...over,
  }) as SessionPlan;

describe("E6 outcome store", () => {
  it("records one outcome with the user, practice, loop and session", async () => {
    const { client, rows } = fakeClient();
    const res = await recordOutcome(client, "u1", {
      practiceId: "observe_gap",
      loopId: "VAL036",
      sessionId: "sess-1",
      completed: true,
      helped: null,
      at: "2026-12-19T10:00:00.000Z",
    });
    expect(res.record).toEqual({
      practiceId: "observe_gap",
      loopId: "VAL036",
      at: "2026-12-19T10:00:00.000Z",
      completed: true,
      helped: null,
    });
    expect(rows[0]).toMatchObject({
      user_id: "u1",
      session_id: "sess-1",
      practice_id: "observe_gap",
      loop_id: "VAL036",
      completed: true,
      helped: null,
    });
  });

  it("never throws and returns null when there is no user or the insert fails", async () => {
    const noUser = await recordOutcome(fakeClient().client, "", { practiceId: "x", completed: true });
    expect(noUser.record).toBeNull();
    expect(noUser.reason).toBe("no user");

    const failing = fakeClient([], { fail: true });
    const failed = await recordOutcome(failing.client, "u1", { practiceId: "x", completed: true });
    expect(failed.record).toBeNull();
    expect(failed.reason).toBe("boom");
  });

  it("attaches helped feedback to the sitting's row", async () => {
    const { client, rows } = fakeClient([
      { practice_id: "x", loop_id: null, at: "2026-12-19T10:00:00.000Z", completed: true, helped: null },
    ]);
    const res = await recordOutcomeFeedback(client, "u1", "sess-1", "yes");
    expect(res.saved).toBe(true);
    expect(rows[0].helped).toBe("yes");

    const failing = fakeClient([], { fail: true });
    expect((await recordOutcomeFeedback(failing.client, "u1", "sess-1", "no")).saved).toBe(false);
  });

  it("loads outcomes newest-first and maps rows to ledger records", async () => {
    const { client } = fakeClient([
      { practice_id: "a", loop_id: "L1", at: "2026-12-19T10:00:00.000Z", completed: true, helped: "yes" },
      { practice_id: "b", loop_id: null, at: "2026-12-18T10:00:00.000Z", completed: false, helped: null },
    ]);
    const list = await loadOutcomes(client, "u1", 10);
    expect(list).toEqual([
      { practiceId: "a", loopId: "L1", at: "2026-12-19T10:00:00.000Z", completed: true, helped: "yes" },
      { practiceId: "b", loopId: null, at: "2026-12-18T10:00:00.000Z", completed: false, helped: null },
    ]);
    expect(await loadOutcomes(fakeClient([], { fail: true }).client, "u1")).toEqual([]);
    expect(await loadOutcomes(client, "")).toEqual([]);
  });

  it("attributes a sitting to its prescription concept and loop theme first", () => {
    const p = plan({
      _meta: {
        genomeTheme: "loop:VAL036",
        prescription: { concept: "open_awareness" } as never,
      },
      steps: [{ kind: "practice", params: { widgetId: "observe_gap" } } as never],
    });
    expect(sittingOutcomeTarget(p, "primary")).toEqual({
      practiceId: "open_awareness",
      loopId: "VAL036",
    });
  });

  it("falls back from primary practice to keystone widget, library session, then session", () => {
    const withKeystone = plan({
      steps: [
        { kind: "practice", params: { widgetId: "first_widget" } } as never,
        { kind: "practice", keystone: true, params: { widgetId: "keystone_widget" } } as never,
      ],
    });
    expect(sittingOutcomeTarget(withKeystone, "grounding")).toEqual({
      practiceId: "grounding",
      loopId: null,
    });
    expect(sittingOutcomeTarget(withKeystone, null).practiceId).toBe("keystone_widget");

    const libOnly = plan({ _meta: { librarySessionId: "OBS-012" } });
    expect(sittingOutcomeTarget(libOnly, null).practiceId).toBe("OBS-012");

    expect(sittingOutcomeTarget(plan(), null).practiceId).toBe("session");
    expect(sittingOutcomeTarget(null, null).practiceId).toBe("session");
  });
});
