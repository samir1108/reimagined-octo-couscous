import { describe, expect, it } from "vitest";

import {
  EMPTY_OBSERVATION,
  OBSERVATION_CAPABILITIES,
  carriedCapabilities,
  observeObservation,
  observationSummary,
  unstableCapabilities,
  unseenCapabilities,
  weakestCapability,
  type ObservationCapability,
  type ObservationSignal,
} from "@/lib/intelligence/observationModel";

const signal = (capability: ObservationCapability, value: number, weight = 0.5): ObservationSignal => ({
  capability,
  value,
  weight,
  observedAt: `2026-12-${String(OBSERVATION_CAPABILITIES.indexOf(capability) + 1).padStart(2, "0")}T10:00:00Z`,
  source: "session",
});

/** Feed sittings. */
function feed(signals: ObservationSignal[]) {
  let state = EMPTY_OBSERVATION;
  for (const s of signals) state = observeObservation(state, [s]);
  return state;
}

describe("ten capabilities", () => {
  it("declares all ten with distinct names", () => {
    expect(OBSERVATION_CAPABILITIES).toHaveLength(10);
    expect(new Set(OBSERVATION_CAPABILITIES).size).toBe(10);
    expect(OBSERVATION_CAPABILITIES).toContain("continuity");
  });

  it("starts entirely unknown, not at zero", () => {
    for (const capability of OBSERVATION_CAPABILITIES) {
      expect(EMPTY_OBSERVATION.capabilities[capability].level).toBeNull();
      expect(EMPTY_OBSERVATION.capabilities[capability].known).toBe(false);
    }
    expect(EMPTY_OBSERVATION.overall).toBeNull();
    expect(observationSummary(EMPTY_OBSERVATION)).toBeNull();
  });
});

describe("evidence before claims", () => {
  it("does not report a level before the evidence floor", () => {
    const state = feed([signal("thought_recognition", 0.8)]);
    expect(state.capabilities.thought_recognition.level).not.toBeNull();
    expect(state.capabilities.thought_recognition.known).toBe(false);
  });

  it("reports a level once the floor is met", () => {
    const state = feed([
      signal("thought_recognition", 0.8),
      signal("thought_recognition", 0.7),
      signal("thought_recognition", 0.75),
    ]);
    expect(state.capabilities.thought_recognition.known).toBe(true);
    expect(unseenCapabilities(state)).not.toContain("thought_recognition");
  });

  it("treats unseen as unknown, not as weak", () => {
    const state = feed([signal("thought_recognition", 0.9), signal("thought_recognition", 0.85), signal("thought_recognition", 0.9)]);
    expect(unseenCapabilities(state)).toContain("emotion_recognition");
    // A weak capability is one that was measured and read low; unseen is neither.
    expect(weakestCapability(state)).toBe("thought_recognition");
  });
});

describe("moving a reading", () => {
  it("reaches the same reading faster when signals speak strongly", () => {
    // Both start from a low sitting and climb toward 0.9: the destination is
    // the same, and the weight is how much each sitting counts toward it.
    const weak = feed([signal("attention_stability", 0.1, 0.5), signal("attention_stability", 0.9, 0.1)]);
    const strong = feed([signal("attention_stability", 0.1, 0.5), signal("attention_stability", 0.9, 0.9)]);
    expect(strong.capabilities.attention_stability.level!).toBeGreaterThan(
      weak.capabilities.attention_stability.level!,
    );
  });

  it("never leaves 0–1", () => {
    const state = feed([signal("attention_stability", 5, 1), signal("attention_stability", -5, 1)]);
    for (const capability of OBSERVATION_CAPABILITIES) {
      const level = state.capabilities[capability].level;
      if (level !== null) {
        expect(level).toBeGreaterThanOrEqual(0);
        expect(level).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("consistency", () => {
  it("rises when sittings agree", () => {
    const agree = feed([signal("decentering", 0.6), signal("decentering", 0.62), signal("decentering", 0.58)]);
    expect(agree.capabilities.decentering.consistency).toBeGreaterThan(0.5);
  });

  it("falls when they swing", () => {
    const swing = feed([signal("decentering", 0.1), signal("decentering", 0.9), signal("decentering", 0.2)]);
    expect(swing.capabilities.decentering.consistency).toBeLessThan(0.5);
    expect(unstableCapabilities(swing)).toContain("decentering");
  });

  it("flags an unstable reading rather than trusting it", () => {
    const swing = feed([signal("meta_awareness", 0.1), signal("meta_awareness", 0.95), signal("meta_awareness", 0.15)]);
    const stable = feed([signal("meta_awareness", 0.7), signal("meta_awareness", 0.72), signal("meta_awareness", 0.68)]);
    expect(unstableCapabilities(swing)).toContain("meta_awareness");
    expect(unstableCapabilities(stable)).not.toContain("meta_awareness");
  });
});

describe("carrying practice off the cushion", () => {
  it("reports nothing until those capabilities have evidence", () => {
    const state = feed([signal("thought_recognition", 0.9), signal("thought_recognition", 0.9), signal("thought_recognition", 0.9)]);
    expect(carriedCapabilities(state).mean).toBeNull();
    expect(carriedCapabilities(state).known).toEqual([]);
  });

  it("reports a mean once they do", () => {
    const state = feed([
      signal("integration", 0.4), signal("integration", 0.45), signal("integration", 0.5),
      signal("self_inquiry", 0.3), signal("self_inquiry", 0.35), signal("self_inquiry", 0.32),
    ]);
    const carried = carriedCapabilities(state);
    expect(carried.known).toHaveLength(2);
    expect(carried.mean).toBeGreaterThan(0.3);
    expect(carried.mean).toBeLessThan(0.5);
  });

  it("names a practice that is present on the cushion and thin off it", () => {
    const state = feed([
      signal("thought_recognition", 0.9), signal("thought_recognition", 0.9), signal("thought_recognition", 0.9),
      signal("integration", 0.1), signal("integration", 0.12), signal("integration", 0.1),
    ]);
    expect(observationSummary(state)).toContain("thinner off it");
  });
});

describe("the summary", () => {
  it("says when there is not enough to describe", () => {
    expect(observationSummary(EMPTY_OBSERVATION)).toBeNull();
  });

  it("names what is least developed once there is something to say", () => {
    const state = feed([
      signal("thought_recognition", 0.9), signal("thought_recognition", 0.9), signal("thought_recognition", 0.9),
      signal("emotion_recognition", 0.4), signal("emotion_recognition", 0.4), signal("emotion_recognition", 0.4),
    ]);
    expect(observationSummary(state)).toContain("emotion");
  });
});