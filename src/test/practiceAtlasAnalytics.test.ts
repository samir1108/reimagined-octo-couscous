import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildPracticeAtlas } from "@/lib/governance/practiceAtlas";
import { buildAnalyticsLayers } from "@/lib/analytics/personalAnalytics";
import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const rec = (practiceId: string, helped: OutcomeRecord["helped"], at: string): OutcomeRecord => ({
  practiceId, at, completed: true, helped,
});

describe("practice atlas (F26)", () => {
  it("ranks what helped and flags what did not", () => {
    const records = [
      rec("breath", "yes", "2026-12-01T10:00:00Z"),
      rec("breath", "yes", "2026-12-02T10:00:00Z"),
      rec("scan", "no", "2026-12-01T10:00:00Z"),
      rec("scan", "no", "2026-12-02T10:00:00Z"),
      rec("scan", "no", "2026-12-03T10:00:00Z"),
      rec("new", "yes", "2026-12-01T10:00:00Z"),
    ];
    const atlas = buildPracticeAtlas(records);
    expect(atlas.best).toEqual(["breath"]);
    expect(atlas.worst).toEqual(["scan"]);
    const newRow = atlas.rows.find((r) => r.practiceId === "new");
    expect(newRow?.status).toBe("too_early");
    expect(atlas.rows[0].practiceId).toBe("breath");
    expect(atlas.rows[0].helpedRate).toBe(1);
  });
});

const MATRIX = {
  generatedAt: "2026-12-31T00:00:00.000Z", userId: "u1",
  spiritual: { vLevel: 4, hLevel: 0.42, dimensionBands: {}, witness: { stability: 0.5, depth: 0.4, gap: 0.2 } },
  loops: ["VAL001"], energy: "medium", body: null, mirror: null, onboarding: null,
  paths: { list: [], dominant: "raja" },
  practices: [{ id: "breath", label: "Breath", layer: "core", level: 2, levelName: null, maxLevel: 5, sessionsAtLevel: 1, totalSessions: 3 }],
  lifeDomains: [{ id: "work", label: "Work", score: 3, trend: "down", stressed: true, stressors: [], strengths: [], growthEdges: [] }],
  dimensionsToday: null,
  humanModel: { total: 100, measured: 7, byGroup: [], readings: [] },
  outcomes: { total: 12, helped: 8, hLevel: 0.5 },
} as unknown as UserMatrix;

const STATE: UnifiedStateVector = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  vLevel: 4, hLevel: 0.42, witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
  energy: "medium", loops: ["VAL001"], dimensionBands: {}, lifeStress: 0.4,
  weakestDimensions: [{ key: "attention", level: 2, confidence: 0.8, trend: -0.2 }],
  salience: [{ id: "dimension:attention", score: 0.7, reasons: ["high severity"] }],
};

describe("personal analytics layers (F26)", () => {
  it("builds exactly 10 layers with one per layer id", () => {
    const records = [
      rec("breath", "yes", "2026-12-01T10:00:00Z"),
      rec("breath", "yes", "2026-12-02T10:00:00Z"),
      rec("breath", "yes", "2026-12-03T10:00:00Z"),
      rec("breath", "yes", "2026-12-04T10:00:00Z"),
    ];
    const layers = buildAnalyticsLayers({ matrix: MATRIX, state: STATE, outcomes: records });
    expect(layers).toHaveLength(10);
    expect(new Set(layers.map((l) => l.id)).size).toBe(10);
    expect(layers.find((l) => l.id === "development")?.headline).toContain("V-Level 4");
    expect(layers.find((l) => l.id === "pattern")?.headline).toContain("active loop");
    expect(layers.find((l) => l.id === "outcome")?.headline).toContain("Outcome lift");
    expect(layers.find((l) => l.id === "life")?.headline).toContain("Work");
    expect(layers.find((l) => l.id === "integration")?.value).toBe(2);
  });

  it("page is routed in the app", () => {
    const app = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf8");
    expect(app).toContain("PersonalAnalytics");
    expect(app).toContain('path="personal-analytics"');
  });
});
