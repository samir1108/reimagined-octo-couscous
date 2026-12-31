import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { detectPatterns } from "@/lib/intelligence/patternEngine";
import {
  confirmLoop,
  recordKarmaAction,
  saveLoopState,
  toKarmaRow,
  toLoopRow,
} from "@/lib/intelligence/loopLedger";
import { LOOPS } from "@/data/loops";

const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231180000_behavioural_loops_karma.sql"), "utf8");

describe("pattern engine (F16)", () => {
  it("detects a known loop chain and flags an unknown one honestly", () => {
    const loop = LOOPS[0];
    const patterns = detectPatterns({ loopIds: [loop.id, "ZZZ999"], loopEvidence: { [loop.id]: ["o1"] } });
    const known = patterns.find((p) => p.kind === "loop" && p.id === `loop:${loop.id}`);
    expect(known).toBeDefined();
    expect(known!.chain).toBeDefined();
    expect(known!.evidenceIds).toEqual(["o1"]);
    expect(known!.caveat).toBeTruthy();
    const unknown = patterns.find((p) => p.id === "loop:ZZZ999");
    expect(unknown?.caveat).toContain("unmapped");
  });

  it("detects a trigger and an avoidance pattern, always as hypothesis with caveat", () => {
    const trigger = detectPatterns({
      triggerEvents: [
        { context: "work", response: "overthinking" },
        { context: "work", response: "overthinking" },
        { context: "work", response: "overthinking" },
      ],
    });
    const t = trigger.find((p) => p.kind === "trigger");
    expect(t).toBeDefined();
    expect(t!.caveat).toContain("not causal");

    const avoid = detectPatterns({ namedDomains: ["health", "health"], practisedCounts: { health: 0 } });
    expect(avoid.some((p) => p.kind === "avoidance" && p.id === "avoidance:health")).toBe(true);
  });
});

describe("behavioural loops + karma ledger persistence (F16)", () => {
  it("maps loop/karma rows with snake_case fields and no points columns", () => {
    const loopRow = toLoopRow("u1", { loopId: "ATT001", label: "Test", status: "confirmed", severity: 6 });
    expect(loopRow).toMatchObject({ user_id: "u1", loop_id: "ATT001", status: "confirmed", severity: 6 });
    expect(loopRow).not.toHaveProperty("points");

    const karma = toKarmaRow("u1", { intention: "be kind", action: "listened", consequence: "trust", userVerified: true });
    expect(karma).toMatchObject({ user_id: "u1", intention: "be kind", action: "listened", user_verified: true });
  });

  it("saves, confirms and records best-effort, never throwing", async () => {
    const writes: Array<{ table: string; op: string; payload: unknown }> = [];
    const client = {
      from(table: string) {
        return {
          upsert: async (rows: Record<string, unknown>[]) => {
            writes.push({ table, op: "upsert", payload: rows });
            return { error: null };
          },
          insert: async (row: Record<string, unknown>) => {
            writes.push({ table, op: "insert", payload: row });
            return { error: null };
          },
          update: (patch: Record<string, unknown>) => ({
            eq: () => ({
              eq: async () => {
                writes.push({ table, op: "update", payload: patch });
                return { error: null };
              },
            }),
          }),
        };
      },
    };
    expect(await saveLoopState(client, "u1", { loopId: "ATT001" })).toBe(true);
    expect(await confirmLoop(client, "u1", "ATT001", "confirmed")).toBe(true);
    expect(await recordKarmaAction(client, "u1", { action: "took one step" })).toBe(true);
    expect(writes.map((w) => w.table)).toEqual(["behavioural_loops", "behavioural_loops", "karma_actions"]);

    expect(await saveLoopState({}, "u1", { loopId: "ATT001" })).toBe(false);
    expect(await confirmLoop({}, "u1", "ATT001", "confirmed")).toBe(false);
    expect(await recordKarmaAction({}, "u1", { action: "x" })).toBe(false);
    expect(await recordKarmaAction(client, "u1", { action: "" })).toBe(false);
  });

  it("ships both tables with RLS and status constraints", () => {
    expect(sql).toContain("create table if not exists public.behavioural_loops");
    expect(sql).toContain("create table if not exists public.karma_actions");
    expect(sql).toContain("'observed', 'confirmed', 'dismissed', 'resolved'");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("auth.uid() = user_id");
  });
});
