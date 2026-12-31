import { describe, expect, it } from "vitest";
import {
  detectConflicts,
  estimateConfidence,
  evidenceWeight,
  isValidNow,
  normaliseObservation,
  recencyWeight,
  type Observation,
} from "@/lib/intelligence/observation";
import { ONTOLOGY_VERSION } from "@/lib/human/schema";

const NOW = Date.parse("2026-12-31T12:00:00.000Z");

function obs(overrides: Partial<Observation> = {}): Observation {
  return normaliseObservation(
    {
      userId: "u1",
      source: "journal",
      dimensionKey: "attention",
      mirrorId: "mind.attention",
      layer: "state",
      kind: "reported",
      value: 0.6,
      observedAt: "2026-12-31T12:00:00.000Z",
      ...overrides,
    },
    "2026-12-31T12:00:00.000Z",
  );
}

describe("Observation contract", () => {
  it("fills id, ontology version, consent scope and clamps values", () => {
    const o = normaliseObservation({
      userId: "u1",
      source: "wearable",
      value: 1.7,
      method: "hrv-sensor",
    });
    expect(o.id).toBeTruthy();
    expect(o.ontologyVersion).toBe(ONTOLOGY_VERSION);
    expect(o.consentScope).toBe("health");
    expect(o.value).toBe(1);
    expect(o.confidence).toBeGreaterThan(0.5);
  });

  it("derives delta from prevValue and keeps unverified confidence honest", () => {
    const o = obs({ value: 0.8, prevValue: 0.5 });
    expect(o.delta).toBe(0.3);
    const journal = estimateConfidence({ source: "journal", kind: "reported" });
    const verified = estimateConfidence({ source: "journal", kind: "reported", userVerified: true });
    expect(verified).toBeGreaterThan(journal);
    expect(journal).toBeLessThan(0.5);
  });

  it("decays by recency with a per-source half-life", () => {
    const fresh = obs({ source: "wearable", observedAt: "2026-12-31T12:00:00.000Z" });
    expect(recencyWeight(fresh, NOW)).toBeCloseTo(1, 2);
    const threeDays = obs({ source: "wearable", observedAt: "2026-12-28T12:00:00.000Z" });
    expect(recencyWeight(threeDays, NOW)).toBeCloseTo(Math.exp(-1), 2);
    const oldJournal = obs({ source: "journal", observedAt: "2026-12-01T12:00:00.000Z" });
    expect(recencyWeight(oldJournal, NOW)).toBeLessThan(recencyWeight(threeDays, NOW));
    expect(evidenceWeight(fresh, NOW)).toBeLessThanOrEqual(fresh.confidence);
  });

  it("surfaces contradictory observations instead of averaging them away", () => {
    const a = obs({ id: "a", value: 0.9, observedAt: "2026-12-30T12:00:00.000Z" });
    const b = obs({ id: "b", value: 0.3, observedAt: "2026-12-31T12:00:00.000Z" });
    const c = obs({ id: "c", value: 0.85, observedAt: "2026-12-31T12:00:00.000Z" });
    const conflicts = detectConflicts([a, b, c]);
    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts[0].key).toBe("mind.attention|state");
    expect(conflicts.some((x) => x.a.id === "a" && x.b.id === "b")).toBe(true);
    const unrelated = detectConflicts([obs({ id: "x", value: 0.9 }), obs({ id: "y", value: 0.1, layer: "pattern" })]);
    expect(unrelated).toEqual([]);
  });

  it("respects validity windows", () => {
    const expiring = obs({ validUntil: "2026-12-30T00:00:00.000Z" });
    expect(isValidNow(expiring, NOW)).toBe(false);
    const live = obs({ validUntil: "2027-01-30T00:00:00.000Z" });
    expect(isValidNow(live, NOW)).toBe(true);
  });
});
