import { describe, expect, it } from "vitest";

import { emptyTwin, type Twin } from "@/lib/intelligence/twin";
import {
  chakraView,
  frameworkView,
  gunaView,
  koshaView,
} from "@/lib/intelligence/frameworkMap";

/**
 * The framework map is a lens, not a measurement. These tests pin the two
 * promises that keep it honest: it says nothing (null) until the underlying
 * beliefs have evidence, and what it does say is exactly the average of the
 * named concepts — no hidden ingredients.
 */

const at = "2026-12-13T08:00:00.000Z";

function belief(concept: string, mean: number, observations = 4) {
  return {
    concept,
    modelVersion: "blend.v1",
    estimate: { mean, sd: 0.1, spread: 0.1, observations, lastUpdated: at, evidenceIds: [] },
  };
}

function twinWith(partial: Record<string, { mean: number; observations?: number }>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, spec] of Object.entries(partial)) {
    twin.beliefs[concept] = belief(concept, spec.mean, spec.observations ?? 4);
  }
  return twin;
}

describe("nothing is claimed without evidence", () => {
  it("an empty Twin reads null everywhere", () => {
    const view = frameworkView(emptyTwin("u1"));
    expect(view.chakras.every((c) => c.score === null)).toBe(true);
    expect(view.koshas.every((k) => k.score === null)).toBe(true);
    expect(view.gunas.every((g) => g.score === null)).toBe(true);
  });

  it("a belief under the evidence floor stays silent", () => {
    const twin = twinWith({ energy: { mean: 0.9, observations: 1 } });
    const prana = koshaView(twin).find((k) => k.id === "pranamaya")!;
    expect(prana.score).toBeNull();
  });

  it("one missing ingredient nulls the whole reading", () => {
    const twin = twinWith({ body_awareness: { mean: 0.8 } }); // energy absent
    const root = chakraView(twin).find((c) => c.id === "root")!;
    expect(root.score).toBeNull();
    expect(root.basis).toEqual(["body_awareness", "energy"]);
  });
});

describe("the projection is the average it claims to be", () => {
  it("chakra root is body-awareness and energy, nothing else", () => {
    const twin = twinWith({ body_awareness: { mean: 0.8 }, energy: { mean: 0.4 } });
    const root = chakraView(twin).find((c) => c.id === "root")!;
    expect(root.score).toBeCloseTo(0.6, 10);
  });

  it("kosha pranamaya is the energy belief read directly", () => {
    const twin = twinWith({ energy: { mean: 0.7 } });
    const prana = koshaView(twin).find((k) => k.id === "pranamaya")!;
    expect(prana.score).toBeCloseTo(0.7, 10);
    expect(prana.basis).toEqual(["energy"]);
  });

  it("chakra keys match the existing ChakrasLayer UI", () => {
    const ids = chakraView(emptyTwin("u")).map((c) => c.id);
    expect(ids).toEqual(["root", "sacral", "solar", "heart", "throat", "third_eye", "crown"]);
  });

  it("kosha ids match the KoshaScanner page", () => {
    const ids = koshaView(emptyTwin("u")).map((k) => k.id);
    expect(ids).toEqual(["annamaya", "pranamaya", "manomaya", "vijnanamaya", "anandamaya"]);
  });
});

describe("gunas are relative tendencies", () => {
  it("non-null shares sum to one", () => {
    const twin = twinWith({
      awareness: { mean: 0.8 },
      stress: { mean: 0.2 },
      energy: { mean: 0.6 },
      thought: { mean: 0.5 },
      attention: { mean: 0.7 },
    });
    const gunas = gunaView(twin);
    const sum = gunas.reduce((acc, g) => acc + (g.score ?? 0), 0);
    expect(sum).toBeCloseTo(1, 10);
  });

  it("high awareness with low stress leans sattva", () => {
    const twin = twinWith({
      awareness: { mean: 0.9 },
      stress: { mean: 0.1 },
      energy: { mean: 0.2 },
      thought: { mean: 0.2 },
      attention: { mean: 0.9 },
    });
    const gunas = gunaView(twin);
    const sattva = gunas.find((g) => g.id === "sattva")!;
    const rajas = gunas.find((g) => g.id === "rajas")!;
    expect(sattva.score!).toBeGreaterThan(rajas.score!);
  });

  it("any missing ingredient nulls all three", () => {
    const twin = twinWith({
      awareness: { mean: 0.8 },
      energy: { mean: 0.6 },
      thought: { mean: 0.5 },
      attention: { mean: 0.7 },
      // stress absent
    });
    expect(gunaView(twin).every((g) => g.score === null)).toBe(true);
  });
});
