import { describe, expect, it } from "vitest";
import { decideSession } from "@/lib/session-shell/sessionEngine";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

function state(overrides: Partial<UnifiedStateVector> = {}): UnifiedStateVector {
  return {
    generatedAt: "2026-12-31T00:00:00.000Z",
    vLevel: 5,
    hLevel: 0.5,
    witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
    energy: "medium",
    loops: [],
    dimensionBands: {},
    lifeStress: 0.1,
    weakestDimensions: [],
    salience: [],
    ...overrides,
  };
}

const base = { minutes: 20, gate: "morning", energy: "medium", mode: "sequence" as const, safety: "clear" as const };

describe("Unified State Vector → decideSession (F12)", () => {
  it("a low V-Level state caps the sitting gentler than without state", () => {
    const withoutState = decideSession(base);
    const withLowV = decideSession({ ...base, state: state({ vLevel: 1 }) });
    expect(withLowV.steps).toBeLessThanOrEqual(withoutState.steps);
    expect(withLowV.reasons.some((r) => r.includes("low V-Level"))).toBe(true);
  });

  it("surfaces life stress and the top priority mirror in the reasons", () => {
    const decision = decideSession({
      ...base,
      state: state({
        lifeStress: 0.7,
        salience: [{ id: "dimension:attention", score: 0.75, reasons: ["high severity", "active loop"] }],
      }),
    });
    expect(decision.reasons.some((r) => r.includes("life stress"))).toBe(true);
    expect(decision.reasons.some((r) => r.includes("priority dimension:attention"))).toBe(true);
    expect(decision.reasons.some((r) => r.includes("high severity"))).toBe(true);
  });

  it("is unchanged when no state is provided (backwards compatible)", () => {
    const a = decideSession(base);
    const b = decideSession({ ...base, state: null });
    expect(b.steps).toBe(a.steps);
    expect(b.framework.id).toBe(a.framework.id);
  });
});
