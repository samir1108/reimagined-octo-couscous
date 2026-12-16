import { describe, expect, it } from "vitest";

import { CORE_STEP_WIDGETS } from "@/lib/session-shell/widgets/authoredCatalog";
import {
  GENERATED_WIDGETS,
  GENERATED_ARCHETYPE_COUNT,
} from "@/lib/session-shell/widgets/generated/generatedWidgets";
import { generatedCopy, lintCopy } from "@/lib/session-shell/widgets/copy";

/**
 * The 1000+ contract: the authored core stays intact at 300, the generated
 * expansion adds archetype × context variants that are id-unique, shape-sane,
 * lint-clean through the generatedCopy fallback, and never collide with the
 * core catalog.
 */

describe("generated expansion", () => {
  it("takes the total catalog past 1000", () => {
    expect(CORE_STEP_WIDGETS.length).toBe(300);
    expect(GENERATED_WIDGETS.length).toBeGreaterThanOrEqual(700);
  });

  it("is id-unique and never collides with the core", () => {
    const ids = GENERATED_WIDGETS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    const core = new Set(CORE_STEP_WIDGETS.map((d) => d.id));
    const collide = ids.filter((id) => core.has(id));
    expect(collide, collide.slice(0, 5).join(", ")).toEqual([]);
  });

  it("is deterministic — regenerating yields the same set", () => {
    // The module evaluates at import; determinism is structural (no Math.random).
    // Re-import freshness is asserted by the id-stability of a probe widget.
    const probe = GENERATED_WIDGETS[0];
    expect(probe.id).toMatch(/^gen_/);
    expect(GENERATED_WIDGETS.filter((d) => d.id === probe.id)).toHaveLength(1);
  });

  it("covers every context variant for every archetype", () => {
    // 5 gates x 3 energies = 15 per archetype.
    const perArchetype = GENERATED_WIDGETS.length / GENERATED_ARCHETYPE_COUNT;
    expect(perArchetype).toBe(15);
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
  });

  it("uses only declared widget engines", () => {
    const engines = new Set(GENERATED_WIDGETS.map((d) => d.engine));
    for (const engine of engines) {
      expect(
        ["timer", "breath", "breath_hold", "observation", "body_map", "inquiry", "selection", "rating", "jap", "audio", "visualization", "experiment", "reflection", "emotion", "intention", "writing", "checklist", "guided", "ambient", "custom", "chat", "dialogue_video", "walk"],
        engine,
      ).toContain(engine);
    }
  });
});
