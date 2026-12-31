import { describe, expect, it } from "vitest";

import { STEP_WIDGETS, getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { ARCS, arcForInput, arcForIntent, expandArc, getArc, roleForPhase } from "@/lib/session/compose/arcs";
import { STEP_ENGINES, allEngineWidgetIds, enginesFor, getEngine } from "@/lib/session/compose/engines";
import { hashSeed, pickFresh, seedString } from "@/lib/session/compose/seededRandom";
import { composeSessionDraft, describeDraft, sizeSteps } from "@/lib/session/compose/architect";
import { validateDraft } from "@/lib/session/compose/validator";
import type { SessionInput } from "@/lib/session/compose/types";

const baseInput: SessionInput = {
  intent: "i cannot sleep",
  gate: "night",
  minutes: 10,
  seed: "test-seed",
};

function many(seedBase: string, minutes: number, mode: SessionInput["mode"], count = 60) {
  return Array.from({ length: count }, (_, i) =>
    composeSessionDraft({ intent: "quiet the mind", gate: "midday", minutes, mode, seed: `${seedBase}-${i}` }),
  );
}

describe("seeded randomness", () => {
  it("is deterministic for a seed and free for another", () => {
    const a = seedString("same-seed").next();
    const b = seedString("same-seed").next();
    const c = seedString("other-seed").next();
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it("never repeats a pick inside pickMany", () => {
    const items = ["a", "b", "c", "d"];
    const rng = seedString("pick-many");
    expect(rng.pickMany(items, 3)).toHaveLength(3);
    expect(new Set(rng.pickMany(items, 4)).size).toBe(4);
  });

  it("prefers an unused item over a used one", () => {
    expect(pickFresh(["a", "b"], ["a"], "seed")).toBe("b");
    expect(pickFresh(["a"], ["a"], "seed")).toBe("a");
  });

  it("hashes stably", () => {
    expect(hashSeed("abc")).toBe(hashSeed("abc"));
    expect(hashSeed("abc")).not.toBe(hashSeed("abd"));
  });
});

describe("arcs", () => {
  it("carries 25 universe arcs plus crisis and default", () => {
    const ids = ARCS.map((arc) => arc.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(27);
    expect(getArc("crisis_ground")?.groundingOnly).toBe(true);
    expect(getArc("nope")).toBeUndefined();
  });

  it("maps framework phases onto slot roles", () => {
    expect(roleForPhase("arrive")).toBe("arrive");
    expect(roleForPhase("Unload the day")).toBe("settle");
    expect(roleForPhase("SEAL")).toBe("integrate");
    expect(roleForPhase("something_unlisted")).toBe("explore");
  });

  it("keeps an arc's first and last slot while reshaping the middle", () => {
    const arc = getArc("emotion")!;
    expect(arc).toBeDefined();
    for (const size of [3, 5, 9, 14, 24]) {
      const shaped = expandArc(arc, size);
      expect(shaped.slots).toHaveLength(Math.max(arc.minSteps, Math.min(24, size)));
      expect(shaped.slots[0]).toBe(arc.slots[0]);
      expect(shaped.slots[shaped.slots.length - 1]).toBe(arc.slots[arc.slots.length - 1]);
    }
  });

  it("shrinks to a single step when asked", () => {
    const shaped = expandArc(getArc("observation")!, 1);
    expect(shaped.slots).toHaveLength(1);
  });

  it("reads the reader's language", () => {
    expect(arcForIntent("i cannot sleep tonight")?.id).toBe("sleep");
    expect(arcForIntent("my shoulder is tight")?.id).toBe("body");
    expect(arcForIntent("we had a fight")?.id).toBe("relationship");
  });
});

describe("engines", () => {
  it("has twelve, each with a role it can carry", () => {
    expect(STEP_ENGINES).toHaveLength(12);
    for (const engine of STEP_ENGINES) {
      expect(engine.slots.length).toBeGreaterThan(0);
      expect(engine.slots.length).toBeGreaterThan(0);
      expect(engine.supports(engine.slots[0])).toBe(true);
      expect(engine.supports("arrive" as never)).toBe(engine.slots.includes("arrive"));
    }
  });

  it("only names widgets that really exist in the catalog", () => {
    const ids = allEngineWidgetIds();
    expect(ids.length).toBeGreaterThan(80);
    for (const id of ids) {
      expect(getStepWidget(id), `engine names missing widget "${id}"`).toBeDefined();
      if (!id.startsWith("v2:")) {
        expect(STEP_WIDGETS.some((widget) => widget.id === id)).toBe(true);
      }
    }
  });

  it("produces a complete step for every role it claims", () => {
    for (const engine of STEP_ENGINES) {
      for (const role of engine.slots) {
        const step = engine.generate({
          index: 0,
          total: 4,
          role,
          seconds: 180,
          objective: "Notice one thing.",
          universe: "observation",
          intensity: 3,
          groundingOnly: false,
          avoid: [],
          seed: `${engine.id}-${role}`,
        });
        expect(step.title.length).toBeGreaterThan(0);
        expect(step.script.length).toBeGreaterThanOrEqual(2);
        expect(step.prompt.length).toBeGreaterThan(0);
        expect(step.whyForYou.length).toBeGreaterThan(0);
        expect(step.seconds).toBeGreaterThanOrEqual(30);
        expect(step.widgetId).not.toBe("");
      }
    }
  });

  it("avoids a practice the sitting already used", () => {
    const engine = getEngine("observation");
    const pool = [...engine.widgets];
    const used = [pool[0], pool[1]];
    const step = engine.generate({
      index: 2,
      total: 5,
      role: "explore",
      seconds: 180,
      objective: "Notice.",
      universe: null,
      intensity: 3,
      groundingOnly: false,
      avoid: used,
      seed: "avoid",
    });
    expect(used).not.toContain(step.widgetId);
  });

  it("offers at least one engine per role", () => {
    for (const role of ["arrive", "settle", "explore", "practice", "express", "choose", "integrate"] as const) {
      expect(enginesFor(role).length).toBeGreaterThan(0);
      expect(enginesFor(role, { avoidEngines: ["integration"] }).length).toBeGreaterThan(0);
    }
  });
});

describe("sizeSteps", () => {
  it("honours the mode's own ceiling", () => {
    expect(sizeSteps(["arrive", "explore", "practice", "integrate"], 3, 600, "single")).toBe(1);
    // A long reading is bounded by the mode, not by the arc's template length.
    expect(sizeSteps(["arrive", "explore", "practice", "integrate"], 3, 3600, "sequence")).toBe(7);
    expect(sizeSteps(["arrive", "explore", "practice", "integrate"], 3, 3600, "open")).toBe(12);
  });

  it("grows an arc past its template length when steps were asked for", () => {
    // OBS-001 asks for 9 steps inside 18 minutes; the template has 5 slots.
    expect(sizeSteps(["settle", "explore", "integrate"], 3, 1080, "sequence", 9)).toBe(7);
    expect(sizeSteps(["settle", "explore", "integrate"], 3, 1080, "open", 9)).toBe(9);
  });

  it("respects the time the reader actually offered", () => {
    expect(sizeSteps([...Array(24).keys()].map(() => "explore"), 3, 180, "sequence")).toBeLessThanOrEqual(
      Math.floor(180 / 45),
    );
    expect(sizeSteps([...Array(24).keys()].map(() => "explore"), 3, 120, "sequence")).toBe(2);
  });
});

describe("composeSessionDraft", () => {
  it("builds a whole sitting with real widgets", () => {
    const draft = composeSessionDraft(baseInput);
    expect(draft.steps.length).toBeGreaterThan(1);
    for (const step of draft.steps) {
      expect(getStepWidget(step.widgetId)).toBeDefined();
    }
    expect(draft.steps[0].role === "arrive" || draft.steps[0].role === "settle").toBe(true);
    expect(draft.steps[draft.steps.length - 1].role === "integrate" || draft.steps[draft.steps.length - 1].role === "settle").toBe(true);
  });

  it("is deterministic for the same seed and different for another", () => {
    const a = composeSessionDraft(baseInput);
    const b = composeSessionDraft(baseInput);
    const c = composeSessionDraft({ ...baseInput, seed: "another" });
    expect(b).toEqual(a);
    expect(c).not.toEqual(a);
  });

  it("honours the ±10% time contract across times and modes", () => {
    const cases = many("window", 5, "sequence", 40).concat(
      many("window", 12, "sequence", 20),
      many("window", 30, "open", 20),
      many("window", 3, "sequence", 20),
      many("window", 45, "open", 10),
    );
    for (const draft of cases) {
      const budget = Number.isFinite(draft.totalSeconds) ? draft.totalSeconds : 0;
      expect(draft.steps.length).toBeGreaterThanOrEqual(1);
      expect(budget).toBeGreaterThan(0);
      const result = validateDraft(draft, {
        intent: "quiet the mind",
        gate: "midday",
        minutes: undefined,
        budgetSeconds: draft.totalSeconds,
      });
      expect(result.ok, JSON.stringify(describeDraft(draft))).toBe(true);
    }
  });

  it("produces a valid draft for every budget it is given", () => {
    for (const minutes of [1, 2, 3, 4, 6, 8, 10, 15, 20, 30, 45, 60]) {
      for (const mode of [undefined, "single", "sequence", "open"] as const) {
        for (let i = 0; i < 12; i += 1) {
          const input: SessionInput = {
            intent: "settle my mind",
            gate: "evening",
            minutes,
            mode,
            seed: `budget-${minutes}-${mode}-${i}`,
          };
          const draft = composeSessionDraft(input);
          const result = validateDraft(draft, input);
          expect(result.ok, `${minutes}m ${mode}: ${JSON.stringify(result.issues)}`).toBe(true);
        }
      }
    }
  });

  it("holds a single practice whole when the mode says one", () => {
    const draft = composeSessionDraft({ ...baseInput, mode: "single", minutes: 6 });
    expect(draft.steps).toHaveLength(1);
    expect(validateDraft(draft, { ...baseInput, mode: "single", minutes: 6 }).ok).toBe(true);
  });

  it("grounds only when safety holds the sitting", () => {
    for (const safety of ["hold", "refer", "rest_only"] as const) {
      const draft = composeSessionDraft({ ...baseInput, safety, minutes: 8 });
      expect(draft.groundingOnly).toBe(true);
      for (const step of draft.steps) {
        expect(["mapping", "body", "practice"]).toContain(step.engine);
        expect(["settle", "practice"]).toContain(step.role);
      }
      expect(validateDraft(draft, { ...baseInput, safety, minutes: 8 }).ok).toBe(true);
    }
  });

  it("changes shape with the reader's language", () => {
    const sleep = composeSessionDraft({ ...baseInput, intent: "i cannot sleep", minutes: 10 });
    const repair = composeSessionDraft({ ...baseInput, intent: "we had a fight and i want repair", minutes: 10 });
    expect(sleep.universe).not.toBe(repair.universe);
    expect(sleep.steps.map((s) => s.engine)).not.toEqual(repair.steps.map((s) => s.engine));
  });

  it("uses the library universe when one matched", () => {
    const draft = composeSessionDraft({ ...baseInput, universe: "OBS-004", minutes: 12 });
    expect(draft.universe).toBe("observation");
    const byId = composeSessionDraft({ ...baseInput, universe: "breath", minutes: 12 });
    expect(byId.universe).toBe("breath");
  });

  it("stays valid for every arc, shaped to every size", () => {
    for (const arc of ARCS) {
      for (const size of [3, 5, 8, 12]) {
        const draft = composeSessionDraft({
          intent: arc.objective,
          gate: "morning",
          minutes: Math.max(4, size * 3),
          universe: arc.id,
          seed: `${arc.id}-${size}`,
        });
        const result = validateDraft(draft, { minutes: Math.max(4, size * 3) });
        expect(result.ok, `${arc.id}/${size}: ${JSON.stringify(result.issues)}`).toBe(true);
      }
    }
  });

  it("never runs the same practice twice in a row", () => {
    for (const draft of many("repeat", 25, "open", 30)) {
      for (let i = 1; i < draft.steps.length; i += 1) {
        expect(draft.steps[i].widgetId).not.toBe(draft.steps[i - 1].widgetId);
      }
    }
  });

  it("changes how it works when it gets longer", () => {
    const long = composeSessionDraft({ ...baseInput, minutes: 40, mode: "open", seed: "long" });
    expect(long.steps.length).toBeGreaterThanOrEqual(4);
    expect(new Set(long.steps.map((step) => step.engine)).size).toBeGreaterThanOrEqual(2);
  });

  it("keeps its copy inside the tone rules", () => {
    for (const draft of many("tone", 15, "sequence", 40)) {
      const copy = [draft.title, draft.intro, draft.objective, ...draft.steps.flatMap((s) => [s.title, s.prompt, s.whyForYou, ...s.script])].join(" ");
      expect(copy).not.toMatch(/!|streak|level up|beat your|perfect score|failed/i);
    }
  });
});

describe("validateDraft", () => {
  it("refuses a sitting that does not open or close", () => {
    const draft = composeSessionDraft(baseInput);
    const broken = { ...draft, steps: draft.steps.map((step, i) => ({ ...step, role: i === 0 ? ("explore" as const) : step.role })) };
    const result = validateDraft(broken, baseInput);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "does_not_open")).toBe(true);
  });

  it("refuses an invented widget", () => {
    const draft = composeSessionDraft(baseInput);
    const broken = { ...draft, steps: draft.steps.map((step, i) => (i === 1 ? { ...step, widgetId: "no_such_widget" } : step)) };
    const result = validateDraft(broken, baseInput);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "no_widget")).toBe(true);
  });

  it("refuses a repeated practice", () => {
    const draft = composeSessionDraft(baseInput);
    const broken = { ...draft, steps: draft.steps.map((step, i) => (i === 1 ? { ...step, widgetId: draft.steps[0].widgetId } : step)) };
    expect(validateDraft(broken, baseInput).issues.some((issue) => issue.code === "repeat_widget")).toBe(true);
  });

  it("refuses a sitting that breaks the time contract", () => {
    const draft = composeSessionDraft(baseInput);
    const result = validateDraft({ ...draft, totalSeconds: draft.totalSeconds * 4 }, { ...baseInput, budgetSeconds: 600 });
    expect(result.issues.some((issue) => issue.code === "budget")).toBe(true);
  });

  it("refuses a sitting that repeats one engine for six steps", () => {
    const draft = composeSessionDraft(baseInput);
    const flat = {
      ...draft,
      steps: Array.from({ length: 6 }, (_, i) => ({
        ...draft.steps[Math.min(i, draft.steps.length - 1)],
        engine: draft.steps[0].engine,
        role: draft.steps[0].role,
        widgetId: draft.steps[0].widgetId,
      })),
    };
    const result = validateDraft(flat, { ...baseInput, minutes: 30 });
    expect(result.issues.some((issue) => issue.code === "no_engine_variety" || issue.code === "does_not_close")).toBe(true);
  });

  it("refuses an empty sitting", () => {
    const draft = composeSessionDraft(baseInput);
    expect(validateDraft({ ...draft, steps: [] }, baseInput).ok).toBe(false);
    expect(validateDraft(null, baseInput).ok).toBe(false);
  });
});

