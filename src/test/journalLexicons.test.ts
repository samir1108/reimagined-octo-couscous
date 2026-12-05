// JOURNAL V12 — deterministic lexicon tests
import { describe, it, expect } from "vitest";
import { extractEmotionSignals } from "@/data/journal/emotionLexicon";
import { extractThoughtPatterns, THOUGHT_KIND_LABEL } from "@/data/journal/thoughtLexicon";

describe("extractEmotionSignals", () => {
  it("detects anxiety with evidence", () => {
    const signals = extractEmotionSignals("I feel so anxious about tomorrow, my chest is tight with worry.");
    const anxiety = signals.find((s) => s.emotion === "Anxiety");
    expect(anxiety).toBeTruthy();
    expect(anxiety!.family).toBe("fear");
    expect(anxiety!.evidence).toBeTruthy();
    expect(anxiety!.confidence).toBeGreaterThan(0);
    expect(anxiety!.confidence).toBeLessThanOrEqual(0.85);
  });

  it("detects gratitude", () => {
    const signals = extractEmotionSignals("I am deeply grateful for my family today.");
    expect(signals.some((s) => s.emotion === "Gratitude")).toBe(true);
  });

  it("returns empty for empty/too short input", () => {
    expect(extractEmotionSignals("")).toEqual([]);
    expect(extractEmotionSignals("x")).toEqual([]);
  });

  it("reduces confidence on negation", () => {
    const positive = extractEmotionSignals("I am happy today.");
    const negative = extractEmotionSignals("I am not happy today.");
    const p = positive.find((s) => s.emotion === "Joy")?.confidence ?? 1;
    const n = negative.find((s) => s.emotion === "Joy")?.confidence ?? 0;
    expect(n).toBeLessThan(p);
  });

  it("caps results at max", () => {
    const text = "anxious sad angry grateful calm happy lonely confused guilty peaceful longing determined";
    expect(extractEmotionSignals(text, 3).length).toBeLessThanOrEqual(3);
  });
});

describe("extractThoughtPatterns", () => {
  it("detects comparison", () => {
    const found = extractThoughtPatterns("Everyone seems to be moving ahead. I feel like I am falling behind.");
    const comparison = found.find((t) => t.kind === "comparison");
    expect(comparison).toBeTruthy();
    expect(comparison!.evidence).toBeTruthy();
  });

  it("detects expectations ('should')", () => {
    const found = extractThoughtPatterns("I know I should not compare myself but I keep doing it anyway.");
    expect(found.some((t) => t.kind === "expectation")).toBe(true);
  });

  it("detects a recurring question", () => {
    const found = extractThoughtPatterns("Why do I keep doing this? Why am I like this?");
    expect(found.some((t) => t.kind === "recurring_question")).toBe(true);
  });

  it("detects internal conflict", () => {
    const found = extractThoughtPatterns("On one hand I want to rest, but on the other hand everything must be done.");
    expect(found.some((t) => t.kind === "internal_conflict")).toBe(true);
  });

  it("has labels for every kind", () => {
    const kinds = ["repeated","assumption","internal_conflict","expectation","comparison","self_talk","recurring_question","narrative"] as const;
    for (const k of kinds) {
      expect(THOUGHT_KIND_LABEL[k]).toBeTruthy();
    }
  });

  it("returns empty for too short input", () => {
    expect(extractThoughtPatterns("hi")).toEqual([]);
  });
});