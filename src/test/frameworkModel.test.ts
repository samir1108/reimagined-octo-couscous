import { describe, expect, it } from "vitest";

import { HUMAN_DIMENSIONS } from "@/lib/human/dimensions";
import type { HumanModel as LivingHumanModel } from "@/lib/human/humanModel";
import {
  CONSCIOUSNESS_DIMENSIONS,
  H12_CAPACITIES,
  MAP_STATUS_LABEL,
  PRE_AWAKENING,
  V_BANDS_21,
  V_CONTEXTS,
  V_LEVELS_21,
  V_SUBDIMENSIONS,
  buildConsciousnessMap,
  buildVLevelAssessment,
  capacitiesAverage,
  capacityStage,
  getVLevel21,
  mapStatusCounts,
  readCapacities,
  vLevelFromValue,
} from "@/lib/framework";

/**
 * P0 — the canonical framework: V-21, H-12 capacities, 15-dimension map and
 * nine life domains speaking one measurement language.
 */

const DIM_KEYS = new Set(HUMAN_DIMENSIONS.map((d) => d.key));

function reading(key: string, state: number | null, level: number | null, confidence = 0.6) {
  return {
    id: 0,
    key,
    label: key,
    group: "test",
    level,
    levelName: level !== null ? "L" : null,
    capacity: level !== null ? level / 10 : null,
    state,
    stability: 0.8,
    evolution: { from: null, to: null, trend: null, points: 0 },
    confidence,
    basis: [],
  };
}

describe("V-21 canonical vertical scale", () => {
  it("has 21 stages across 7 bands, preceded by 3 pre-awakening stages", () => {
    expect(V_LEVELS_21).toHaveLength(21);
    expect(V_BANDS_21).toHaveLength(7);
    expect(PRE_AWAKENING.map((p) => p.label)).toEqual(["0.1", "0.2", "0.3"]);
    expect(V_LEVELS_21.map((s) => s.level)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1));
    for (const band of V_BANDS_21) {
      const stages = V_LEVELS_21.filter((s) => s.band === band.band);
      expect(stages.length, band.name).toBe(3);
      expect(stages[0].level).toBe(band.range[0]);
      expect(stages[stages.length - 1].level).toBe(band.range[1]);
    }
    expect(getVLevel21(21)?.name).toBe("Post-Path Naturalness");
    expect(getVLevel21(1)?.bandName).toBe("The Awakening");
  });

  it("maps the stored 11-band value onto V-21 deterministically", () => {
    expect(vLevelFromValue(0.2)).toMatchObject({ level: null, label: "0.1", band: 0 });
    expect(vLevelFromValue(0.5)).toMatchObject({ level: null, label: "0.2", band: 0 });
    expect(vLevelFromValue(0.9)).toMatchObject({ level: null, label: "0.3", band: 0 });
    expect(vLevelFromValue(1)).toMatchObject({ level: 1, label: "V1", name: "Sleeper Awakening", band: 1 });
    expect(vLevelFromValue(10)).toMatchObject({ level: 21, label: "V21", band: 7 });
    expect(vLevelFromValue(15)).toMatchObject({ level: 21, band: 7 });

    let previous = 0;
    for (let v = 1; v <= 10; v += 0.25) {
      const level = vLevelFromValue(v).level!;
      expect(level).toBeGreaterThanOrEqual(1);
      expect(level).toBeLessThanOrEqual(21);
      expect(level).toBeGreaterThanOrEqual(previous);
      previous = level;
    }
    expect(vLevelFromValue(Number.NaN).level).toBeNull();
  });

  it("builds a V assessment from seven sub-dimensions and five contexts", () => {
    expect(V_SUBDIMENSIONS).toHaveLength(7);
    expect(V_CONTEXTS).toHaveLength(5);
    const assessment = buildVLevelAssessment({
      dimensions: {
        thoughtAwareness: 8,
        emotionalPresence: 4,
        bodyAwareness: 6,
        relationalClarity: 3,
        situationalResponse: 7,
        selfInquiryDepth: 5,
        formIdentification: 9,
      },
      context: { underStress: 2 },
      confidence: 0.7,
    });
    expect(assessment.dimensions.thoughtAwareness).toBe(8);
    expect(assessment.overall).toBeCloseTo((8 + 4 + 6 + 3 + 7 + 5 + 9) / 7, 5);
    expect(assessment.confidence).toBe(0.7);
    expect(buildVLevelAssessment({ dimensions: {} }).overall).toBe(0);
  });
});

