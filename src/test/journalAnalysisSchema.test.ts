// JOURNAL V12 — analysis schema validator tests
import { describe, it, expect } from "vitest";
import { validateAnalysis } from "@/data/journal/analysisSchema";

describe("validateAnalysis", () => {
  it("requires a summary", () => {
    const result = validateAnalysis({});
    expect(result.valid).toBe(false);
    expect(result.payload).toBeNull();
  });

  it("accepts a minimal valid payload", () => {
    const result = validateAnalysis({ summary: "You wrote about feeling stuck." });
    expect(result.valid).toBe(true);
    expect(result.payload).not.toBeNull();
    expect(result.payload!.summary).toBe("You wrote about feeling stuck.");
  });

  it("drops malformed segments but keeps valid ones", () => {
    const result = validateAnalysis({
      summary: "ok",
      segments: [
        { title: "Morning", summary: "woke up late", excerpt: "I woke up late", confidence: 0.8 },
        { title: "", summary: "no title" },
        { summary: "no title" },
        "not an object",
      ],
    });
    expect(result.valid).toBe(true);
    expect(result.payload!.segments).toHaveLength(1);
    expect(result.payload!.segments[0].title).toBe("Morning");
  });

  it("clamps confidence to 0..1", () => {
    const result = validateAnalysis({
      summary: "ok",
      emotions: [
        { emotion: "Anxiety", confidence: 5 },
        { emotion: "Joy", confidence: -2 },
        { emotion: "Fear", confidence: 0.5 },
      ],
    });
    expect(result.payload!.emotions[0].confidence).toBe(1);
    expect(result.payload!.emotions[1].confidence).toBe(0);
    expect(result.payload!.emotions[2].confidence).toBe(0.5);
  });

  it("normalizes unknown thought kinds to 'repeated'", () => {
    const result = validateAnalysis({
      summary: "ok",
      thoughts: [{ kind: "made_up_kind", text: "thinking", confidence: 0.5 }],
    });
    expect(result.payload!.thoughts[0].kind).toBe("repeated");
  });

  it("drops connections with invalid relation", () => {
    const result = validateAnalysis({
      summary: "ok",
      connections: [
        { entry_id: "a", relation: "similar_to", explanation: "same theme", confidence: 0.7 },
        { entry_id: "b", relation: "invented_relation", confidence: 0.5 },
      ],
    });
    expect(result.payload!.connections).toHaveLength(1);
    expect(result.payload!.connections[0].relation).toBe("similar_to");
  });

  it("drops exploration suggestions with unknown family", () => {
    const result = validateAnalysis({
      summary: "ok",
      exploration_suggestions: [
        { method_id: "observe_breath", family: "observation", reason: "grounding" },
        { method_id: "made_up", family: "not_a_family", reason: "nope" },
      ],
    });
    expect(result.payload!.exploration_suggestions).toHaveLength(1);
  });

  it("only keeps insight when supported=true", () => {
    const unsupported = validateAnalysis({
      summary: "ok",
      insight: { supported: false, statement: "x", explanation: "y", supporting_entry_ids: [] },
    });
    expect(unsupported.payload!.insight).toBeNull();

    const supported = validateAnalysis({
      summary: "ok",
      insight: { supported: true, statement: "A pattern", explanation: "  ", supporting_entry_ids: ["1", "2", "3"] },
    });
    expect(supported.payload!.insight).not.toBeNull();
    expect(supported.payload!.insight!.statement).toBe("A pattern");
    expect(supported.payload!.insight!.supporting_entry_ids).toHaveLength(3);
  });

  it("caps arrays at their maximums", () => {
    const emotions = Array.from({ length: 30 }, (_, i) => ({ emotion: `e${i}`, confidence: 0.5 }));
    const result = validateAnalysis({ summary: "ok", emotions });
    expect(result.payload!.emotions).toHaveLength(8);
  });
});