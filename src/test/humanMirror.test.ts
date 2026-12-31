import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  HUMAN_MIRROR_STAGES,
  buildHumanMirrorView,
  pickDailyMirrors,
} from "@/lib/human/humanMirrorView";
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const STATE: UnifiedStateVector = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  vLevel: 4, hLevel: 0.42, witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
  energy: "medium", loops: ["VAL001"], dimensionBands: { thought: 5 }, lifeStress: 0.4,
  weakestDimensions: [{ key: "attention", level: 2, confidence: 0.8, trend: -0.2 }],
  salience: [{ id: "dimension:attention", score: 0.7, reasons: ["high severity"] }],
};

const MATRIX = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  userId: "u1",
  spiritual: { vLevel: 4, hLevel: 0.42, dimensionBands: { thought: 5 }, witness: { stability: 0.5, depth: 0.4, gap: 0.2 } },
  loops: ["VAL001"],
  energy: "medium",
  body: null,
  mirror: null,
  onboarding: null,
  paths: { list: [], dominant: "raja" },
  practices: [{ id: "breath", label: "Breath", layer: "core", level: 2, levelName: null, maxLevel: 5, sessionsAtLevel: 1, totalSessions: 3 }],
  lifeDomains: [{ id: "work", label: "Work", score: 3, trend: "down", stressed: true, stressors: [], strengths: [], growthEdges: [] }],
  dimensionsToday: null,
  humanModel: { total: 100, measured: 7, byGroup: [], readings: [] },
  outcomes: { total: 12, helped: 8, hLevel: 0.5 },
} as unknown as UserMatrix;

describe("The Human Mirror view (F25)", () => {
  it("defines the six progressive experiences", () => {
    expect(HUMAN_MIRROR_STAGES.map((s) => s.id)).toEqual([
      "discover", "observe", "decode", "understand", "transform", "integrate",
    ]);
  });

  it("picks 3 deterministic daily mirrors from the 118-mirror taxonomy", () => {
    const a = pickDailyMirrors("2026-12-31", 3).map((m) => m.id);
    const b = pickDailyMirrors("2026-12-31", 3).map((m) => m.id);
    expect(a).toHaveLength(3);
    expect(new Set(a).size).toBe(3);
    expect(a).toEqual(b);
  });

  it("builds all six stages from the matrix + unified state", () => {
    const view = buildHumanMirrorView({ matrix: MATRIX, state: STATE, duePracticeIds: ["breath"] });
    expect(view.discover.dominantPath).toBe("raja");
    expect(view.discover.masterCount).toBe(12);
    expect(view.observe.dailyMirrors).toHaveLength(3);
    expect(view.observe.mirrorCount).toBe(118);
    expect(view.decode.loops).toEqual(["VAL001"]);
    expect(view.understand.witnessBand).toBeTruthy();
    expect(view.transform.due).toEqual(["breath"]);
    expect(view.integrate.measuredDims).toBe(7);
    expect(view.progressive).toEqual({ daily: 3, weekly: 12, all: 118 });
  });

  it("page is routed in the app", () => {
    const app = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf8");
    expect(app).toContain("HumanMirror");
    expect(app).toContain('path="human-mirror"');
  });
});