describe("H-12 horizontal capacities", () => {
  it("defines twelve capacities, each backed by real 100-dimension keys", () => {
    expect(H12_CAPACITIES).toHaveLength(12);
    expect(new Set(H12_CAPACITIES.map((c) => c.id)).size).toBe(12);
    for (const capacity of H12_CAPACITIES) {
      expect(capacity.definition.length, capacity.id).toBeGreaterThan(10);
      expect(capacity.dimensionKeys.length, capacity.id).toBeGreaterThanOrEqual(3);
      for (const key of capacity.dimensionKeys) {
        expect(DIM_KEYS.has(key), `${capacity.id} → unknown dimension ${key}`).toBe(true);
      }
    }
    expect(H12_CAPACITIES.map((c) => c.label)).toContain("Equanimity");
    expect(H12_CAPACITIES.map((c) => c.label)).toContain("Dedication");
  });

  it("maps scores onto the four stages and leaves unmeasured null", () => {
    expect(capacityStage(1).id).toBe("recognition");
    expect(capacityStage(2.5).id).toBe("development");
    expect(capacityStage(5).id).toBe("stabilization");
    expect(capacityStage(7.5).id).toBe("mastery");
    expect(capacityStage(10).id).toBe("mastery");
    expect(capacityStage(null).id).toBe("unmeasured");
  });

  it("reads capacities from the Living Human Model without inventing numbers", () => {
    const empty = readCapacities(null);
    expect(empty).toHaveLength(12);
    expect(empty.every((c) => c.score === null && c.evidence === "unmeasured")).toBe(true);
    expect(capacitiesAverage(empty)).toBeNull();

    const human = {
      readings: [
        reading("observation", 0.8, 8),
        reading("awareness", 0.8, 8),
        reading("perceptual_awareness", 0.8, 8),
        reading("automaticity_awareness", 0.8, 8),
        reading("inner_silence", 0.5, null),
        reading("meditation_depth", 0.5, null),
        reading("mental_stability", 0.5, null),
        reading("thought_control", 0.5, null),
      ],
    } as unknown as LivingHumanModel;
    const readings = readCapacities(human);
    const awareness = readings.find((c) => c.id === "awareness")!;
    expect(awareness.score).toBe(8);
    expect(awareness.stage).toBe("mastery");
    expect(awareness.evidence).toBe("measured");
    expect(awareness.sourceKeys).toContain("observation");

    const stillness = readings.find((c) => c.id === "stillness")!;
    expect(stillness.score).toBe(5);
    expect(stillness.stage).toBe("stabilization");
    expect(stillness.evidence).toBe("inferred");

    const courage = readings.find((c) => c.id === "courage")!;
    expect(courage.score).toBeNull();
    expect(courage.evidence).toBe("unmeasured");
    expect(capacitiesAverage(readings)).toBeGreaterThan(0);
  });
});

describe("15-dimension Consciousness Map", () => {
  it("lists the fifteen dimensions with unique ids and indexes 1..15", () => {
    expect(CONSCIOUSNESS_DIMENSIONS).toHaveLength(15);
    expect(CONSCIOUSNESS_DIMENSIONS.map((d) => d.index)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(new Set(CONSCIOUSNESS_DIMENSIONS.map((d) => d.id)).size).toBe(15);
    expect(Object.keys(MAP_STATUS_LABEL)).toHaveLength(4);
  });

  it("reports all fifteen honestly when nothing is modelled yet", () => {
    const map = buildConsciousnessMap();
    expect(map).toHaveLength(15);
    expect(map.every((d) => d.status === "not_yet")).toBe(true);
    expect(mapStatusCounts(map)).toEqual({ measured: 0, self_report: 0, inferred: 0, not_yet: 15 });
    expect(map.find((d) => d.id === "life_domains")?.value).toBe("9 domains available");
  });

  it("shows real readings when the model has evidence, and never over-claims", () => {
    const vLevel = vLevelFromValue(5.5);
    const capacities = readCapacities({
      readings: [reading("observation", 0.7, 7), reading("awareness", 0.7, 7), reading("presence", 0.7, 7)],
    } as unknown as LivingHumanModel);
    const map = buildConsciousnessMap({
      vLevel,
      hOverall: 0.5,
      capacities,
      lifeDomains: [{ id: "work", label: "Work", count: 2 }],
      time: "morning",
    });
    const byId = new Map(map.map((d) => [d.id, d]));
    expect(byId.get("vertical")?.status).toBe("inferred");
    expect(byId.get("vertical")?.value).toContain(vLevel.label);
    expect(byId.get("horizontal")?.status).toBe("measured");
    expect(byId.get("horizontal")?.value).toContain("Breadth 50%");
    expect(byId.get("life_domains")?.status).toBe("self_report");
    expect(byId.get("time")?.status).toBe("self_report");
    // Unmodelled dimensions must stay honest.
    for (const id of ["chakra", "gunas", "pranas", "samskaras", "archetypes", "frequency", "integration"]) {
      expect(byId.get(id)?.status, id).toBe("not_yet");
      expect(byId.get(id)?.value, id).toBeNull();
    }
    const counts = mapStatusCounts(map);
    expect(counts.measured + counts.self_report + counts.inferred + counts.not_yet).toBe(15);
  });
});
