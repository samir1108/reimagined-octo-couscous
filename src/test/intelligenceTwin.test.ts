import { describe, expect, it } from "vitest";

import { emptyTwin, updateTwin, replayTwin, underInformed, contradictions, informedConcepts, MEASUREMENT_MATRIX } from "@/lib/intelligence/twin";
import { ingestInput } from "@/lib/intelligence/ingest";
import type { RawInput } from "@/lib/intelligence/ingest";
import { MIN_EVIDENCE } from "@/lib/intelligence/signals";

const envelope = (overrides: Partial<RawInput> = {}) =>
  ingestInput({
    modality: "text",
    source: "journal",
    occurredAt: "2026-12-06T09:00:00Z",
    content: "I feel exhausted.",
    summary: "fatigue",
    signals: [{ domain: "energy", construct: "exhausted", provenance: "reported", confidence: 0.8, evidence: ["I feel exhausted."] }],
    ...overrides,
  }).understood!;

describe("the measurement matrix", () => {
  it("lets energy inform energy, and nothing else", () => {
    // Energy does not inform stress: if it did, every high-energy report would
    // raise stress in the same direction, and the "high energy, high fatigue"
    // contradiction the user cares about could never be detected.
    expect(informedConcepts("energy")).toEqual(["energy"]);
    expect(MEASUREMENT_MATRIX.energy).not.toContain("stress");
    // Stress is informed by what the body and emotion report.
    expect(informedConcepts("body")).toEqual(["body_awareness", "stress"]);
  });

  it("does not let a domain touch an unrelated concept", () => {
    for (const [domain, concepts] of Object.entries(MEASUREMENT_MATRIX)) {
      expect(concepts, domain).not.toContain("band");
      expect(concepts.length, domain).toBeGreaterThan(0);
    }
  });
});

