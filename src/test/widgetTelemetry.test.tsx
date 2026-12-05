import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextBlockIndex, parseWidgetSpec } from "@/lib/session-shell/widgets/spec";
import {
  clearTelemetry,
  getTelemetry,
  summarizeTelemetry,
  trackWidget,
  WIDGET_TELEMETRY_EVENT,
} from "@/lib/session-shell/widgets/telemetry";
import { assignVariant, applyVariant } from "@/lib/session-shell/widgets/variants";
import { experimentLift, retryDelay, type RemoteRollupRow } from "@/lib/session-shell/widgets/telemetryClient";

const branchSpec = {
  version: 1,
  title: "Branching",
  seconds: 120,
  blocks: [
    {
      type: "choice",
      id: "start",
      prompt: "Where next?",
      options: [
        { id: "stay", label: "Stay" },
        { id: "skip", label: "Skip ahead" },
      ],
      next: { skip: "end" },
    },
    { type: "paragraph", id: "middle", text: "The middle." },
    { type: "note", id: "end", text: "The end." },
  ],
};

describe("spec branching", () => {
  it("follows a declared next target", () => {
    const parsed = parseWidgetSpec(branchSpec);
    expect(parsed).toBeTruthy();
    expect(nextBlockIndex(parsed!.blocks, 0, "skip")).toBe(2);
  });

  it("falls through sequentially when no branch applies", () => {
    const parsed = parseWidgetSpec(branchSpec)!;
    expect(nextBlockIndex(parsed.blocks, 0, "stay")).toBe(1);
    expect(nextBlockIndex(parsed.blocks, 0, undefined)).toBe(1);
    expect(nextBlockIndex(parsed.blocks, 2)).toBe(2);
  });

  it("rejects a branch that names a block that does not exist", () => {
    const bad = { ...branchSpec, blocks: branchSpec.blocks.map((block, index) => (index === 0 ? { ...block, next: { skip: "nowhere" } } : block)) };
    expect(parseWidgetSpec(bad)).toBeNull();
  });

  it("walks past a block whose when condition is not met", () => {
    const gated = {
      version: 1,
      title: "Gated",
      seconds: 120,
      blocks: [
        { type: "choice", id: "start", prompt: "Which?", options: [{ id: "stay", label: "Stay" }, { id: "skip", label: "Skip" }] },
        { type: "paragraph", id: "onlyWhenSkip", when: { block: "start", equals: "skip" }, text: "Only for skip." },
        { type: "note", id: "always", text: "Always here." },
      ],
    };
    const parsed = parseWidgetSpec(gated)!;
    expect(nextBlockIndex(parsed.blocks, 0, "stay", { start: "stay" })).toBe(2);
    expect(nextBlockIndex(parsed.blocks, 0, "skip", { start: "skip" })).toBe(1);
  });

  it("rejects a condition that names an unknown block", () => {
    const bad = {
      version: 1,
      title: "Bad gate",
      seconds: 120,
      blocks: [
        { type: "choice", id: "start", prompt: "P", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }] },
        { type: "note", id: "n", when: { block: "ghost", equals: "x" }, text: "x" },
      ],
    };
    expect(parseWidgetSpec(bad)).toBeNull();
  });

  it("honours a timed edge only after its window", () => {
    const timed = {
      version: 1,
      title: "Timed",
      seconds: 120,
      blocks: [
        { type: "paragraph", id: "open", text: "Open." },
        { type: "note", id: "late", when: { afterSeconds: 60 }, text: "Late." },
        { type: "paragraph", id: "fallback", text: "Fallback." },
      ],
    };
    const parsed = parseWidgetSpec(timed)!;
    expect(nextBlockIndex(parsed.blocks, 0, undefined, {}, 10)).toBe(2);
    expect(nextBlockIndex(parsed.blocks, 0, undefined, {}, 61)).toBe(1);
  });
});

