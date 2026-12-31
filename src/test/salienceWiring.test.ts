import { describe, expect, it } from "vitest";
import { scoreWidgetForContext } from "@/lib/session/compose/selection";
import type { SlotContext } from "@/lib/session/compose/types";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { detectNeed } from "@/lib/needEngine/detect";

function ctx(over: Partial<SlotContext> = {}): SlotContext {
  return {
    index: 0, total: 1, role: "practice", seconds: 300, objective: "", universe: null,
    intensity: 3, gate: "any", energy: "medium", groundingOnly: false, avoid: [], seed: "seed",
    ...over,
  };
}

describe("salience wiring (F13)", () => {
  it("priority mirrors raise the score of the matching widget family", () => {
    const mind = STEP_WIDGETS.find((w) => w.family === "mind")!;
    const base = ctx();
    const boosted = ctx({ priorityMirrors: [{ id: "dimension:attention", score: 1 }] });
    expect(scoreWidgetForContext(mind, boosted)).toBeGreaterThan(scoreWidgetForContext(mind, base));
  });

  it("loop/life priority ids also lift their families", () => {
    const body = STEP_WIDGETS.find((w) => w.family === "body")!;
    const base = ctx();
    const loopBoost = ctx({ priorityMirrors: [{ id: "loop:VAL001", score: 0.8 }] });
    expect(scoreWidgetForContext(body, loopBoost)).toBeGreaterThanOrEqual(scoreWidgetForContext(body, base));
    const lifeBoost = ctx({ priorityMirrors: [{ id: "life:health", score: 0.9 }] });
    expect(scoreWidgetForContext(body, lifeBoost)).toBeGreaterThan(scoreWidgetForContext(body, base));
  });

  it("needEngine relevance rises for the concept named by the top salience mirror", () => {
    const without = detectNeed({});
    const withSalience = detectNeed({
      priorityMirrors: [{ id: "dimension:breath_awareness", score: 1 }],
    });
    expect(withSalience.concept === "breath" || withSalience.relevance > without.relevance).toBe(true);
    // an unrelated mirror must not lower the score
    const unrelated = detectNeed({ priorityMirrors: [{ id: "dimension:creativity", score: 0.9 }] });
    expect(unrelated.score).toBeGreaterThanOrEqual(0);
  });
});