describe("the Twin update", () => {
  it("moves only the concepts the input is evidence for", () => {
    const twin = emptyTwin("u1");
    const result = updateTwin(twin, envelope());
    expect(result.moved.map((m) => m.concept)).toEqual(["energy"]);
    // A fatigue report must not touch V-Level, karma or the witness score.
    expect(Object.keys(result.twin.beliefs).sort()).toEqual(["energy"]);
  });

  it("stores one evidence record per signal, and cites it from every belief it moved", () => {
    const twin = emptyTwin("u1");
    const { twin: updated } = updateTwin(twin, envelope());
    // One signal, one evidence record — even though it informs two concepts.
    expect(updated.evidence).toHaveLength(1);
    expect(updated.evidence[0].detail).toEqual(["I feel exhausted."]);
    for (const belief of Object.values(updated.beliefs)) {
      expect(belief.estimate.evidenceIds, belief.concept).toContain(updated.evidence[0].id);
    }
  });

  it("weights reported language above an unsupported inference", () => {
    const reported = updateTwin(emptyTwin("u"), envelope({
      signals: [{ domain: "energy", construct: "exhausted", provenance: "reported", confidence: 0.8, evidence: ["a", "b", "c"] }],
    }));
    const inferred = updateTwin(emptyTwin("u"), envelope({
      signals: [{ domain: "energy", construct: "tired", provenance: "inferred", confidence: 0.8, evidence: [] }],
    }));
    expect(reported.moved[0].weight).toBeGreaterThan(inferred.moved[0].weight);
  });

  it("moves a belief by a weighted average, never by the evidence in full", () => {
    let twin = emptyTwin("u");
    twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "high", provenance: "reported", confidence: 0.9, evidence: ["a"] }] })).twin;
    twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "low", provenance: "reported", confidence: 0.1, evidence: ["a"] }] })).twin;
    const { mean } = twin.beliefs.energy.estimate;
    expect(mean).toBeGreaterThan(0.1);
    expect(mean).toBeLessThan(0.9);
  });

  it("never reaches zero uncertainty", () => {
    let twin = emptyTwin("u");
    for (let i = 0; i < 20; i += 1) {
      twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "same", provenance: "reported", confidence: 0.7, evidence: ["a", "b", "c"] }] })).twin;
    }
    expect(twin.beliefs.energy.estimate.sd).toBeGreaterThan(0);
  });

  it("measures spread, which uncertainty alone cannot", () => {
    // `sd` shrinks on its own schedule, so a steady reader and an inconsistent
    // one once converged to the same value. `spread` only falls when readings
    // actually agree, which is what separates "low" from "unread".
    const feed = (values: number[]) => {
      let twin = emptyTwin("u");
      values.forEach((value, i) => {
        twin = updateTwin(
          twin,
          envelope({ signals: [{ domain: "body", construct: "state", provenance: "reported", confidence: value, evidence: ["a"] }] }),
          0.3,
        ).twin;
      });
      return twin.beliefs.body_awareness.estimate;
    };
    const stable = feed([0.05, 0.05, 0.05, 0.05, 0.05, 0.05]);
    const swinging = feed([0.1, 0.9, 0.1, 0.9, 0.1, 0.9]);

    expect(stable.spread).toBe(0);
    expect(swinging.spread).toBeGreaterThan(1);
    // The uncertainty term cannot tell them apart.
    expect(stable.sd).toBeCloseTo(swinging.sd, 2);
  });

  it("shrinks uncertainty as evidence accumulates", () => {
    let twin = emptyTwin("u");
    const before = updateTwin(twin, envelope()).twin.beliefs.energy.estimate.sd;
    for (let i = 0; i < 8; i += 1) {
      twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "f", provenance: "reported", confidence: 0.5, evidence: ["a"] }] })).twin;
    }
    expect(twin.beliefs.energy.estimate.sd).toBeLessThan(before);
  });

  it("skips a signal whose domain the matrix does not cover", () => {
    const result = updateTwin(emptyTwin("u"), envelope({ signals: [{ domain: "mood", construct: "x", provenance: "reported", confidence: 0.5 } as never] }));
    expect(result.skipped.length).toBeGreaterThan(0);
  });

  it("holds a relationship back until it clears the evidence floor", () => {
    const twin = emptyTwin("u");
    const result = updateTwin(twin, envelope({ relationships: [{ from: "a", to: "b", kind: "precedes", support: 4 }] }));
    expect(result.twin.pending).toHaveLength(0);
    const weak = updateTwin(twin, envelope({ relationships: [{ from: "a", to: "b", kind: "precedes", support: 1 }] }));
    expect(weak.twin.pending).toHaveLength(1);
  });

  it("reports a concept that has too little evidence to show", () => {
    const { twin } = updateTwin(emptyTwin("u"), envelope());
    expect(underInformed(twin, MIN_EVIDENCE)).toContain("energy");
  });

  it("reports a contradiction rather than resolving it", () => {
    let twin = emptyTwin("u");
    // "High energy, high fatigue" — the exact pair the user described, where
    // the honest answer is to hold both, not to average them.
    for (let i = 0; i < MIN_EVIDENCE + 1; i += 1) {
      twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "high", provenance: "reported", confidence: 0.9, evidence: ["a"] }] })).twin;
      twin = updateTwin(twin, envelope({ signals: [{ domain: "body", construct: "high_fatigue", provenance: "reported", confidence: 0.1, evidence: ["a"] }] })).twin;
    }
    const found = contradictions(twin);
    expect(found).toHaveLength(1);
    expect(found[0].a).toBe("energy");
    expect(found[0].b).toBe("body_awareness");
    expect(found[0].gap).toBeGreaterThan(0.25);
    // Meta-intelligence must not pick a winner: the record keeps both.
    expect(twin.beliefs.energy.estimate.mean).toBeGreaterThan(0.7);
    expect(twin.beliefs.body_awareness.estimate.mean).toBeLessThan(0.4);
  });

  it("can be replayed from its evidence", () => {
    let twin = emptyTwin("u");
    for (let i = 0; i < 4; i += 1) {
      twin = updateTwin(twin, envelope({ signals: [{ domain: "energy", construct: "steady", provenance: "reported", confidence: 0.6, evidence: ["a"] }] })).twin;
    }
    const rebuilt = replayTwin(twin.evidence);
    expect(Object.keys(rebuilt)).toContain("energy");
    expect(rebuilt.energy.observations).toBeGreaterThan(0);
  });

  it("is pure: the same input folded twice gives the same result", () => {
    const input = envelope();
    // The clock is injected, so two folds of the same truth are the same Twin.
    const a = updateTwin(emptyTwin("u"), input, 0.2, "2026-12-06T09:00:00Z");
    const b = updateTwin(emptyTwin("u"), input, 0.2, "2026-12-06T09:00:00Z");
    expect(a.twin).toEqual(b.twin);
  });
});

