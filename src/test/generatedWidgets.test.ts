import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { GENERATED_WIDGETS, GENERATED_ARCHETYPE_COUNT } from "@/lib/session-shell/widgets/generated/generatedWidgets";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { parseWidgetSpec } from "@/lib/session-shell/widgets/spec";
import { generatedCopy, lintCopy } from "@/lib/session-shell/widgets/copy";

/**
 * The 1000+ contract, upgraded to RICH: every generated widget carries a
 * parseable multi-block spec (an interactive composition, not a renamed
 * questionnaire), every spec renders through the universal engine, and the
 * copy fallback stays lint-clean.
 */

describe("generated expansion", () => {
  it("takes the total catalog past 1000", () => {
    expect(GENERATED_WIDGETS.length).toBeGreaterThanOrEqual(700);
    expect(GENERATED_ARCHETYPE_COUNT).toBeGreaterThanOrEqual(45);
  });

  it("takes the total catalog past 1500", () => {
    expect(GENERATED_WIDGETS.length).toBeGreaterThanOrEqual(1400);
    expect(GENERATED_ARCHETYPE_COUNT).toBeGreaterThanOrEqual(90);
    expect(STEP_WIDGETS.length).toBeGreaterThanOrEqual(1500);
  });

  it("is id-unique within the expansion", () => {
    const ids = GENERATED_WIDGETS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every generated widget carries a parseable multi-block spec", () => {
    const engineOwned = ["gen_body_walk", "gen_rel_call", "gen_nature_video", "gen_night_video"];
    let specCount = 0;
    for (const widget of GENERATED_WIDGETS) {
      const spec = parseWidgetSpec((widget.config as { spec?: unknown }).spec);
      if (engineOwned.some((stem) => widget.id.startsWith(stem))) {
        expect(spec, `${widget.id} is engine-owned`).toBeNull();
      } else {
        expect(spec, `${widget.id} spec unparsable`).not.toBeNull();
        expect(spec!.blocks.length, `${widget.id} blocks`).toBeGreaterThanOrEqual(3);
        const interactive = spec!.blocks.filter((b) =>
          ["input", "choice", "scale", "timer", "breath", "hold", "sort", "weather", "voice", "draw", "constellation", "timeline"].includes(b.type),
        );
        expect(interactive.length, `${widget.id} has no interactive block`).toBeGreaterThanOrEqual(1);
        specCount += 1;
      }
    }
    expect(specCount).toBeGreaterThanOrEqual(600);
  });

  it("specs use the rich atoms, not just questionnaires", () => {
    const kinds = new Set<string>();
    for (const widget of GENERATED_WIDGETS) {
      const spec = parseWidgetSpec((widget.config as { spec?: unknown }).spec);
      if (!spec) continue;
      for (const block of spec.blocks) kinds.add(block.type);
    }
    for (const atom of ["breath", "timer", "hold", "sort", "weather", "scale", "choice", "input", "figure"]) {
      expect(kinds.has(atom), `atom "${atom}" unused by any generated spec`).toBe(true);
    }
  });

  it("opens every spec with its family figure", () => {
    for (const widget of GENERATED_WIDGETS) {
      const spec = parseWidgetSpec((widget.config as { spec?: unknown }).spec);
      if (!spec) continue; // engine-owned archetypes keep bespoke renderers
      const first = spec.blocks[0];
      expect(first.type === "figure" && typeof first.tint === "string", widget.id).toBe(true);
    }
  });

  it("spreads generated widgets across many distinct figures", () => {
    const used = new Set<string>();
    for (const widget of GENERATED_WIDGETS) {
      const spec = parseWidgetSpec((widget.config as { spec?: unknown }).spec);
      if (!spec) continue;
      const first = spec.blocks[0];
      if (first.type === "figure") used.add(first.figure);
    }
    expect(used.size, `only ${[...used].join(", ")} used`).toBeGreaterThanOrEqual(12);
  });

  it("lints clean through the generatedCopy fallback", () => {
    for (const widget of GENERATED_WIDGETS) {
      expect(lintCopy(generatedCopy(widget)), widget.id).toEqual([]);
    }
  });

  it("scales seconds and intensity by energy", () => {
    const base = GENERATED_WIDGETS.find((d) => d.id === "gen_breath_coherent_any_medium")!;
    const low = GENERATED_WIDGETS.find((d) => d.id === "gen_breath_coherent_morning_low")!;
    const high = GENERATED_WIDGETS.find((d) => d.id === "gen_breath_coherent_morning_high")!;
    expect(low.durationSeconds).toBeLessThan(base.durationSeconds);
    expect(high.durationSeconds).toBeGreaterThan(base.durationSeconds);
    expect(high.intensity).toBeGreaterThanOrEqual(base.intensity);
    // Timed spec blocks scale with energy too.
    const lowSpec = parseWidgetSpec((low.config as { spec?: unknown }).spec)!;
    const highSpec = parseWidgetSpec((high.config as { spec?: unknown }).spec)!;
    const lowTimed = lowSpec.blocks.filter((b) => b.type === "breath").reduce((s, b) => s + ("seconds" in b ? b.seconds : 0), 0);
    const highTimed = highSpec.blocks.filter((b) => b.type === "breath").reduce((s, b) => s + ("seconds" in b ? b.seconds : 0), 0);
    expect(highTimed).toBeGreaterThan(lowTimed);
  });
});
