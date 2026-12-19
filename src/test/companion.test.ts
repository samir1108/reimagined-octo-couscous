import { describe, expect, it } from "vitest";

import {
  COMPANION_BOUNDARY,
  companionBoundary,
  companionMirror,
  companionOpening,
  followUpLine,
} from "@/lib/companion/companion";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";

function belief(concept: string, mean: number, observations = 4) {
  return {
    concept,
    modelVersion: "blend.v1",
    estimate: { mean, sd: 0.1, spread: 0.1, observations, lastUpdated: "2026-12-19T08:00:00Z", evidenceIds: [] },
  };
}

function twinWith(partial: Record<string, { mean: number; observations?: number }>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, spec] of Object.entries(partial)) {
    twin.beliefs[concept] = belief(concept, spec.mean, spec.observations ?? 4);
  }
  return twin;
}

describe("companion opening", () => {
  it("speaks a follow-up first when there is one", () => {
    const opening = companionOpening({ gate: "morning", twin: null, followUp: followUpLine("I will walk at 7am") });
    expect(opening.kind).toBe("follow_up");
    expect(opening.line).toContain("I will walk at 7am");
    expect(opening.action).toBe("reflect");
  });

  it("asks when the Twin is empty — no pretend knowing", () => {
    const opening = companionOpening({ gate: "evening", twin: null });
    expect(opening.action).toBe("ask");
    expect(opening.line.length).toBeGreaterThan(10);
  });

  it("opens with the gate greeting when no Twin yet", () => {
    const opening = companionOpening({ gate: "night", twin: null });
    expect(opening.line).toContain("Night");
  });

  it("uses the Twin's own reading when there is one", () => {
    const twin = twinWith({ awareness: { mean: 0.7 }, stress: { mean: 0.3 }, energy: { mean: 0.5 } });
    const opening = companionOpening({ gate: "morning", twin });
    expect(["practice", "reflect", "rest", "silence", "ask", "nothing"]).toContain(opening.action);
    expect(opening.line.length).toBeGreaterThan(5);
  });
});

describe("companion mirror — how I've changed", () => {
  it("is null when the Twin has no informed beliefs", () => {
    expect(companionMirror(null)).toBeNull();
    expect(companionMirror(emptyTwin("u1"))).toBeNull();
  });

  it("returns the strongest lens readings with their basis", () => {
    const twin = twinWith({ awareness: { mean: 0.8 }, stress: { mean: 0.2 }, thought: { mean: 0.4 } });
    const mirror = companionMirror(twin);
    expect(mirror).not.toBeNull();
    expect(mirror!.lines.length).toBeGreaterThan(0);
    expect(mirror!.lines[0].basis.length).toBeGreaterThan(0);
    expect(mirror!.lines[0].score).toBeGreaterThanOrEqual(mirror!.lines[1]?.score ?? -1);
    expect(mirror!.note).toContain("lens");
  });

  it("keeps the boundary line honest", () => {
    expect(companionBoundary()).toBe(COMPANION_BOUNDARY);
    expect(COMPANION_BOUNDARY).toContain("not a therapist");
  });
});
