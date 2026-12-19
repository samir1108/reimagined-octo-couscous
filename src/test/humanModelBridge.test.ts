import { describe, expect, it } from "vitest";

import { computeHumanModel } from "@/lib/human/humanModel";
import { HUMAN_DIMENSIONS } from "@/lib/human/dimensions";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";
import { LAYER_DIMENSION_KEYS, livingModelToHumanModel } from "@/lib/humanModel/fromLiving";
import { HUMAN_LAYER_IDS } from "@/lib/humanModel/types";

/**
 * E11 — one Human Model, two surfaces. The 100-dimension Living Human Model
 * over the Twin is canonical; the legacy 12-layer shape is a projection of it,
 * never a second competing builder.
 */

function belief(concept: string, mean: number, observations = 5) {
  return {
    concept,
    modelVersion: "blend.v1",
    estimate: {
      mean,
      sd: 0.1,
      spread: 0.1,
      observations,
      lastUpdated: "2026-12-19T08:00:00Z",
      evidenceIds: [],
    },
  };
}

function twinWith(partial: Record<string, number>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, mean] of Object.entries(partial)) twin.beliefs[concept] = belief(concept, mean);
  return twin;
}

describe("E11 human model bridge (Living → 12 layers)", () => {
  it("every layer's dimension keys exist in the 100-dimension catalog", () => {
    const keys = new Set(HUMAN_DIMENSIONS.map((d) => d.key));
    for (const layer of HUMAN_LAYER_IDS) {
      expect(LAYER_DIMENSION_KEYS[layer].length).toBeGreaterThan(0);
      for (const key of LAYER_DIMENSION_KEYS[layer]) {
        expect(keys.has(key), `${layer} → unknown dimension ${key}`).toBe(true);
      }
    }
  });

  it("projects a measured living model onto the twelve layers without inventing numbers", () => {
    const living = computeHumanModel(
      twinWith({ awareness: 0.8, attention: 0.6, emotion: 0.4, body_awareness: 0.7, relationship: 0.5, purpose: 0.9 }),
      "2026-12-19T09:00:00Z",
    );
    expect(living.measured).toBeGreaterThan(0);
    const legacy = livingModelToHumanModel(living, { userId: "u1", now: new Date("2026-12-19T09:00:00Z") });

    expect(legacy.userId).toBe("u1");
    expect(legacy.version).toBe(1);
    expect(Object.keys(legacy.layers).sort()).toEqual([...HUMAN_LAYER_IDS].sort());

    // identity ← awareness (0.8 → level 8)
    expect(legacy.layers.identity.state).toBeGreaterThan(0.6);
    expect(legacy.layers.identity.evidence.some((e) => e.signal.startsWith("dimension:"))).toBe(true);
    // emotion ← emotion (0.4)
    expect(legacy.layers.emotion.state).toBeLessThan(0.6);
    // meaning/work ← purpose (0.9)
    expect(legacy.layers.meaning.state).toBeGreaterThan(0.6);
    expect(legacy.layers.work.state).toBeGreaterThan(0.6);

    // The summary is built from the projected layers, not copied.
    expect(legacy.summary.observedLayers.length).toBeGreaterThan(0);
    expect(legacy.layers.meaning.predicted.y1.mid).toBeGreaterThan(0);
  });

  it("layers with no measured dimensions keep the honest empty default", () => {
    const living = computeHumanModel(twinWith({ relationship: 0.5 }), "2026-12-19T09:00:00Z");
    const legacy = livingModelToHumanModel(living, { userId: "u1" });
    expect(legacy.layers.relational.evidence.length).toBeGreaterThan(0);
    for (const id of ["body", "thought", "identity", "environment"] as const) {
      expect(legacy.layers[id].evidence).toHaveLength(0);
      expect(legacy.layers[id].state).toBe(0.5);
      expect(legacy.layers[id].confidence).toBe(0.25);
    }
  });

  it("an empty living model projects to twelve empty layers", () => {
    const living = computeHumanModel(null);
    expect(living.measured).toBe(0);
    const legacy = livingModelToHumanModel(living, { userId: "u1" });
    for (const id of HUMAN_LAYER_IDS) {
      expect(legacy.layers[id].state).toBe(0.5);
      expect(legacy.layers[id].confidence).toBe(0.25);
      expect(legacy.layers[id].evidence).toHaveLength(0);
    }
    expect(legacy.summary.observedLayers).toEqual([]);
  });

  it("uses the previous snapshot only to advance the version", () => {
    const living = computeHumanModel(twinWith({ awareness: 0.7 }), "2026-12-19T09:00:00Z");
    const first = livingModelToHumanModel(living, { userId: "u1" });
    const second = livingModelToHumanModel(living, { userId: "u1", previous: first });
    expect(first.version).toBe(1);
    expect(second.version).toBe(2);
  });
});
