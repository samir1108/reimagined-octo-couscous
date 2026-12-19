import { describe, expect, it } from "vitest";

import { composeSessionDraft } from "@/lib/session/compose/architect";
import { selectWidgetForContext, scoreWidgetForContext } from "@/lib/session/compose/selection";
import type { SlotContext } from "@/lib/session/compose/types";
import { getStepWidget, STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";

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

const live = (pred: (w: (typeof STEP_WIDGETS)[number]) => boolean) => STEP_WIDGETS.filter(pred);
const SLEEP_IDS = live((w) => w.family === "sleep").slice(0, 4).map((w) => w.id);
const ACTIVE_IDS = live((w) => w.family === "energy" || w.family === "movement").map((w) => w.id);
const DEMANDING = live((w) => w.intensity >= 3)[0];
const GENTLE_BODY = STEP_WIDGETS.find((w) => w.family === "body" && w.intensity <= 1)!;

describe("E1 metadata-aware widget selection", () => {
  it("scoring needs live widgets — the fixtures exist", () => {
    expect(SLEEP_IDS.length).toBeGreaterThan(0);
    expect(ACTIVE_IDS.length).toBeGreaterThan(0);
    expect(DEMANDING).toBeDefined();
    expect(GENTLE_BODY).toBeDefined();
  });

  it("scores a grounding widget above a demanding non-grounding one for a grounded sitting", () => {
    const grounding = scoreWidgetForContext(
      getStepWidget("body_ground_close"),
      ctx({ groundingOnly: true, intensity: 2 }),
    );
    const demanding = scoreWidgetForContext(
      DEMANDING,
      ctx({ groundingOnly: true, intensity: 2 }),
    );
    expect(grounding).toBeGreaterThan(demanding + 5);
  });

  it("a can't-sleep night sitting selects a rest-family widget over activating ones", () => {
    const pool = [DEMANDING.id, ...ACTIVE_IDS.slice(0, 3), ...SLEEP_IDS, GENTLE_BODY.id];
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
    const pool = [DEMANDING.id, GENTLE_BODY.id, ...SLEEP_IDS];
    const c = ctx({ energy: "low", intensity: 2, gate: "evening" });
    for (let i = 0; i < 40; i += 1) {
      const id = selectWidgetForContext(pool, c, `gentle-${i}`);
      expect((getStepWidget(id)?.intensity ?? 5) <= 2).toBe(true);
    }
  });

  it("is deterministic for one seed and honours the avoid list", () => {
    const pool = [...SLEEP_IDS, GENTLE_BODY.id];
    const c = ctx({ gate: "night", energy: "low", intensity: 2 });
    const a = selectWidgetForContext(pool, c, "same");
    const b = selectWidgetForContext(pool, c, "same");
    expect(a).toBe(b);
    const avoided = selectWidgetForContext(pool, { ...c, avoid: [a] }, "same");
    expect(avoided).not.toBe(a);
  });

  it("morning and night prefer different widget families from the same pool", () => {
    const pool = [...SLEEP_IDS, ...ACTIVE_IDS.slice(0, 4)];
    const night = ctx({ gate: "night", energy: "medium", intensity: 2 });
    const morning = ctx({ gate: "morning", energy: "high", intensity: 4 });
    const nightPick = selectWidgetForContext(pool, night, "gate-seed");
    const morningPick = selectWidgetForContext(pool, morning, "gate-seed");
    expect(getStepWidget(nightPick)?.family).toBe("sleep");
    expect(nightPick).not.toBe(morningPick);
    expect(["energy", "movement"].includes(getStepWidget(morningPick)?.family ?? "")).toBe(true);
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
        expect(widget?.family).not.toBe("energy");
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
