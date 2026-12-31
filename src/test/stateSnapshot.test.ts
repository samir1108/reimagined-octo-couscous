import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildHumanStateRow,
  buildIntelligenceScoreRows,
  buildStateSnapshot,
  saveStateSnapshot,
} from "@/lib/user/stateSnapshot";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231150000_state_snapshots.sql"), "utf8");

const STATE: UnifiedStateVector = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  vLevel: 4,
  hLevel: 0.42,
  witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
  energy: "medium",
  loops: ["VAL001"],
  dimensionBands: { thought: 5 },
  lifeStress: 0.6,
  weakestDimensions: [{ key: "attention", level: 2, confidence: 0.8, trend: -0.2 }],
  salience: [{ id: "dimension:attention", score: 0.7, reasons: ["high severity"] }],
};

describe("state snapshots (F8)", () => {
  it("builds a human_states row with the full state and top mirrors", () => {
    const row = buildHumanStateRow("u1", STATE, "2026-12-31");
    expect(row.user_id).toBe("u1");
    expect(row.captured_on).toBe("2026-12-31");
    expect(row.v_level).toBe(4);
    expect(row.h_level).toBe(0.42);
    expect(row.state).toMatchObject({ lifeStress: 0.6, loops: ["VAL001"] });
    expect(row.top_mirrors[0].id).toBe("dimension:attention");
  });

  it("builds scalar intelligence_scores and skips missing values", () => {
    const rows = buildIntelligenceScoreRows("u1", STATE, "2026-12-31");
    const types = rows.map((r) => r.score_type);
    expect(types).toContain("v_level");
    expect(types).toContain("h_level");
    expect(types).toContain("witness_stability");
    expect(rows.find((r) => r.score_type === "v_level")?.score).toBe(4);
    // null values are never invented
    const sparse: UnifiedStateVector = { ...STATE, vLevel: null, hLevel: null };
    const sparseRows = buildIntelligenceScoreRows("u1", sparse, "2026-12-31");
    expect(sparseRows.some((r) => r.score_type === "v_level")).toBe(false);
  });

  it("writes best-effort via upsert and never throws", async () => {
    const calls: Array<{ table: string; rows: Record<string, unknown>[] }> = [];
    const client = {
      from(table: string) {
        return {
          upsert: async (rows: Record<string, unknown>[]) => {
            calls.push({ table, rows });
            return { error: null };
          },
        };
      },
    };
    expect(await saveStateSnapshot(client, "u1", STATE, new Date("2026-12-31T10:00:00Z"))).toBe(true);
    expect(calls.some((c) => c.table === "human_states")).toBe(true);
    expect(calls.some((c) => c.table === "intelligence_scores")).toBe(true);

    const failing = { from: () => ({ upsert: async () => ({ error: { message: "boom" } }) }) };
    expect(await saveStateSnapshot(failing, "u1", STATE)).toBe(false);
    expect(await saveStateSnapshot({}, "u1", STATE)).toBe(false);
    expect(await saveStateSnapshot(client, "", STATE)).toBe(false);
  });

  it("ships the three tables, latest view and owner RLS", () => {
    expect(sql).toContain("create table if not exists public.human_states");
    expect(sql).toContain("create table if not exists public.intelligence_scores");
    expect(sql).toContain("create table if not exists public.growth_trajectories");
    expect(sql).toContain("human_state_latest");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("auth.uid() = user_id");
  });
});
