import { describe, expect, it } from "vitest";

import { emptyTwin, type Twin } from "@/lib/intelligence/twin";
import { latentView } from "@/lib/intelligence/latentVars";

/**
 * Latent variables are derived, never measured. These tests pin the two
 * disciplines: silence below the evidence floor, and arithmetic that matches
 * what the `basis` claims — especially alignment, which is a gap and not an
 * average (both-low must not read as aligned-and-thriving).
 */

const at = "2026-12-13T08:00:00.000Z";

function twinWith(partial: Record<string, { mean: number; observations?: number; spread?: number }>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, spec] of Object.entries(partial)) {
    twin.beliefs[concept] = {
      concept,
      modelVersion: "blend.v1",
      estimate: {
        mean: spec.mean,
        sd: 0.1,
        spread: spec.spread ?? 0.1,
        observations: spec.observations ?? 4,
        lastUpdated: at,
        evidenceIds: [],
      },
    };
  }
  return twin;
}

const byId = (twin: Twin, id: string) => latentView(twin).find((r) => r.id === id)!;

describe("silence below the evidence floor", () => {
  it("an empty Twin reads null everywhere", () => {
    expect(latentView(emptyTwin("u1")).every((r) => r.score === null)).toBe(true);
  });

  it("an under-informed belief nulls its direct read", () => {
    const twin = twinWith({ awareness: { mean: 0.9, observations: 2 } });
    expect(byId(twin, "self_awareness").score).toBeNull();
  });

  it("a missing ingredient nulls the composite", () => {
    const twin = twinWith({ thought: { mean: 0.8 } }); // stress absent
    expect(byId(twin, "rumination").score).toBeNull();
  });
});

describe("direct reads are the belief itself", () => {
  it("self-awareness is the awareness belief", () => {
    const twin = twinWith({ awareness: { mean: 0.63 } });
    expect(byId(twin, "self_awareness").score).toBeCloseTo(0.63, 10);
    expect(byId(twin, "self_awareness").basis).toEqual(["awareness"]);
  });

  it("subjective energy is the energy belief, labelled as felt energy", () => {
    const twin = twinWith({ energy: { mean: 0.3 } });
    expect(byId(twin, "subjective_energy").score).toBeCloseTo(0.3, 10);
  });
});

describe("composites are the averages they claim", () => {
  it("rumination is thought and stress averaged", () => {
    const twin = twinWith({ thought: { mean: 0.9 }, stress: { mean: 0.5 } });
    expect(byId(twin, "rumination").score).toBeCloseTo(0.7, 10);
  });

  it("psychological flexibility inverts stress", () => {
    const twin = twinWith({ awareness: { mean: 0.8 }, stress: { mean: 0.2 } });
    // (0.8 + (1 - 0.2)) / 2 = 0.8
    expect(byId(twin, "psychological_flexibility").score).toBeCloseTo(0.8, 10);
  });

  it("recovery joins low strain with steadiness", () => {
    const steady = twinWith({ stress: { mean: 0.2 }, energy: { mean: 0.9, spread: 0.1 } });
    const swinging = twinWith({ stress: { mean: 0.2 }, energy: { mean: 0.9, spread: 0.9 } });
    expect(byId(steady, "recovery").score!).toBeGreaterThan(byId(swinging, "recovery").score!);
  });
});

describe("alignment is a gap, not a level", () => {
  it("purpose and behaviour far apart read as misaligned", () => {
    const twin = twinWith({ purpose: { mean: 0.9 }, behaviour: { mean: 0.2 } });
    expect(byId(twin, "value_behaviour_alignment").score).toBeCloseTo(0.3, 10);
  });

  it("purpose and behaviour together read as aligned, at any height", () => {
    const high = twinWith({ purpose: { mean: 0.9 }, behaviour: { mean: 0.85 } });
    const low = twinWith({ purpose: { mean: 0.2 }, behaviour: { mean: 0.25 } });
    expect(byId(high, "value_behaviour_alignment").score!).toBeGreaterThan(0.9);
    expect(byId(low, "value_behaviour_alignment").score!).toBeGreaterThan(0.9);
  });
});
