import { describe, expect, it } from "vitest";

import { emptyTwin, updateTwin, MEASUREMENT_MATRIX } from "@/lib/intelligence/twin";
import {
  blindSpots,
  conflictsOf,
  coverageOf,
  decide,
  weakestBelief,
  type DecisionContext,
} from "@/lib/intelligence/decision";
import type { UnderstoodInput } from "@/lib/intelligence/signals";

const noon: DecisionContext = { gate: "midday", energy: "medium", minutes: 10 };

const signal = (
  domain: keyof typeof MEASUREMENT_MATRIX,
  value: number,
  observedAt = "2026-12-01T10:00:00Z",
): UnderstoodInput =>
  ({
    id: `inp_${domain}_${value}`,
    modality: "text",
    source: "journal",
    occurredAt: observedAt,
    ingestedAt: observedAt,
    raw: null,
    summary: "",
    entities: [],
    signals: [
      {
        id: "sig",
        domain,
        construct: "state",
        provenance: "reported",
        confidence: value,
        evidence: ["I noticed it."],
        observedAt,
      },
    ],
    relationships: [],
    informsConcepts: [domain],
    issues: [],
  }) as UnderstoodInput;

/** A Twin fed `n` sittings of one domain at one value. */
function twinOf(domain: keyof typeof MEASUREMENT_MATRIX, value: number, n = 4) {
  let twin = emptyTwin("u1");
  for (let i = 0; i < n; i += 1) {
    twin = updateTwin(twin, signal(domain, value), 0.3).twin;
  }
  return twin;
}

describe("coverage", () => {
  it("is zero for an empty Twin", () => {
    expect(coverageOf(emptyTwin("u"))).toBe(0);
  });

  it("rises with observations and stops at one", () => {
    const three = twinOf("energy", 0.5, 3);
    const ten = twinOf("energy", 0.5, 10);
    expect(coverageOf(three)).toBeGreaterThan(0);
    expect(coverageOf(ten)).toBeGreaterThan(coverageOf(three));
    expect(coverageOf(ten)).toBeLessThanOrEqual(1);
  });
});

describe("the decision", () => {
  it("asks when nothing is known, and says so", () => {
    const decision = decide(emptyTwin("u"), noon);
    expect(decision.action).toBe("ask");
    expect(decision.insufficient).toBe(true);
    expect(decision.because).toContain("Not enough");
  });

  it("rests when safety holds the sitting, before reading anything", () => {
    const informed = twinOf("energy", 0.9, 5);
    const decision = decide(informed, { ...noon, groundingOnly: true });
    expect(decision.action).toBe("rest");
    expect(decision.because).toContain("Safety");
  });

  it("names the least-tended dimension and practises it", () => {
    let twin = emptyTwin("u");
    // emotion strong, body starved.
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("emotion", 0.9), 0.3).twin;
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("body", 0.05), 0.3).twin;

    const decision = decide(twin, noon);
    expect(decision.action).toBe("practice");
    expect(weakestBelief(twin)).toBe("body_awareness");
    expect(decision.because).toContain("body_awareness");
    expect(decision.insufficient).toBe(false);
  });

  it("rests when energy is low and stress reads high", () => {
    let twin = emptyTwin("u");
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("body", 0.9), 0.3).twin;
    const decision = decide(twin, { ...noon, energy: "low" });
    expect(decision.action).toBe("rest");
    expect(decision.because).toContain("low");
  });

  it("calls for silence when the body has been unread, rather than working it", () => {
    // A body that reads 0.2 then 0.9 then 0.1 is unread; a body that reads
    // 0.2 then 0.1 then 0.15 is low. The distinction is spread, not level.
    let twin = emptyTwin("u");
    for (const value of [0.2, 0.9, 0.15, 0.8]) {
      twin = updateTwin(twin, signal("body", value), 0.3).twin;
    }
    const decision = decide(twin, noon);
    expect(decision.action).toBe("silence");
    expect(decision.because).toContain("noticing");
  });

  it("practises a body that is merely low, rather than silencing it", () => {
    // The complement: a consistently low reading is a weak dimension to work,
    // not an unread one to silence.
    let twin = emptyTwin("u");
    for (const value of [0.2, 0.15, 0.1, 0.12]) {
      twin = updateTwin(twin, signal("body", value), 0.3).twin;
    }
    const decision = decide(twin, noon);
    expect(decision.action).toBe("practice");
    expect(decision.because).toContain("body_awareness");
  });

  it("declines when the sitting is too short to touch the weakest dimension", () => {
    let twin = emptyTwin("u");
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("body", 0.1), 0.3).twin;
    const decision = decide(twin, { ...noon, minutes: 2 });
    expect(decision.action).toBe("nothing");
    expect(decision.because).toContain("too short");
  });

  it("holds a contradiction instead of averaging it away", () => {
    let twin = emptyTwin("u");
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("energy", 0.9), 0.3).twin;
    for (let i = 0; i < 4; i += 1) twin = updateTwin(twin, signal("body", 0.1), 0.3).twin;

    const conflicts = conflictsOf(twin);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].left).toBe("energy");
    expect(conflicts[0].right).toBe("body_awareness");

    const decision = decide(twin, noon);
    expect(decision.action).toBe("ask");
    expect(decision.conflicts).toHaveLength(1);
    expect(decision.because).toContain("disagree");
  });
});

describe("what the decision cites", () => {
  it("names the evidence behind every belief", () => {
    const twin = twinOf("energy", 0.8, 4);
    const decision = decide(twin, noon);
    expect(decision.evidence).toHaveLength(1);
    expect(decision.evidence[0]).toMatchObject({ concept: "energy", observations: 4 });
  });

  it("reports the beliefs it cannot act on", () => {
    const twin = twinOf("energy", 0.5, 2);
    expect(blindSpots(twin)).toContain("energy");
    expect(blindSpots(twinOf("energy", 0.5, 5))).not.toContain("energy");
  });
});