describe("a can't-sleep sitting ends in rest, and never holds the breath", () => {
  it("closes on a settle step, never an integration step, at any length", () => {
    for (let i = 0; i < 30; i += 1) {
      for (const steps of [2, 4]) {
        const draft = composeSessionDraft({ ...baseInput, steps, seed: `sleep-${i}` });
        const last = draft.steps[draft.steps.length - 1];
        expect(last.role).toBe("settle");
        expect(last.engine).not.toBe("integration");
      }
    }
  });

  it("contains no breath-hold widget on the sleep arc", () => {
    for (let i = 0; i < 30; i += 1) {
      const draft = composeSessionDraft({ ...baseInput, seed: `sleep-hold-${i}`, minutes: 12 });
      for (const step of draft.steps) {
        expect(getStepWidget(step.widgetId)?.engine).not.toBe("breath_hold");
      }
    }
  });

  it("contains no breath-hold widget under a safety hold either", () => {
    for (let i = 0; i < 30; i += 1) {
      const draft = composeSessionDraft({ ...baseInput, safety: "hold", seed: `hold-${i}` });
      expect(draft.groundingOnly).toBe(true);
      for (const step of draft.steps) {
        expect(getStepWidget(step.widgetId)?.engine).not.toBe("breath_hold");
      }
    }
  });
});

describe("the framework's engine preferences reach the arc", () => {
  it("maps preferred widget engines onto composition engines, per phase", () => {
    const arc = arcForInput({
      framework: "evening_unwind",
      phases: ["Arrive", "Unload the day", "Settle", "Seal"],
      engines: ["movement", "breath", "sleep", "observation"],
    });
    expect(arc.engines).toEqual(["body", "practice", "body", "observation"]);
  });

  it("a framework with no engine preferences still builds", () => {
    const arc = arcForInput({
      framework: "evening_unwind",
      phases: ["Arrive", "Unload the day", "Settle", "Seal"],
    });
    expect(arc.engines).toEqual([null, null, null, null]);
    const draft = composeSessionDraft({
      framework: "evening_unwind",
      phases: ["Arrive", "Unload the day", "Settle", "Seal"],
      minutes: 10,
      seed: "fw-no-engines",
    });
    expect(draft.steps.length).toBeGreaterThanOrEqual(1);
  });
});