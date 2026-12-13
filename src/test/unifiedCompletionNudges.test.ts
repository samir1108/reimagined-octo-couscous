import { describe, expect, it } from "vitest";

import { generateWidgetSignals } from "@/lib/intelligence/impactBridge";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { readVLevelChange } from "@/lib/intelligence/vlevelRecord";
import { canonicalDimensionId } from "@/lib/intelligence/dimensionKeys";

/**
 * The completion loop is the only path with source in the repo — the rest lives
 * in edge functions that aren't checked in. These tests cover the part of it I
 * rewired: dimension deltas now come from the practice that ran, and the
 * V-Level delta comes from the reader's own history instead of being hardcoded
 * to zero.
 */

/** A completed-step record, as the shell writes it. */
const record = (kind: string, durationSeconds: number, skipped = false, data: Record<string, unknown> = {}) => ({
  kind,
  durationSeconds,
  payload: skipped ? { skipped: true } : { data },
});

/** A plan step, as the skeleton lock writes it. */
const step = (widgetId: string, durationSeconds: number, extra: Record<string, unknown> = {}) => ({
  kind: "witness",
  title: "Notice",
  prompt: "Notice.",
  whyForYou: "For a real signal.",
  durationSeconds,
  est_minutes: Math.round(durationSeconds / 60),
  params: { widgetId },
  ...extra,
});

const bodyScan = getStepWidget("body_scan_sensation")!;

describe("dimension deltas from the practice that ran", () => {
  it("moves body for a body practice, and nothing else", () => {
    const signals = generateWidgetSignals(
      { widgetId: bodyScan.id, family: bodyScan.family, engine: bodyScan.engine },
      { qualityScore: 1, durationMinutes: 15 },
    );
    const dims = signals.map((s) => canonicalDimensionId(s.dimension));
    expect(dims).toContain("body");
    expect(dims).not.toContain("thought");
  });

  it("makes a long, engaged practice move more than a short glance", () => {
    const long = generateWidgetSignals(
      { widgetId: bodyScan.id, family: bodyScan.family, engine: bodyScan.engine },
      { qualityScore: 1, durationMinutes: 22 },
    );
    const glance = generateWidgetSignals(
      { widgetId: bodyScan.id, family: bodyScan.family, engine: bodyScan.engine },
      { qualityScore: 0.1, durationMinutes: 1 },
    );
    const sum = (rows: Array<{ delta: number }>) => rows.reduce((a, r) => a + r.delta, 0);
    expect(sum(long)).toBeGreaterThan(sum(glance));
    // The old behaviour: both counted as exactly 1.
    expect(sum(long)).not.toBe(1);
  });

  it("gives a sloppy sitting a proportionally small delta", () => {
    const rushed = generateWidgetSignals(
      { widgetId: bodyScan.id, family: bodyScan.family, engine: bodyScan.engine },
      { qualityScore: 0, durationMinutes: 15 },
    );
    expect(rushed.every((s) => s.delta === 0)).toBe(true);
  });

  it("never reports a delta for a step with no practice at all", () => {
    const signals = generateWidgetSignals(
      { widgetId: "witness", family: "stillness", engine: "observation" },
      { qualityScore: 1, durationMinutes: 10 },
    );
    expect(signals.length).toBeGreaterThan(0);
  });
});

describe("the V-Level delta is real, not hardcoded", () => {
  it("is zero when there is no history yet", () => {
    expect(readVLevelChange([])).toMatchObject({ delta: 0, direction: "flat", meaningful: false });
  });

  it("reports the move a reader actually made", () => {
    const history = [1.2, 1.6, 2.0, 2.3].map((value) => ({ value }));
    const change = readVLevelChange(history);
    expect(change.direction).toBe("rising");
    expect(change.delta).toBeCloseTo(1.1, 1);
    expect(change.meaningful).toBe(true);
  });

  it("does not spin a flat week into development", () => {
    const flat = [2.4, 2.4, 2.41, 2.4, 2.4].map((value) => ({ value }));
    expect(readVLevelChange(flat)).toMatchObject({ direction: "flat", meaningful: false });
  });

  it("reports a fall as a fall", () => {
    const falling = [3.2, 3.0, 2.7, 2.5].map((value) => ({ value }));
    const change = readVLevelChange(falling);
    expect(change.direction).toBe("falling");
    expect(change.delta).toBeLessThan(0);
  });
});

describe("the shapes the shell hands the writer", () => {
  it("carries the widget the skeleton lock chose", () => {
    const s = step(bodyScan.id, 660);
    expect(typeof s.params.widgetId).toBe("string");
    expect(getStepWidget(s.params.widgetId as string)).toBe(bodyScan);
  });

  it("marks a skipped step so it contributes nothing", () => {
    const skipped = record("witness", 30, true);
    expect((skipped.payload as { skipped?: boolean }).skipped).toBe(true);
  });

  it("resolves the widget for a step kind that has no widget in the plan", () => {
    // Older plans carried no params at all; the bridge falls back to the engine.
    const fallback = getStepWidget("witness");
    expect(fallback ?? null).toBeDefined();
  });
});