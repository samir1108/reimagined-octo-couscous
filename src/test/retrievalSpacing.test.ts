import { describe, expect, it } from "vitest";
import {
  EMPTY_PRACTICE,
  duePracticeReviews,
  observePractice,
  retrievabilityOf,
} from "@/lib/intelligence/practice";
import { decideSession } from "@/lib/session-shell/sessionEngine";
import type { BrainHint } from "@/lib/intelligence/brainHint";

const DEC_1 = Date.parse("2026-12-01T10:00:00.000Z");
const DEC_31 = Date.parse("2026-12-31T10:00:00.000Z");

describe("FSRS-lite spacing wired into practice (F15)", () => {
  it("a sitting records a review state and retrievability decays over time", () => {
    const state = observePractice(EMPTY_PRACTICE, {
      practiceId: "body_scan",
      quality: 0.9,
      at: "2026-12-01T10:00:00.000Z",
    });
    expect(state.practices.body_scan.retrieval).toBeDefined();
    const soon = retrievabilityOf(state, "body_scan", DEC_1)!;
    const later = retrievabilityOf(state, "body_scan", DEC_31)!;
    expect(soon).toBeCloseTo(1, 2);
    expect(later).toBeLessThan(soon);
    expect(later).toBeLessThan(0.9);
  });

  it("a forgotten practice becomes due; an unknown one has no retrievability", () => {
    const state = observePractice(EMPTY_PRACTICE, {
      practiceId: "body_scan",
      quality: 0.9,
      at: "2026-12-01T10:00:00.000Z",
    });
    expect(duePracticeReviews(state, DEC_31)).toContain("body_scan");
    expect(duePracticeReviews(state, DEC_1)).not.toContain("body_scan");
    expect(retrievabilityOf(state, "unknown", DEC_31)).toBeNull();
  });

  it("the decider surfaces a due review from the brain hint", () => {
    const brain: BrainHint = {
      action: "practice",
      weakest: null,
      weakestDomain: null,
      coverage: 0.5,
      contradictions: 0,
      reason: "test",
      duePractice: { practiceId: "body_scan", retrievability: 0.42 },
    };
    const decision = decideSession({
      minutes: 10,
      gate: "morning",
      energy: "medium",
      mode: "sequence",
      safety: "clear",
      brain,
    });
    expect(decision.reasons.some((r) => r.includes("review due → body_scan"))).toBe(true);
  });
});
