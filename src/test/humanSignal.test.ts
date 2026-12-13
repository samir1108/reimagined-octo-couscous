import { describe, expect, it } from "vitest";

import {
  toIntelligenceSignal,
  toIntelligenceSignals,
  type HumanSignal,
} from "@/lib/intelligence/humanSignal";

/**
 * The universal envelope is only worth having if the mapping into the
 * pipeline is exact and reviewable: evidence type decides provenance, and
 * effective confidence is claim strength discounted by source trust. These
 * tests pin that mapping so a future source cannot silently re-read as
 * "the reader said so".
 */

const base: HumanSignal = {
  userId: "u1",
  source: "journal",
  timestamp: "2026-12-13T08:00:00.000Z",
  signalType: "Anxiety",
  dimension: "emotion",
  confidence: 0.8,
  evidenceType: "self_report",
  validity: 1,
  evidence: ["I have been so anxious"],
};

describe("evidence type drives provenance", () => {
  it("maps self-report and assessment to reported", () => {
    expect(toIntelligenceSignal(base)?.provenance).toBe("reported");
    expect(toIntelligenceSignal({ ...base, evidenceType: "assessment" })?.provenance).toBe("reported");
  });

  it("maps behaviour and sensor to estimated", () => {
    expect(toIntelligenceSignal({ ...base, evidenceType: "behaviour" })?.provenance).toBe("estimated");
    expect(toIntelligenceSignal({ ...base, evidenceType: "sensor" })?.provenance).toBe("estimated");
  });

  it("maps model inference to inferred, never reported", () => {
    expect(toIntelligenceSignal({ ...base, evidenceType: "ai_inference" })?.provenance).toBe("inferred");
  });
});

describe("effective confidence discounts by source trust", () => {
  it("is the product of confidence and validity", () => {
    const adapted = toIntelligenceSignal({ ...base, confidence: 0.8, validity: 0.5 });
    expect(adapted?.confidence).toBeCloseTo(0.4, 10);
  });

  it("clamps both factors into 0..1", () => {
    expect(toIntelligenceSignal({ ...base, confidence: 2, validity: 3 })?.confidence).toBe(1);
    expect(toIntelligenceSignal({ ...base, confidence: -1 })?.confidence).toBe(0);
  });
});

describe("domain discipline", () => {
  it("keeps a valid signal domain and the construct", () => {
    const adapted = toIntelligenceSignal(base);
    expect(adapted?.domain).toBe("emotion");
    expect(adapted?.construct).toBe("Anxiety");
    expect(adapted?.observedAt).toBe(base.timestamp);
    expect(adapted?.evidence).toEqual(base.evidence);
  });

  it("drops a signal with no usable domain instead of guessing one", () => {
    expect(toIntelligenceSignal({ ...base, dimension: "stress" })).toBeNull();
    expect(toIntelligenceSignal({ ...base, dimension: undefined })).toBeNull();
  });

  it("drops a signal with no type", () => {
    expect(toIntelligenceSignal({ ...base, signalType: "" })).toBeNull();
  });

  it("batch adaptation drops only the unusable ones", () => {
    const out = toIntelligenceSignals([
      base,
      { ...base, signalType: "Tension", dimension: "body" },
      { ...base, signalType: "???", dimension: "nonsense" },
    ]);
    expect(out).toHaveLength(2);
    expect(out.map((s) => s.domain)).toEqual(["emotion", "body"]);
  });
});
