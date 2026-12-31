import { describe, expect, it } from "vitest";
import { loadUserMatrix, matrixToComposerSnapshot } from "@/lib/user/userMatrix";

/** Chainable Supabase-like stub: every table resolves to its configured data. */
function fakeClient(tables: Record<string, unknown>) {
  const make = (table: string) => {
    const node: Record<string, unknown> = {};
    const chain = () => node;
    node.select = chain;
    node.eq = chain;
    node.order = chain;
    node.limit = chain;
    node.maybeSingle = () => Promise.resolve({ data: tables[table] ?? null });
    node.then = (resolve: (value: unknown) => unknown) =>
      Promise.resolve({ data: tables[table] ?? [] }).then(resolve);
    return node;
  };
  return { from: (table: string) => make(table) };
}

describe("user matrix — the one read of the reader", () => {
  it("assembles V, dimensions, loops, practices and the 100-dim model from one call", async () => {
    const client = fakeClient({
      user_consciousness_profile: {
        dimension_bands: { thought: 5, emotion: 3, body: 2, awareness: 6 },
        v_level_current: 4.2,
        active_loops: ["VAL001", "ATT002"],
        yoga_path_affinity: { raja: 0.8, jnana: 0.4, karma: 0.1, bhakti: 0.2 },
        witness_stability: 0.5,
        witness_depth: 0.4,
        witness_gap: 0.2,
      },
      user_practice_levels: [
        { practice_type: "breath", current_level: 3, sessions_at_level: 4, total_sessions: 12 },
      ],
      life_domain_scores: [
        { domain: "work", score: 3, trend: "down", stressors: ["deadline"], strengths: [], growth_edges: [] },
        { domain: "family", score: 7, trend: "stable", stressors: [], strengths: ["support"], growth_edges: [] },
      ],
      daily_dimension_summary: {
        thought_score: 5,
        emotion_score: 4,
        body_score: 3,
        awareness_score: 6,
      },
    });
    const matrix = await loadUserMatrix(client, "u1", {
      brain: null,
      mirror: null,
      outcomes: [],
      onboarding: null,
      twin: null,
    });
    expect(matrix.userId).toBe("u1");
    expect(matrix.spiritual.dimensionBands).toEqual({ thought: 5, emotion: 3, body: 2, awareness: 6 });
    expect(matrix.loops).toEqual(["VAL001", "ATT002"]);
    expect(matrix.spiritual.witness).toEqual({ stability: 0.5, depth: 0.4, gap: 0.2 });
    // Yoga path ladder: raja 0.8 → L5, dominant raja.
    const raja = matrix.paths.list.find((p) => p.id === "raja");
    expect(raja?.level).toBe(5);
    expect(matrix.paths.dominant).toBe("raja");
    // Practice ladder includes observation even with no row, plus breath at level 3.
    const breath = matrix.practices.find((p) => p.id === "breath");
    expect(breath).toMatchObject({ level: 3, totalSessions: 12 });
    const observation = matrix.practices.find((p) => p.id === "observation");
    expect(observation?.level).toBe(0);
    // Life domains labelled, work stressed.
    const work = matrix.lifeDomains.find((d) => d.id === "work");
    expect(work).toMatchObject({ label: "Work", stressed: true });
    expect(matrix.lifeDomains.find((d) => d.id === "family")?.stressed).toBe(false);
    expect(matrix.dimensionsToday).toEqual({ thought: 5, emotion: 4, body: 3, awareness: 6 });
    expect(matrix.humanModel.total).toBe(100);
    expect(matrix.humanModel.readings.length).toBe(100);
  });

  it("converts to the composer snapshot without losing signals", async () => {
    const client = fakeClient({
      user_consciousness_profile: {
        dimension_bands: { body: 2 },
        v_level_current: 3,
        active_loops: ["EMO001"],
        yoga_path_affinity: { bhakti: 0.7 },
      },
      user_practice_levels: [{ practice_type: "observation", current_level: 2 }],
      life_domain_scores: [{ domain: "health", score: 2, trend: "down" }],
    });
    const matrix = await loadUserMatrix(client, "u2", {
      brain: null,
      mirror: null,
      outcomes: [],
      onboarding: null,
      twin: null,
    });
    const snapshot = matrixToComposerSnapshot(matrix);
    expect(snapshot.dimensionBands).toEqual({ body: 2 });
    expect(snapshot.loops).toEqual(["EMO001"]);
    expect(snapshot.paths).toMatchObject({ bhakti: 4 });
    expect(snapshot.practiceLevels).toMatchObject({ observation: 2 });
    expect(snapshot.lifeDomains?.[0]).toMatchObject({ id: "health", stressed: true });
    expect(snapshot.humanModel?.total).toBe(100);
  });

  it("returns a neutral matrix for an anonymous reader", async () => {
    const matrix = await loadUserMatrix({}, null);
    expect(matrix.userId).toBeNull();
    expect(matrix.spiritual.vLevel).toBeNull();
    expect(matrix.loops).toEqual([]);
    expect(matrix.lifeDomains).toEqual([]);
    expect(matrix.practices).toEqual([]);
  });
});
