import { describe, expect, it } from "vitest";

import { composeSessionDraft } from "@/lib/session/compose/architect";
import { selectWidgetForContext, scoreWidgetForContext } from "@/lib/session/compose/selection";
import type { SlotContext } from "@/lib/session/compose/types";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";

/**
 * E1 — metadata-aware widget selection. Gate, energy, role, grounding and the
 * reader's own words shape which widget an engine chooses.
 */

function ctx(over: Partial<SlotContext> = {}): SlotContext {
  return {
    index: 0,
    total: 1,
    role: "practice",
    seconds: 300,
    objective: "",
    universe: null,
    intensity: 3,
    gate: "any",
    energy: "medium",
    groundingOnly: false,
    avoid: [],
    seed: "seed",
    ...over,
  };
}

describe("E1 metadata-aware widget selection", () => {
  it("scores a grounding widget above an arousing one for a grounded sitting", () => {
    const grounding = scoreWidgetForContext(
      getStepWidget("grounding_54321"),
      ctx({ groundingOnly: true, intensity: 2 }),
    );
    const arousing = scoreWidgetForContext(
      getStepWidget("bellows_breath"),
      ctx({ groundingOnly: true, intensity: 2 }),
    );
    expect(grounding).toBeGreaterThan(arousing + 5);
  });

  it("a can't-sleep night sitting selects a rest-family widget over an activating one", () => {
    const pool = ["bellows_breath", "yoga_nidra", "body_melt", "grounding_54321"];
    const c = ctx({
      gate: "night",
      energy: "low",
      intensity: 2,
      objective: "Today: i cannot sleep. Sleep and Circadian",
      universe: "sleep",
    });
    for (let i = 0; i < 25; i += 1) {
      const id = selectWidgetForContext(pool, c, `sleep-seed-${i}`);
      expect(getStepWidget(id)?.family).toBe("sleep");
    }
  });

  it("never exceeds the reader's intensity when gentle widgets are available", () => {
    const pool = ["bellows_breath", "breath_pause", "tension_release", "feet_to_earth"];
    const c = ctx({ energy: "low", intensity: 2, gate: "evening" });
    for (let i = 0; i < 40; i += 1) {
      const id = selectWidgetForContext(pool, c, `gentle-${i}`);
      expect((getStepWidget(id)?.intensity ?? 5) <= 2).toBe(true);
    }
  });

  it("is deterministic for one seed and honours the avoid list", () => {
    const pool = ["yoga_nidra", "body_melt", "tension_release", "feet_to_earth"];
    const c = ctx({ gate: "night", energy: "low", intensity: 2 });
    const a = selectWidgetForContext(pool, c, "same");
    const b = selectWidgetForContext(pool, c, "same");
    expect(a).toBe(b);
    const avoided = selectWidgetForContext(pool, { ...c, avoid: [a] }, "same");
    expect(avoided).not.toBe(a);
  });

  it("morning and night prefer different widget families from the same pool", () => {
    const pool = ["yoga_nidra", "body_melt", "bellows_breath", "breath_pause"];
    const night = ctx({ gate: "night", energy: "medium", intensity: 2 });
    const morning = ctx({ gate: "morning", energy: "high", intensity: 4 });
    const nightPick = selectWidgetForContext(pool, night, "gate-seed");
    const morningPick = selectWidgetForContext(pool, morning, "gate-seed");
    expect(["sleep", "stillness"]).toContain(getStepWidget(nightPick)?.family);
    expect(nightPick).not.toBe(morningPick);
    expect(["breath", "energy"].includes(getStepWidget(morningPick)?.family ?? "")).toBe(true);
  });

  it("a can't-sleep sitting never composes a challenge-family / micro-act step", () => {
    for (let i = 0; i < 15; i += 1) {
      const draft = composeSessionDraft({
        intent: "i cannot sleep tonight",
        minutes: 10,
        gate: "night",
        energy: "low",
        seed: `sleep-compose-${i}`,
      });
      for (const step of draft.steps) {
        const widget = getStepWidget(step.widgetId);
        expect(widget?.id).not.toBe("action_micro_act");
        expect(widget?.family).not.toBe("challenge");
        expect(widget?.engine).not.toBe("breath_hold");
      }
    }
  });

  it("a safety-hold sitting is composed from gentle, grounding widgets only", () => {
    for (let i = 0; i < 20; i += 1) {
      const draft = composeSessionDraft({
        intent: "i cannot cope, everything is too much",
        minutes: 10,
        gate: "evening",
        energy: "low",
        safety: "hold",
        seed: `hold-select-${i}`,
      });
      expect(draft.groundingOnly).toBe(true);
      for (const step of draft.steps) {
        const widget = getStepWidget(step.widgetId);
        expect(widget).toBeDefined();
        expect(widget!.engine).not.toBe("breath_hold");
        expect((widget!.intensity ?? 5) <= 2).toBe(true);
        expect(["challenge", "energy"]).not.toContain(widget!.family);
      }
    }
  });
});
