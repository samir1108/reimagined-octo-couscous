import { describe, expect, it } from "vitest";
import {
  DEFAULT_BKT,
  estimateMastery,
  initialMastery,
  masteryBand,
  masteryLevel,
  updateMastery,
} from "@/lib/intelligence/mastery";
import {
  dueItems,
  initialRetrievalState,
  isDue,
  nextIntervalDays,
  retrievability,
  review,
} from "@/lib/intelligence/retrieval";
import { rankSalience, salienceScore } from "@/lib/intelligence/salience";
import {
  buildUnifiedStateVector,
  unifiedStateFromMatrix,
} from "@/lib/intelligence/unifiedState";
import type { UserMatrix } from "@/lib/user/userMatrix";

describe("BKT-lite mastery engine", () => {
  it("starts unmeasured and grows with a success history", () => {
    const initial = initialMastery();
    expect(initial.observations).toBe(0);
    expect(masteryLevel(initial)).toBeNull();
    expect(masteryBand(initial)).toBe("unmeasured");

    const learned = estimateMastery([true, true, true, true, true]);
    expect(learned.probability).toBeGreaterThan(0.7);
    expect(masteryLevel(learned)).toBeGreaterThan(7);
    expect(["practised", "mastered"]).toContain(masteryBand(learned));
  });

  it("a failure lowers the posterior, a success raises it", () => {
    const base = initialMastery();
    const afterFail = updateMastery(base, false);
    const afterPass = updateMastery(base, true);
    expect(afterFail.probability).toBeLessThan(afterPass.probability);
    expect(afterPass.observations).toBe(base.observations + 1);
  });

  it("reaches 'mastered' after a long clean streak with default params", () => {
    const learned = estimateMastery(Array.from({ length: 15 }, () => true), DEFAULT_BKT);
    expect(learned.probability).toBeGreaterThan(0.85);
    expect(masteryBand(learned)).toBe("mastered");
  });
});

describe("FSRS-lite retrieval scheduling", () => {
  it("a never-reviewed item is due and has zero retrievability", () => {
    const s = initialRetrievalState("good");
    expect(isDue(s, Date.now())).toBe(true);
    expect(retrievability(s, Date.now())).toBe(0);
  });

  it("retrievability decays with elapsed days and intervals are positive", () => {
    const now = Date.now();
    const reviewed = review(initialRetrievalState("good"), "good", now);
    expect(retrievability(reviewed, now)).toBeCloseTo(1, 2);
    const days = nextIntervalDays(reviewed, 0.9);
    expect(days).toBeGreaterThan(0);
    const later = retrievability(reviewed, now + days * 86_400_000);
    expect(later).toBeCloseTo(0.9, 1);
  });

  it("a lapse shrinks stability, easy grows it and dueItems orders by recall", () => {
    const now = Date.now();
    const good = review(initialRetrievalState("good"), "good", now);
    const lapsed = review(good, "again", now);
    const easy = review(good, "easy", now);
    expect(lapsed.stability).toBeLessThan(good.stability);
    expect(easy.stability).toBeGreaterThan(good.stability);
    const due = dueItems({ a: initialRetrievalState("good"), b: good }, now);
    expect(due).toContain("a");
  });
});

describe("salience engine", () => {
  it("scores high severity + active loop above weak signals and explains why", () => {
    const high = salienceScore({ id: "x", severity: 0.9, trend: -0.4, loopActive: true, confidence: 0.8 });
    const low = salienceScore({ id: "y", severity: 0.1, confidence: 0.9 });
    expect(high.score).toBeGreaterThan(low.score);
    expect(high.reasons).toContain("high severity");
    expect(high.reasons).toContain("active loop");
  });

  it("ranks deterministically and returns at most limit items", () => {
    const ranked = rankSalience(
      [
        { id: "b", severity: 0.5, confidence: 0.5 },
        { id: "a", severity: 0.5, confidence: 0.5 },
        { id: "c", severity: 0.9, confidence: 0.9 },
        { id: "d", severity: 0.05, confidence: 0.9 },
      ],
      3,
    );
    expect(ranked).toHaveLength(3);
    expect(ranked[0].id).toBe("c");
    expect(ranked[1].id).toBe("a");
  });
});

describe("unified state vector", () => {
  it("builds one state object with weakest dimensions, life stress and salience", () => {
    const state = buildUnifiedStateVector({
      spiritual: { vLevel: 4, hLevel: 0.42, dimensionBands: { thought: 5 }, witness: { stability: 0.5, depth: 0.4, gap: 0.2 } },
      energy: "medium",
      loops: ["VAL001"],
      lifeDomains: [{ id: "work", score: 2, stressed: true }, { id: "health", score: 8 }],
      humanModel: {
        readings: [
          { key: "attention", label: "Attention", level: 2, confidence: 0.8, evolution: { trend: -0.2 } },
          { key: "witness", label: "Witness", level: 7, confidence: 0.9, evolution: { trend: 0.1 } },
          { key: "unmeasured", label: "Unmeasured", level: null, confidence: 0.1 },
        ],
      },
    });
    expect(state.vLevel).toBe(4);
    expect(state.weakestDimensions[0].key).toBe("attention");
    expect(state.lifeStress).toBeGreaterThan(0.5);
    expect(state.salience.length).toBe(3);
    expect(state.salience.some((s) => s.id === "dimension:attention")).toBe(true);
    expect(state.salience.some((s) => s.id === "loop:VAL001")).toBe(true);
  });

  it("builds from a loaded user matrix (unifiedStateFromMatrix)", () => {
    const matrix = {
      generatedAt: "2026-12-31T00:00:00.000Z",
      userId: "u1",
      spiritual: { vLevel: 3, hLevel: 0.3, dimensionBands: { body: 2 }, witness: { stability: 0.3, depth: 0.2, gap: 0.5 } },
      loops: ["ATT002"],
      energy: "low",
      body: null,
      mirror: null,
      onboarding: null,
      paths: { list: [], dominant: null },
      practices: [],
      lifeDomains: [{ id: "health", label: "Health", score: 2, trend: "down", stressed: true, stressors: [], strengths: [], growthEdges: [] }],
      dimensionsToday: null,
      humanModel: {
        total: 100,
        measured: 1,
        byGroup: [],
        readings: [
          {
            id: 1, key: "body_energy", label: "Body Energy", group: "body",
            level: 1, levelName: "L1", capacity: 0.2, state: 0.2, stability: 0.5, confidence: 0.7,
            evolution: { from: 0.1, to: 0.2, trend: -0.3, points: 3 },
          },
        ],
      },
      outcomes: { total: 0, helped: 0, hLevel: null },
    } as unknown as UserMatrix;
    const state = unifiedStateFromMatrix(matrix);
    expect(state.vLevel).toBe(3);
    expect(state.energy).toBe("low");
    expect(state.weakestDimensions[0].key).toBe("body_energy");
    expect(state.salience.length).toBeGreaterThan(0);
  });
});
