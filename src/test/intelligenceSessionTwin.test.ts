import { describe, expect, it } from "vitest";

import { emptyTwin, updateTwin } from "@/lib/intelligence/twin";
import { sessionInputIsInformative, sessionTwinInput, type CompletedStepLike } from "@/lib/intelligence/sessionTwin";

const at = "2026-12-06T09:00:00Z";

const step = (overrides: Partial<CompletedStepLike> = {}): CompletedStepLike => ({
  kind: "witness",
  title: "Notice one thing",
  durationSeconds: 300,
  params: { widgetId: "body_scan_sensation" },
  payload: { data: {} },
  ...overrides,
});

describe("a completed sitting becomes Twin evidence", () => {
  it("produces estimated signals, never reported ones", () => {
    const input = sessionTwinInput([step()], at);
    expect(input.signals.length).toBeGreaterThan(0);
    for (const signal of input.signals) {
      expect(signal.provenance).toBe("estimated");
    }
  });

  it("contributes nothing from a skipped step", () => {
    const input = sessionTwinInput([step({ payload: { skipped: true } })], at);
    expect(input.signals).toHaveLength(0);
    expect(sessionInputIsInformative(input)).toBe(false);
  });

  it("gives a longer, engaged sitting stronger confidence", () => {
    // Quality is the shared stepEvidence: time actually spent against the
    // plan's allotment. A 20s glance at a 60s step reads weaker than staying.
    const short = sessionTwinInput(
      [step({ durationSeconds: 20, payload: { data: {} } })],
      at,
    );
    const long = sessionTwinInput(
      [step({ durationSeconds: 1200, payload: { data: {} } })],
      at,
    );
    const meanConfidence = (input: typeof short) =>
      input.signals.reduce((sum, s) => sum + s.confidence, 0) / input.signals.length;
    expect(meanConfidence(long)).toBeGreaterThan(meanConfidence(short));
  });

  it("a tap-through step teaches the Twin nothing", () => {
    // The old Twin rule defaulted untexted steps to 0.7, so tapping Next wrote
    // beliefs. The unified evidence rule reads spent/planned: nothing spent,
    // nothing learned.
    const input = sessionTwinInput(
      [step({ kind: "breathwork", durationSeconds: 0, plannedSeconds: 300, payload: { data: {} } })],
      at,
    );
    expect(input.signals).toHaveLength(0);
    expect(sessionInputIsInformative(input)).toBe(false);
  });

  it("maps each practice to the domain that measures it", () => {
    const input = sessionTwinInput([step({ params: { widgetId: "body_scan_sensation" } })], at);
    expect(input.signals.some((s) => s.domain === "body")).toBe(true);
  });

  it("falls back to the step kind when the plan carried no widget", () => {
    const input = sessionTwinInput([step({ params: {} })], at);
    expect(input.signals.length).toBeGreaterThan(0);
  });

  it("is deterministic for the same sitting", () => {
    const a = sessionTwinInput([step()], at, "s1");
    const b = sessionTwinInput([step()], at, "s1");
    expect(a).toEqual(b);
  });

  it("folds into the Twin, moving only the concepts it has evidence for", () => {
    const input = sessionTwinInput([step()], at);
    const { twin, moved } = updateTwin(emptyTwin("u1"), input, 0.3, at);
    expect(moved.length).toBeGreaterThan(0);
    // A body practice must not touch V-Level or the band.
    expect(Object.keys(twin.beliefs)).not.toContain("band");
  });
});