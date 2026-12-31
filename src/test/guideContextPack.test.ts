import { describe, expect, it } from "vitest";
import { buildGuideContextPack } from "@/lib/guide/guideContextPack";
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const STATE: UnifiedStateVector = {
  generatedAt: "2026-12-31T00:00:00.000Z",
  vLevel: 4, hLevel: 0.42, witness: { stability: 0.5, depth: 0.4, gap: 0.2 },
  energy: "medium", loops: ["VAL001"], dimensionBands: { thought: 5 }, lifeStress: 0.4,
  weakestDimensions: [{ key: "attention", label: "Attention", level: 2, confidence: 0.8, trend: -0.2 }],
  salience: [{ id: "dimension:attention", score: 0.8, reasons: ["high severity", "active loop"] }],
};

const MATRIX = { generatedAt: "2026-12-31T00:00:00.000Z", userId: "u1" } as unknown as UserMatrix;

describe("Guide context pack (G1)", () => {
  it("builds a compact, citable prompt from the unified state", () => {
    const pack = buildGuideContextPack({
      matrix: MATRIX,
      state: STATE,
      message: "i keep procrastinating at work and feel guilty",
    });
    expect(pack.vLevel).toBe(4);
    expect(pack.topMirrors[0].id).toBe("dimension:attention");
    expect(pack.loops).toEqual(["VAL001"]);
    expect(pack.weakest[0].key).toBe("attention");
    expect(pack.citations.length).toBeGreaterThan(0);
    expect(pack.concepts.length).toBeGreaterThan(0);
    expect(pack.prompt).toContain("V-Level 4");
    expect(pack.prompt).toContain("PRIORITY: dimension:attention");
    expect(pack.prompt).toContain("LOOPS: VAL001");
    expect(pack.prompt).toContain("KNOWLEDGE:");
  });

  it("says so honestly when no source matched", () => {
    const pack = buildGuideContextPack({ matrix: MATRIX, state: STATE, message: "" });
    expect(pack.citations).toEqual([]);
    expect(pack.prompt).toContain("no matching source");
  });
});
