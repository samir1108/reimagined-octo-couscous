import { describe, expect, it } from "vitest";

import { ingestInput, isActionable, expectedUpdate } from "@/lib/intelligence/ingest";
import type { RawInput } from "@/lib/intelligence/ingest";

const goodJournal: RawInput = {
  modality: "text",
  source: "journal",
  occurredAt: "2026-12-06T09:00:00Z",
  content: "My shoulders feel heavy whenever I think about work.",
  summary: "Shoulder heaviness with work-related thoughts",
  signals: [
    {
      domain: "body",
      construct: "reported_shoulder_heaviness",
      provenance: "reported",
      confidence: 0.97,
      evidence: ["My shoulders feel heavy whenever I think about work."],
      observedAt: "2026-12-06T09:00:00Z",
    },
    {
      domain: "emotion",
      construct: "possible_anticipatory_stress",
      provenance: "inferred",
      confidence: 0.68,
      evidence: ["whenever I think about work"],
      observedAt: "2026-12-06T09:00:00Z",
    },
  ],
  entities: [
    { type: "body_region", label: "shoulders", confidence: 0.98 },
    { type: "event", label: "work", confidence: 0.8 },
  ],
};

describe("Universal Ingestion", () => {
  it("accepts a well-formed input and preserves its provenance", () => {
    const result = ingestInput(goodJournal);
    expect(result.issues).toEqual([]);
    expect(result.understood).not.toBeNull();
    expect(result.understood!.modality).toBe("text");
    expect(result.understood!.source).toBe("journal");
    expect(result.understood!.occurredAt).toBe("2026-12-06T09:00:00.000Z");
    expect(result.understood!.signals).toHaveLength(2);
    expect(result.understood!.signals.map((s) => s.provenance).sort()).toEqual(["inferred", "reported"]);
    // What it can move, and nothing else.
    expect(expectedUpdate(result.understood!)).toEqual(["body", "emotion"]);
  });

  it("refuses an input with no time rather than inventing one", () => {
    const result = ingestInput({ ...goodJournal, occurredAt: undefined });
    expect(result.understood).toBeNull();
    expect(result.issues.map((i) => i.code)).toContain("missing_timestamp");
  });

  it("refuses an unknown modality", () => {
    const result = ingestInput({ ...goodJournal, modality: "smell" });
    expect(result.understood).toBeNull();
    expect(result.issues.map((i) => i.code)).toContain("unknown_modality");
  });

  it("refuses an unknown source", () => {
    const result = ingestInput({ ...goodJournal, source: "telekinesis" });
    expect(result.understood).toBeNull();
    expect(result.issues.map((i) => i.code)).toContain("unknown_source");
  });

  it("warns when a high-confidence signal carries no evidence", () => {
    const result = ingestInput({
      ...goodJournal,
      signals: [{ domain: "emotion", construct: "calm", confidence: 0.95, provenance: "reported" }],
    });
    expect(result.issues.map((i) => i.code)).toContain("confidence_without_evidence");
    expect(result.issues[0].severity).toBe("warn");
    // A warning is not a rejection — a low-evidence input is still ingestible.
    expect(result.understood).not.toBeNull();
  });

  it("marks an unsupported relationship as unsupported", () => {
    const result = ingestInput({
      ...goodJournal,
      relationships: [{ from: "work_thought", to: "shoulder_heaviness", kind: "precedes", support: 4 }],
    });
    expect(result.understood!.relationships[0].note).toBe("");
    expect(result.understood!.relationships[0].confidence).toBeGreaterThan(0.5);
  });

  it("clamps confidence and rejects NaN", () => {
    const result = ingestInput({
      ...goodJournal,
      signals: [
        { domain: "energy", construct: "tired", confidence: 9, provenance: "reported" },
        { domain: "energy", construct: "unknown", confidence: Number.NaN, provenance: "reported" },
      ],
    });
    const [high, nan] = result.understood!.signals;
    expect(high.confidence).toBe(1);
    expect(nan.confidence).toBe(0.5);
  });

  it("accepts a behavioural event as a first-class input", () => {
    const result = ingestInput({
      modality: "event",
      source: "session",
      occurredAt: "2026-12-07T10:30:00Z",
      content: { event: "session_completed", duration_seconds: 600, practice: "observation" },
    });
    expect(result.understood!.modality).toBe("event");
    expect(isActionable(result.understood!)).toBe(false);
  });

  it("treats a wearable reading as physiological context, not a consciousness reading", () => {
    const result = ingestInput({
      modality: "physiological",
      source: "wearable",
      occurredAt: "2026-12-07T10:30:00Z",
      signals: [{ domain: "energy", construct: "heart_rate", provenance: "estimated", confidence: 0.4 }],
    });
    const signal = result.understood!.signals[0];
    expect(signal.provenance).toBe("estimated");
    expect(expectedUpdate(result.understood!)).toEqual(["energy"]);
  });
});