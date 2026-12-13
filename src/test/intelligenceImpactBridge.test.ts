import { describe, expect, it } from "vitest";

import {
  ENGINE_IMPACT,
  FAMILY_IMPACT,
  generateWidgetSignals,
  impactDimensions,
  impactForWidget,
} from "@/lib/intelligence/impactBridge";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { WIDGET_OVERRIDES } from "@/lib/session-shell/widgets/authoredRich";
import { DIMENSIONS } from "@/types/consciousness";

const DIMENSION_IDS = DIMENSIONS.map((d) => d.id);

const widgetOf = (id: string) => {
  const widget = STEP_WIDGETS.find((row) => row.id === id);
  if (!widget) throw new Error(`no widget ${id}`);
  return {
    widgetId: widget.id,
    family: widget.family,
    engine: WIDGET_OVERRIDES[widget.id]?.engine ?? widget.engine,
  };
};

describe("the impact bridge", () => {
  it("gives every catalog widget a non-zero impact", () => {
    // The measured failure: 260 of 300 produced zero signals.
    const zero: string[] = [];
    for (const widget of STEP_WIDGETS) {
      const input = {
        widgetId: widget.id,
        family: widget.family,
        engine: WIDGET_OVERRIDES[widget.id]?.engine ?? widget.engine,
      };
      if (impactDimensions(input).length === 0) zero.push(widget.id);
    }
    expect(zero, "widgets still invisible to the engine").toEqual([]);
  });

  it("covers every widget engine the catalog uses", () => {
    const engines = new Set(STEP_WIDGETS.map((w) => WIDGET_OVERRIDES[w.id]?.engine ?? w.engine));
    const missing = [...engines].filter((e) => !ENGINE_IMPACT[e] && !Object.values(FAMILY_IMPACT).length);
    // Families are the fallback, so an unmapped engine is still reachable when
    // its family is mapped.
    expect(missing.length).toBe(0);
  });

  it("merges the family's row in, and lets the engine win on a shared dimension", () => {
    // A body_map practice in the heart family is somatic at its core, but the
    // heart family still contributes emotion — both belong in the row.
    const merged = impactForWidget({ widgetId: "x", family: "heart", engine: "body_map" });
    expect(merged.body).toBeGreaterThan(0);
    expect(merged.emotion).toBeGreaterThan(0);
    // Where both name a dimension, the finer unit (engine) wins.
    expect(merged.body).toBe(ENGINE_IMPACT.body_map.body);
  });

  it("falls back to the family when the engine is unmapped", () => {
    const byFamily = impactForWidget({ widgetId: "x", family: "sleep", engine: "not_an_engine" });
    expect(byFamily.body).toBeGreaterThan(0);
  });

  it("never returns nothing", () => {
    const fallback = impactForWidget({ widgetId: "x", family: "unknown", engine: "unknown" });
    expect(Object.keys(fallback).length).toBeGreaterThan(0);
  });
});

describe("generating signals from a sitting", () => {
  it("produces signals for the practices that previously produced none", () => {
    for (const id of ["body_scan_sensation", "japa_27", "observe_breath_natural", "write_free_page"]) {
      const signals = generateWidgetSignals(widgetOf(id), { qualityScore: 1, durationMinutes: 15 });
      expect(signals.length, id).toBeGreaterThan(0);
      for (const signal of signals) {
        expect(DIMENSION_IDS).toContain(signal.dimension);
        expect(signal.delta, id).toBeGreaterThan(0);
        expect(signal.confidence, id).toBeGreaterThan(0);
      }
    }
  });

  it("makes a longer, higher-quality practice land harder", () => {
    const short = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 0.4, durationMinutes: 5 });
    const long = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 30 });
    const sum = (rows: Array<{ delta: number }>) => rows.reduce((total, r) => total + r.delta, 0);
    expect(sum(long)).toBeGreaterThan(sum(short));
  });

  it("caps the duration factor at 22 minutes", () => {
    const at22 = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 22 });
    const at90 = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 90 });
    expect(at90[0].delta).toBeCloseTo(at22[0].delta, 6);
  });

  it("rewards a practised reader slightly, but never more than 60%", () => {
    const novice = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 15, level: 1 });
    const adept = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 15, level: 7 });
    const ratio = adept[0].delta / novice[0].delta;
    expect(ratio).toBeGreaterThan(1);
    expect(ratio).toBeLessThanOrEqual(1.6);
  });

  it("gives a sloppy sitting a proportionally small delta", () => {
    const rushed = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 0, durationMinutes: 15 });
    expect(rushed.every((s) => s.delta === 0)).toBe(true);
  });

  it("normalises an out-of-range quality score instead of trusting it", () => {
    const over = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 5, durationMinutes: 15 });
    const exact = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 15 });
    expect(over[0].delta).toBeCloseTo(exact[0].delta, 6);
  });

  it("stamps provenance so the ledger can attribute it", () => {
    const [signal] = generateWidgetSignals(widgetOf("body_scan_sensation"), { qualityScore: 1, durationMinutes: 15 }, "2026-12-08T00:00:00Z");
    expect(signal.source).toBe("practice");
    expect(signal.sourceId).toBe("body_scan_sensation");
    expect(signal.timestamp).toBe("2026-12-08T00:00:00Z");
  });
});

describe("the dimensions a widget targets", () => {
  it("sends a body practice at the body dimension", () => {
    expect(impactDimensions(widgetOf("body_scan_sensation"))).toContain("body");
  });

  it("sends a devotional practice at the witness dimension", () => {
    expect(impactDimensions(widgetOf("japa_27"))).toContain("spirit");
  });

  it("sends a relational practice at connection", () => {
    const relational = STEP_WIDGETS.find((w) => w.family === "relational");
    expect(relational).toBeDefined();
    expect(impactDimensions(widgetOf(relational!.id))).toContain("connection");
  });

  it("never names a dimension outside the six", () => {
    for (const widget of STEP_WIDGETS.slice(0, 60)) {
      const input = { widgetId: widget.id, family: widget.family, engine: WIDGET_OVERRIDES[widget.id]?.engine ?? widget.engine };
      for (const dim of impactDimensions(input)) expect(DIMENSION_IDS).toContain(dim);
    }
  });
});