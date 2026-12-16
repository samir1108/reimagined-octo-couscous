import { describe, expect, it } from "vitest";

import { STEP_WIDGETS, getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { CORE_STEP_WIDGETS } from "@/lib/session-shell/widgets/authoredCatalog";
import { WIDGET_COPY, copyFor, generatedCopy, lintCopy } from "@/lib/session-shell/widgets/copy";

/**
 * Copy coverage contract.
 *
 * The seven-line anatomy is the quality bar: a practice that only rotates its
 * family's voice reads identically to its siblings, which is the difference
 * between a library of practices and a list of templates. These tests hold the
 * floor and catch entries for widgets that no longer exist.
 */

describe("widget copy coverage", () => {
  it("lints clean across the whole catalog", () => {
    for (const widget of STEP_WIDGETS) {
      expect(lintCopy(copyFor(widget)), widget.id).toEqual([]);
    }
  });

  it("lints clean even on the generated fallback", () => {
    for (const widget of STEP_WIDGETS) {
      expect(lintCopy(generatedCopy(widget)), widget.id).toEqual([]);
    }
  });

  it("carries no orphaned entry for a widget that is not in the catalog", () => {
    const live = new Set(STEP_WIDGETS.map((widget) => widget.id));
    const orphans = Object.keys(WIDGET_COPY).filter((id) => !live.has(id));
    expect(orphans, `dead copy entries: ${orphans.join(", ")}`).toEqual([]);
  });

  it("has no duplicate keys in the authored table", () => {
    const ids = Object.keys(WIDGET_COPY);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("authors every family in the authored core", () => {
    for (const widget of CORE_STEP_WIDGETS) {
      expect(WIDGET_COPY[widget.id], `${widget.id} still falls back to family voice`).toBeDefined();
    }
  });

  it("covers the whole authored core and takes the catalog past 1000", () => {
    const authored = new Set(Object.keys(WIDGET_COPY));
    const missing = CORE_STEP_WIDGETS.filter((widget) => !authored.has(widget.id)).map((widget) => widget.id);
    expect(missing, `unauthored: ${missing.join(", ")}`).toEqual([]);
    expect(CORE_STEP_WIDGETS.length).toBe(300);
    expect(STEP_WIDGETS.length).toBeGreaterThanOrEqual(1000);
  });

  it("keeps every authored entry inside its field limits", () => {
    for (const [id, copy] of Object.entries(WIDGET_COPY)) {
      expect(copy.opening.length, `${id} opening`).toBeLessThanOrEqual(90);
      expect(copy.anchor.length, `${id} anchor`).toBeLessThanOrEqual(120);
      expect(copy.action.length, `${id} action`).toBeLessThanOrEqual(90);
      expect(copy.meaning.length, `${id} meaning`).toBeLessThanOrEqual(140);
      expect(copy.carry.length, `${id} carry`).toBeLessThanOrEqual(90);
      if (copy.silenceSeconds !== undefined) {
        expect(copy.silenceSeconds, `${id} silence`).toBeGreaterThan(0);
        expect(copy.silenceSeconds, `${id} silence`).toBeLessThanOrEqual(10);
      }
    }
  });

  it("keeps the carry line in the first person", () => {
    for (const [id, copy] of Object.entries(WIDGET_COPY)) {
      expect(copy.carry.startsWith("I "), `${id} carry must be a first-person line`).toBe(true);
    }
  });

  it("resolves an authored entry over the generated one", () => {
    const widget = STEP_WIDGETS.find((row) => WIDGET_COPY[row.id]);
    expect(widget).toBeDefined();
    const authored = WIDGET_COPY[widget!.id];
    const resolved = copyFor(widget!);
    expect(resolved.opening).toBe(authored.opening);
    expect(resolved.carry).toBe(authored.carry);
  });

  it("reports the authored core as fully authored", () => {
    const authored = new Set(Object.keys(WIDGET_COPY));
    const generated = CORE_STEP_WIDGETS.filter((widget) => !authored.has(widget.id)).map((widget) => widget.id);
    expect(generated, "nothing is left to generate").toEqual([]);
  });

  it("keeps a legacy id resolvable through its family default", () => {
    const resolved = getStepWidget("trigger_trace");
    expect(resolved).toBeDefined();
    expect(lintCopy(copyFor(resolved!))).toEqual([]);
  });
});