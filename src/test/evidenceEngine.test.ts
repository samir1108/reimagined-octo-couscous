import { describe, expect, it } from "vitest";
import {
  loadEvidence,
  rowToObservation,
  sourceContradictions,
  strongestObservation,
  summarizeEvidence,
  type StoredEvidenceRow,
} from "@/lib/intelligence/evidenceEngine";
import { normaliseObservation, type Observation } from "@/lib/intelligence/observation";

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
      confidence: 0.7,
      observedAt: "2026-12-31T10:00:00.000Z",
      ...overrides,
    },
    "2026-12-31T10:00:00.000Z",
  );
}

describe("evidence engine (F6)", () => {
  it("summarises volume, validity, confidence and per-source stats", () => {
    const list = [
      obs({ id: "a", source: "journal", confidence: 0.5 }),
      obs({ id: "b", source: "wearable", confidence: 0.9, observedAt: "2026-12-30T10:00:00.000Z" }),
      obs({ id: "c", validUntil: "2026-01-01T00:00:00.000Z", observedAt: "2026-01-01T00:00:00.000Z" }),
    ];
    const s = summarizeEvidence(list, { now: NOW });
    expect(s.total).toBe(3);
    expect(s.valid).toBe(2);
    expect(s.expired).toBe(1);
    expect(s.bySource.journal.count).toBe(2);
    expect(s.bySource.wearable.count).toBe(1);
    expect(s.averageConfidence).toBeGreaterThan(0.5);
    expect(s.byDimension.attention.count).toBe(3);
  });

  it("surfaces same-target conflicts and cross-source contradictions", () => {
    const list = [
      obs({ id: "a1", source: "journal", value: 0.9, observedAt: "2026-12-30T10:00:00.000Z" }),
      obs({ id: "a2", source: "journal", value: 0.85, observedAt: "2026-12-31T10:00:00.000Z" }),
      obs({ id: "b1", source: "wearable", value: 0.3, observedAt: "2026-12-30T10:00:00.000Z" }),
      obs({ id: "b2", source: "wearable", value: 0.25, observedAt: "2026-12-31T10:00:00.000Z" }),
    ];
    const s = summarizeEvidence(list, { now: NOW });
    expect(s.conflicts.length).toBeGreaterThan(0);
    expect(s.sourceContradictions.length).toBeGreaterThan(0);
    expect(s.sourceContradictions[0].concept).toBe("mind.attention");
    expect(sourceContradictions(list, NOW).length).toBeGreaterThan(0);
  });

  it("picks the strongest valid reading by recency-weighted confidence", () => {
    const fresh = obs({ id: "fresh", source: "wearable", confidence: 0.9, value: 0.4, observedAt: "2026-12-31T10:00:00.000Z" });
    const old = obs({ id: "old", source: "journal", confidence: 0.9, value: 0.8, observedAt: "2026-11-01T10:00:00.000Z" });
    const strongest = strongestObservation([fresh, old], "attention", NOW);
    expect(strongest?.id).toBe("fresh");
    expect(strongestObservation([], "attention", NOW)).toBeNull();
  });

  it("maps stored rows back into Observations and loads them best-effort", async () => {
    const row: StoredEvidenceRow = {
      id: "r1",
      user_id: "u1",
      mirror_id: "mind.attention",
      dimension_key: "attention",
      layer: "state",
      kind: "reported",
      value: 0.55,
      source: "journal",
      confidence: 0.6,
      observed_at: "2026-12-31T10:00:00.000Z",
      consent_scope: "journal",
      ontology_version: "co.v1.0",
    };
    const o = rowToObservation(row);
    expect(o.userId).toBe("u1");
    expect(o.source).toBe("journal");
    expect(o.dimensionKey).toBe("attention");

    const client = {
      from() {
        return {
          select() {
            return {
              eq() {
                return {
                  order: () => ({ limit: async () => ({ data: [row], error: null }) }),
                };
              },
            };
          },
        };
      },
    };
    const loaded = await loadEvidence(client, "u1", { limit: 10 });
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe("r1");

    const broken = {
      from() {
        return {
          select() {
            return {
              eq() {
                return {
                  order: () => ({ limit: async () => ({ data: null, error: { message: "boom" } }) }),
                };
              },
            };
          },
        };
      },
    };
    expect(await loadEvidence(broken, "u1")).toEqual([]);
    expect(await loadEvidence({}, "u1")).toEqual([]);
  });
});
