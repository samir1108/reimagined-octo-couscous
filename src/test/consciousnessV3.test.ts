import { describe, expect, it } from "vitest";
import {
  V_BANDS_11,
  bypassingRisk,
  darkNightRisk,
  detectVRegression,
  growthVelocity,
  vBand11FromStage,
  vBand11FromValue,
  witnessQuality,
} from "@/lib/consciousness/consciousnessV3";

describe("consciousness v3 (F17)", () => {
  it("maps values and V-21 stages onto the 11-band developmental view", () => {
    expect(V_BANDS_11).toHaveLength(11);
    expect(vBand11FromValue(0).id).toBe("survival");
    expect(vBand11FromValue(10).id).toBe("unity");
    expect(vBand11FromValue(4.2).id).toBe("exploration");
    expect(vBand11FromStage(1).id).toBe("survival");
    expect(vBand11FromStage(21).id).toBe("unity");
    expect(vBand11FromStage(9).band).toBe(5);
  });

  it("computes growth velocity per 30 days and detects regression", () => {
    const rising = [
      { at: "2026-11-01T00:00:00Z", value: 3 },
      { at: "2026-12-01T00:00:00Z", value: 4 },
    ];
    expect(growthVelocity(rising)).toBeCloseTo(1, 1);
    expect(growthVelocity([rising[0]])).toBeNull();
    expect(growthVelocity([{ at: "2026-11-01T00:00:00Z", value: 3 }, { at: "2026-11-01T00:00:00Z", value: 4 }])).toBeNull();

    const regressed = detectVRegression([
      { at: "2026-10-01T00:00:00Z", value: 5 },
      { at: "2026-11-01T00:00:00Z", value: 6 },
      { at: "2026-12-01T00:00:00Z", value: 4.8 },
    ]);
    expect(regressed.regressed).toBe(true);
    expect(regressed.delta).toBeCloseTo(-1.2, 1);
    expect(detectVRegression([{ at: "2026-12-01T00:00:00Z", value: 4 }]).regressed).toBe(false);
  });

  it("scores witness quality from stability, depth and gap", () => {
    expect(witnessQuality({ stability: 0.9, depth: 0.9, gap: 0.1 }).band).toBe("deep");
    expect(witnessQuality({ stability: 0.1, depth: 0.1, gap: 0.9 }).band).toBe("starting");
    expect(witnessQuality({ stability: 0.5, depth: 0.5, gap: 0.5 }).quality).toBeGreaterThan(0.4);
  });

  it("raises dark-night watch / care from multiple risk signals", () => {
    expect(darkNightRisk({ vDelta: null, witnessQuality: 0.8, lifeStress: 0.1, energy: "high" }).level).toBe("none");
    const watch = darkNightRisk({ vDelta: -0.5, witnessQuality: 0.8, lifeStress: 0.1, energy: "medium" });
    expect(watch.level).toBe("watch");
    expect(watch.reasons.some((r) => r.includes("V dropped"))).toBe(true);
    const care = darkNightRisk({ vDelta: -0.8, witnessQuality: 0.2, lifeStress: 0.8, energy: "low", moodTrend: -0.5 });
    expect(care.level).toBe("care");
    expect(care.risk).toBeGreaterThanOrEqual(0.6);
  });

  it("flags spiritual bypassing when practice/insight outruns integration", () => {
    const flagged = bypassingRisk({ practiceLevel: 8, insightDepth: 8, integration: 0.1 });
    expect(flagged.flagged).toBe(true);
    expect(flagged.reasons.length).toBeGreaterThan(0);
    const grounded = bypassingRisk({ practiceLevel: 5, insightDepth: 5, integration: 0.9 });
    expect(grounded.flagged).toBe(false);
  });
});