describe("widget telemetry", () => {
  beforeEach(() => clearTelemetry());
  afterEach(() => clearTelemetry());

  it("records, emits and rolls up per widget", () => {
    const listener = vi.fn();
    window.addEventListener(WIDGET_TELEMETRY_EVENT, listener);

    trackWidget({ widgetId: "w1", engine: "writing", kind: "started", variant: "a" });
    trackWidget({ widgetId: "w1", engine: "writing", kind: "completed", variant: "a", activeMs: 4000 });
    trackWidget({ widgetId: "w1", engine: "writing", kind: "completed", variant: "a", activeMs: 6000 });
    trackWidget({ widgetId: "w1", engine: "writing", kind: "skipped", variant: "a" });
    trackWidget({ widgetId: "w2", engine: "timer", kind: "started" });

    expect(listener).toHaveBeenCalledTimes(5);
    window.removeEventListener(WIDGET_TELEMETRY_EVENT, listener);

    expect(getTelemetry()).toHaveLength(5);
    const rows = summarizeTelemetry();
    const w1 = rows.find((row) => row.widgetId === "w1")!;
    expect(w1.started).toBe(1);
    expect(w1.completed).toBe(2);
    expect(w1.skipped).toBe(1);
    expect(w1.completionRate).toBe(2);
    expect(w1.medianActiveMs).toBe(5000);
    expect(w1.variantA).toBe(4);
  });

  it("persists across reads and clears", () => {
    trackWidget({ widgetId: "w3", engine: "breath", kind: "started" });
    expect(JSON.parse(localStorage.getItem("session-shell:telemetry") ?? "[]")).toHaveLength(1);
    clearTelemetry();
    expect(getTelemetry()).toHaveLength(0);
  });
});

describe("flush backoff", () => {
  it("backs off exponentially and caps at five minutes", () => {
    expect(retryDelay(0)).toBe(0);
    expect(retryDelay(1)).toBe(5000);
    expect(retryDelay(2)).toBe(10000);
    expect(retryDelay(3)).toBe(20000);
    expect(retryDelay(99)).toBe(300000);
  });
});

describe("experiment readout", () => {
  function row(widget_id: string, variant: "a" | "b", completion_rate: number, started = 10): RemoteRollupRow {
    return {
      widget_id,
      engine: "writing",
      variant,
      started,
      completed: Math.round(completion_rate * started),
      skipped: 0,
      abandoned: 0,
      completion_rate,
      median_active_ms: 5000,
    };
  }

  it("reports percentage-point lift, b over a", () => {
    const rows = [row("w1", "a", 0.5), row("w1", "b", 0.7), row("w2", "a", 0.8), row("w2", "b", 0.6)];
    const lift = experimentLift(rows);
    expect(lift).toHaveLength(2);
    expect(lift[0].widgetId).toBe("w1");
    expect(lift[0].liftPts).toBe(20);
    expect(lift[1].liftPts).toBe(-20);
  });

  it("ignores widgets that only ran one variant", () => {
    expect(experimentLift([row("w3", "a", 0.5), row("w4", "b", 0.4)])).toHaveLength(0);
  });
});

describe("A/B variants", () => {
  it("assigns the same variant for the same widget on repeat calls", () => {
    expect(assignVariant("w1")).toBe(assignVariant("w1"));
  });

  it("merges the chosen variant config and reports it", () => {
    const base = {
      prompt: "Base",
      variants: {
        a: { prompt: "Variant A" },
        b: { prompt: "Variant B" },
      },
    };
    const first = applyVariant(base, "w1");
    const second = applyVariant(base, "w1");
    expect(first.variant).toBe(second.variant);
    expect(first.config.prompt).toBe(first.variant === "a" ? "Variant A" : "Variant B");
    expect("variants" in first.config).toBe(false);
  });

  it("is inert when a widget has no variants", () => {
    const result = applyVariant({ prompt: "Only" }, "w2");
    expect(result.variant).toBe("a");
    expect(result.config.prompt).toBe("Only");
  });
});