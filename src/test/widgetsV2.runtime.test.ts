import { describe, expect, it, beforeEach } from "vitest";
import {
  EMPTY_LEDGER,
  pendingAftercare,
  reduceEvents,
  sessionSummary,
  aftercareGuardrails,
  recordWidgetEvent,
  telemetrySnapshot,
  telemetryByWidget,
  resetTelemetry,
} from "@/lib/session-shell/widgets-v2/runtime";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";

const at = (offset: number) => Date.now() + offset;

function ev(widgetId: string, type: WidgetEvent["type"], payload?: Record<string, unknown>, offset = 0): WidgetEvent {
  return { widgetId, type, at: at(offset), payload };
}

describe("v2 session runtime", () => {
  it("reduces the stream into a ledger", () => {
    const events = [
      ev("mood_wheel", "start", undefined, 0),
      ev("mood_wheel", "complete", { text: "calm" }, 1),
      ev("free_write", "start", undefined, 2),
      ev("free_write", "complete", { text: "a line" }, 3),
      ev("breath_orb", "start", undefined, 4),
      ev("breath_orb", "skip", undefined, 5),
    ];
    const ledger = reduceEvents(events);
    expect(ledger.steps).toHaveLength(3);
    expect(ledger.completed).toBe(2);
    expect(ledger.skipped).toEqual(["breath_orb"]);
    expect(ledger.insights.map((i) => i.text)).toEqual(["calm", "a line"]);
    expect(ledger.startedAt).toBe(events[0].at);
    expect(ledger.endedAt).toBe(events[3].at);
  });

  it("returns an empty ledger for silence", () => {
    expect(reduceEvents([])).toEqual(EMPTY_LEDGER);
  });

  it("computes aftercare edges that have not been completed", () => {
    const def = getWidgetDef("safety_gate")!;
    const none = pendingAftercare(def, new Set());
    expect(none.map((check) => check.widgetId)).toContain("mood_wheel");
    const done = new Set(["mood_wheel"]);
    expect(pendingAftercare(def, done).map((check) => check.widgetId)).not.toContain("mood_wheel");
  });

  it("summarizes deterministically", () => {
    const events = [
      ev("mood_wheel", "start", undefined, 0),
      ev("mood_wheel", "complete", { text: "calm" }, 1),
      ev("free_write", "start", undefined, 2),
      ev("free_write", "complete", { text: "a line" }, 3),
    ];
    const summary = sessionSummary(events);
    expect(summary.steps).toBe(2);
    expect(summary.insights).toBe(2);
    expect(summary.insightLines).toEqual(["calm", "a line"]);
    expect(summary.completedIds).toEqual(["mood_wheel", "free_write"]);
  });

  it("collects aftercare guardrails across completed widgets", () => {
    const events = [
      ev("inner_child_dialogue", "start", undefined, 0),
      ev("inner_child_dialogue", "complete", undefined, 1),
    ];
    const checks = aftercareGuardrails(events);
    expect(checks.map((check) => check.widgetId)).toContain("self_compassion");
    expect(checks.map((check) => check.widgetId)).toContain("seal_ritual");
  });

  it("keeps the telemetry ring and snapshots", () => {
    resetTelemetry();
    recordWidgetEvent(ev("free_write", "start", undefined, 0));
    recordWidgetEvent(ev("mood_wheel", "start", undefined, 1));
    recordWidgetEvent(ev("free_write", "complete", undefined, 2));
    const all = telemetrySnapshot();
    expect(all).toHaveLength(3);
    expect(telemetryByWidget(undefined, "free_write")).toHaveLength(2);
    resetTelemetry();
    expect(telemetrySnapshot()).toHaveLength(0);
  });
});
