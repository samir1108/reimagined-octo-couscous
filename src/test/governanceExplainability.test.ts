import { describe, expect, it } from "vitest";
import { explainSitting } from "@/lib/session-shell/explainSitting";
import { decideSession } from "@/lib/session-shell/sessionEngine";
import { auditCategoryBalance, auditLanguageBalance, BIAS_CATEGORIES } from "@/lib/governance/biasAudit";
import { buildCalibrationReport } from "@/lib/governance/calibrationDashboard";
import { scoreForecast, type Forecast } from "@/lib/intelligence/prediction";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const STATE: UnifiedStateVector = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  vLevel: 4, hLevel: 0.5, witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
  energy: "medium", loops: ["VAL001"], dimensionBands: {}, lifeStress: 0.4,
  weakestDimensions: [],
  salience: [{ id: "dimension:attention", score: 0.8, reasons: ["high severity", "active loop"] }],
};

describe("why this sitting — explainability (F23)", () => {
  it("tags every reason with its source and attaches state + knowledge evidence", () => {
    const decision = decideSession({
      minutes: 12, gate: "morning", energy: "medium", mode: "sequence", safety: "clear",
      state: STATE, brain: {
        action: "practice", weakest: null, weakestDomain: null, coverage: 0.5, contradictions: 0, reason: "x",
      },
    });
    const ex = explainSitting({
      decision,
      state: STATE,
      brain: { action: "practice", reason: "twin says steady" },
      knowledge: { concepts: ["attention"], citations: [{ slug: "attention-essay", title: "Attention Essay" }] },
    });
    expect(ex.summary).toContain("steps");
    expect(ex.evidence.some((e) => e.kind === "state")).toBe(true);
    expect(ex.evidence.some((e) => e.kind === "brain")).toBe(true);
    expect(ex.evidence.some((e) => e.kind === "knowledge" && e.evidenceId === "attention-essay")).toBe(true);
    expect(ex.evidence.some((e) => e.evidenceId === "dimension:attention")).toBe(true);
    expect(ex.confidence).toBeGreaterThan(0.5);
  });

  it("lists missing evidence as uncertainty instead of hiding it", () => {
    const decision = decideSession({ minutes: 8, gate: "evening", energy: "low", mode: "single", safety: "hold" });
    const ex = explainSitting({ decision, state: null });
    expect(ex.uncertainty).toContain("no state snapshot for this sitting");
    expect(ex.evidence.some((e) => e.kind === "safety")).toBe(true);
  });
});

describe("bias audit (F23)", () => {
  it("flags a dominant category and lists missing ones", () => {
    const balanced = auditCategoryBalance({ tradition: 20, psychology: 20, product: 20, user_outcome: 20, lineage: 20 });
    expect(balanced.balanced).toBe(true);
    expect(balanced.dominantShare).toBeCloseTo(0.2, 2);

    const skewed = auditCategoryBalance({ tradition: 90, psychology: 10 });
    expect(skewed.balanced).toBe(false);
    expect(skewed.dominant).toBe("tradition");
    expect(skewed.missing).toContain("product");
    expect(skewed.missing.length).toBe(BIAS_CATEGORIES.length - 2);
  });

  it("checks language balance", () => {
    expect(auditLanguageBalance({ en: 50, hi: 50 }).balanced).toBe(true);
    const skewed = auditLanguageBalance({ en: 95, hi: 5 });
    expect(skewed.balanced).toBe(false);
    expect(skewed.dominant).toBe("en");
  });
});

describe("calibration dashboard (F23)", () => {
  it("reports coverage, width and honesty together", () => {
    const f = (id: string, value: number): Forecast => ({
      id, kind: "energy", value, low: value - 0.1, high: value + 0.1,
      madeAt: "2026-12-01T00:00:00Z", horizonHours: 24, evidence: 6,
      modelVersion: "v1", limitations: ["not a lab"],
    });
    const scores = [0.52, 0.41, 0.31, 0.59, 0.71].map((actual, i) =>
      scoreForecast(f(`f${i}`, actual - 0.02), actual),
    );
    const report = buildCalibrationReport(scores);
    expect(report.scored).toBe(5);
    expect(report.ready).toBe(true);
    expect(report.coverage).toBe(1);
    expect(report.honest).toBe(true);
    expect(report.summary.length).toBeGreaterThan(5);
  });

  it("is not ready with no scored forecasts", () => {
    const report = buildCalibrationReport([]);
    expect(report.ready).toBe(false);
    expect(report.honest).toBe(false);
  });
});