describe("evidence ageing", () => {
  const high = (occurredAt: string) =>
    envelope({
      occurredAt,
      signals: [{ domain: "energy", construct: "high", provenance: "reported", confidence: 0.9, evidence: ["a"], observedAt: occurredAt }],
    });
  const low = (occurredAt: string) =>
    envelope({
      occurredAt,
      signals: [{ domain: "energy", construct: "low", provenance: "reported", confidence: 0.1, evidence: ["a"], observedAt: occurredAt }],
    });

  it("fresh evidence outweighs evidence from ten weeks ago", () => {
    const t0 = "2026-12-06T09:00:00Z";
    const fresh = updateTwin(updateTwin(emptyTwin("u"), high(t0), 0.2, t0).twin, low(t0), 0.2, t0).twin;
    const agedTwin = updateTwin(emptyTwin("u"), high(t0), 0.2, t0).twin;
    const aged = updateTwin(agedTwin, low("2027-02-14T09:00:00Z"), 0.2, "2027-02-14T09:00:00Z").twin;

    // Same two readings; only the gap differs. Aged evidence counts less, so
    // the new reading moves the mean further.
    expect(aged.beliefs.energy.estimate.mean).toBeLessThan(fresh.beliefs.energy.estimate.mean);
    expect(aged.beliefs.energy.estimate.sd).toBeGreaterThan(fresh.beliefs.energy.estimate.sd);
    expect(aged.beliefs.energy.estimate.observations).toBeLessThan(
      fresh.beliefs.energy.estimate.observations,
    );
  });

  it("a zero gap is exactly the old blend (no ageing)", () => {
    const t0 = "2026-12-06T09:00:00Z";
    let twin = emptyTwin("u");
    twin = updateTwin(twin, high(t0), 0.2, t0).twin;
    twin = updateTwin(twin, high(t0), 0.2, t0).twin;
    expect(twin.beliefs.energy.estimate.observations).toBe(2);
    expect(twin.beliefs.energy.estimate.mean).toBeCloseTo(0.9, 10);
  });
});

describe("the evidence record is replayable", () => {
  it("keeps the observed value and every moved concept", () => {
    // A body signal moves TWO concepts (body_awareness + stress). The record
    // used to credit only the first and drop the value, so replay was wrong.
    const body = envelope({
      signals: [{ domain: "body", construct: "tension", provenance: "reported", confidence: 0.7, evidence: ["tense"], observedAt: "2026-12-06T09:00:00Z" }],
    });
    const twin = updateTwin(emptyTwin("u"), body, 0.3, "2026-12-06T09:00:00Z").twin;
    expect(twin.evidence).toHaveLength(1);
    expect(twin.evidence[0].concepts).toEqual(informedConcepts("body"));
    expect(twin.evidence[0].observedValue).toBeCloseTo(0.7, 10);
  });

  it("rebuilds the exact beliefs — mean, spread, sd and observation count", () => {
    let twin = emptyTwin("u");
    const at = ["2026-12-06T09:00:00Z", "2026-12-06T10:00:00Z", "2026-12-07T09:00:00Z"];
    twin = updateTwin(twin, envelope({
      signals: [{ domain: "body", construct: "tension", provenance: "reported", confidence: 0.7, evidence: ["tense"], observedAt: at[0] }],
    }), 0.3, at[0]).twin;
    twin = updateTwin(twin, envelope({
      signals: [{ domain: "energy", construct: "steady", provenance: "reported", confidence: 0.55, evidence: ["ok"], observedAt: at[1] }],
    }), 0.25, at[1]).twin;
    twin = updateTwin(twin, envelope({
      signals: [{ domain: "body", construct: "calm", provenance: "estimated", confidence: 0.4, evidence: [], observedAt: at[2] }],
    }), 0.2, at[2]).twin;

    const replayed = replayTwin(twin.evidence);
    for (const [concept, belief] of Object.entries(twin.beliefs)) {
      expect(replayed[concept], concept).toBeDefined();
      expect(replayed[concept].mean, `${concept}.mean`).toBeCloseTo(belief.estimate.mean, 10);
      expect(replayed[concept].sd, `${concept}.sd`).toBeCloseTo(belief.estimate.sd, 10);
      expect(replayed[concept].spread, `${concept}.spread`).toBeCloseTo(belief.estimate.spread, 10);
      expect(replayed[concept].observations, `${concept}.observations`).toBeCloseTo(belief.estimate.observations, 10);
    }
  });

  it("still replays legacy records that predate observedValue", () => {
    const legacy = [{ id: "ev1", inputId: "i1", concept: "energy", observedAt: "2026-12-06T09:00:00Z", provenance: "reported" as const, detail: [], weight: 0.5 }];
    const replayed = replayTwin(legacy);
    expect(replayed.energy.mean).toBeCloseTo(0.5, 10);
  });
});