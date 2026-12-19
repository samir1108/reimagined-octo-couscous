import { describe, expect, it } from "vitest";

import { computeHumanModel, readDimensionByKey, measuredReadings, HUMAN_MODEL_NOTE } from "@/lib/human/humanModel";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";

function belief(concept: string, mean: number, observations = 4, spread = 0.1) {
  return {
    concept,
    modelVersion: "blend.v1",
    estimate: {
      mean,
      sd: 0.1,
      spread,
      observations,
      lastUpdated: "2026-12-19T08:00:00Z",
      evidenceIds: [],
    },
  };
}

function twinWith(partial: Record<string, { mean: number; observations?: number; spread?: number }>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, spec] of Object.entries(partial)) {
    twin.beliefs[concept] = belief(concept, spec.mean, spec.observations ?? 4, spec.spread ?? 0.1);
  }
  return twin;
}

function addEvidence(
  twin: Twin,
  concept: string,
  observedValue: number,
  observedAt: string,
  weight = 1,
): void {
  twin.evidence.push({
    id: `${concept}-${twin.evidence.length}`,
    inputId: "inp",
    concept,
    concepts: [concept],
    observedValue,
    observedAt,
    provenance: "reported",
    detail: [],
    weight,
  });
}

describe("the Living Human Model", () => {
  it("is an empty, honest model when there is no Twin", () => {
    const model = computeHumanModel(null);
    expect(model.total).toBe(100);
    expect(model.measured).toBe(0);
    expect(model.readings).toHaveLength(100);
    expect(model.readings.every((r) => r.level === null)).toBe(true);
    expect(model.byGroup).toHaveLength(9);
    expect(model.byGroup.every((g) => g.measured === 0 && g.averageLevel === null)).toBe(true);
    expect(model.note).toContain("not a clinical measure");
    expect(HUMAN_MODEL_NOTE).toBe(model.note);
  });

  it("reads capacity, level, levelName, stability and basis for an informed dimension", () => {
    const twin = twinWith({ awareness: { mean: 0.8, observations: 4, spread: 0.1 } });
    const reading = readDimensionByKey(twin, "self_awareness", "2026-12-19T09:00:00Z")!;
    expect(reading.capacity).toBeCloseTo(0.8, 10);
    expect(reading.level).toBe(8);
    expect(reading.levelName).toBe("Stable");
    expect(reading.stability).toBeCloseTo(0.9, 10);
    expect(reading.basis).toEqual(["awareness"]);
    expect(reading.confidence).toBeGreaterThan(0);
    expect(reading.confidence).toBeLessThanOrEqual(1);
  });

  it("uses only the informed concepts of a composite dimension", () => {
    // observation = awareness + witness; only awareness is informed.
    const twin = twinWith({ awareness: { mean: 0.8 } });
    const reading = readDimensionByKey(twin, "observation", "2026-12-19T09:00:00Z")!;
    expect(reading.basis).toEqual(["awareness"]);
    expect(reading.levelName).toBe("Stable");
  });

  it("inverts an inverted concept (inner silence reads stress inverted)", () => {
    const twin = twinWith({ thought: { mean: 0.8 }, stress: { mean: 0.2 } });
    const reading = readDimensionByKey(twin, "inner_silence", "2026-12-19T09:00:00Z")!;
    // (1 - 0.8 + 1 - 0.2) / 2 = 0.5 → level 5
    expect(reading.capacity).toBeCloseTo(0.5, 10);
    expect(reading.level).toBe(5);
    expect(reading.levelName).toBe("Practicing");
  });

  it("stays null for a dimension the Twin cannot yet speak to", () => {
    const twin = twinWith({ awareness: { mean: 0.8 } });
    const reading = readDimensionByKey(twin, "identification", "2026-12-19T09:00:00Z")!;
    expect(reading.level).toBeNull();
    expect(reading.basis).toEqual([]);
  });

  it("derives EVOLUTION and recent STATE from evidence records", () => {
    const twin = twinWith({ awareness: { mean: 0.6, spread: 0.05 } });
    addEvidence(twin, "awareness", 0.4, "2026-12-10T09:00:00Z");
    addEvidence(twin, "awareness", 0.8, "2026-12-19T08:00:00Z");
    const reading = readDimensionByKey(twin, "self_awareness", "2026-12-19T09:00:00Z")!;
    expect(reading.evolution).toEqual({ from: 0.4, to: 0.8, trend: expect.closeTo(0.4, 5), points: 2 });
    expect(reading.state).toBeCloseTo(0.6, 10);

    // Same evidence, months later: STATE goes quiet, EVOLUTION stays.
    const later = readDimensionByKey(twin, "self_awareness", "2027-03-01T00:00:00Z")!;
    expect(later.state).toBeNull();
    expect(later.evolution.points).toBe(2);
  });

  it("summarises measured counts per group", () => {
    const twin = twinWith({ awareness: { mean: 0.6 }, energy: { mean: 0.5 } });
    const model = computeHumanModel(twin, "2026-12-19T09:00:00Z");
    expect(model.measured).toBe(model.readings.filter((r) => r.level !== null).length);
    expect(model.measured).toBeGreaterThan(0);
    expect(model.measured).toBeLessThan(100);
    expect(measuredReadings(model)).toHaveLength(model.measured);
    const consciousness = model.byGroup.find((g) => g.id === "consciousness_awareness")!;
    expect(consciousness.measured).toBeGreaterThan(0);
    expect(consciousness.averageLevel).not.toBeNull();
    expect(consciousness.averageLevel!).toBeGreaterThanOrEqual(0);
    expect(consciousness.averageLevel!).toBeLessThanOrEqual(10);
  });
});
