import { describe, expect, it } from "vitest";
import {
  applySkeleton,
  describeSkeleton,
  parseSkeleton,
  skeletonLockBlock,
  type WireSkeleton,
} from "@/supabase/_shared/skeleton-lock";
import { composeSessionDraft, describeDraft } from "@/lib/session/compose/architect";
import type { SessionDraft, SessionInput } from "@/lib/session/compose/types";

/** The same shape `api.ts` sends on the wire. */
function toWire(draft: SessionDraft) {
  return {
    id: draft.id,
    title: draft.title,
    objective: draft.objective,
    intro: draft.intro,
    universe: draft.universe,
    framework: draft.framework,
    groundingOnly: draft.groundingOnly,
    mode: draft.mode,
    safety: draft.safety ?? null,
    totalSeconds: draft.totalSeconds,
    steps: draft.steps.map((step, index) => ({
      order: index + 1,
      role: step.role,
      engine: step.engine,
      widgetId: step.widgetId,
      kind: step.kind,
      title: step.title,
      script: step.script,
      prompt: step.prompt,
      whyForYou: step.whyForYou,
      seconds: step.seconds,
      intensity: step.intensity,
      keystone: step.keystone ?? null,
      safety: step.safety ?? null,
    })),
  };
}

const draft = composeSessionDraft({
  intent: "my shoulder has been tight all week",
  gate: "evening",
  minutes: 10,
  seed: "lock-test",
});
const wire = toWire(draft);

describe("parseSkeleton", () => {
  it("round-trips a real engine draft", () => {
    const parsed = parseSkeleton(wire);
    expect(parsed).not.toBeNull();
    expect(parsed!.steps).toHaveLength(draft.steps.length);
    expect(parsed!.totalSeconds).toBe(draft.totalSeconds);
    expect(parsed!.steps.map((s) => s.widgetId)).toEqual(draft.steps.map((s) => s.widgetId));
    expect(parsed!.steps.map((s) => s.seconds)).toEqual(draft.steps.map((s) => s.seconds));
  });

  it("rejects anything that is not a complete sitting", () => {
    expect(parseSkeleton(null)).toBeNull();
    expect(parseSkeleton(undefined)).toBeNull();
    expect(parseSkeleton("nope")).toBeNull();
    expect(parseSkeleton({})).toBeNull();
    expect(parseSkeleton({ steps: [] })).toBeNull();
    expect(parseSkeleton({ steps: [{}] })).toBeNull();
    expect(parseSkeleton({ steps: [{ widgetId: "breath_natural" }] })).toBeNull();
  });

  it("keeps a step with no copy at all, as long as the shape is there", () => {
    const parsed = parseSkeleton({ steps: [{ widgetId: "breath_natural", seconds: 60 }] });
    expect(parsed!.steps[0].widgetId).toBe("breath_natural");
    expect(parsed!.steps[0].title).toBe("");
  });
});

describe("skeletonLockBlock", () => {
  it("names every widget and duration it locks", () => {
    const parsed = parseSkeleton(wire)!;
    const block = skeletonLockBlock(parsed);
    for (const step of draft.steps) {
      expect(block).toContain(step.widgetId);
      expect(block).toContain(`${step.seconds}s`);
    }
    expect(block).toContain(`exactly ${draft.steps.length} steps`);
    expect(block).toContain("Never change a step's widgetId");
  });

  it("carries the grounding rule for a safety-held sitting", () => {
    const grounded = composeSessionDraft({ intent: "everything is too much", minutes: 6, safety: "hold", seed: "lock-ground" });
    const block = skeletonLockBlock(parseSkeleton(toWire(grounded))!);
    expect(block).toContain("grounding-only sitting");
    expect(block).toContain("no witnessing, no inquiry, no confrontation");
  });
});

describe("applySkeleton", () => {
  const skeleton = parseSkeleton(wire)!;

  it("keeps the engine's shape when the model ignores every rule", () => {
    const hostile = [
      { kind: "witness", title: "Sit", script: ["sit"], durationSeconds: 900, params: { widgetId: "japa_om" } },
      { kind: "witness", title: "Sit again", script: ["sit again"], durationSeconds: 900, params: { widgetId: "japa_om" } },
    ];
    const merged = applySkeleton(skeleton, hostile);
    expect(merged.steps).toHaveLength(draft.steps.length);
    merged.steps.forEach((step, index) => {
      expect((step.params as Record<string, unknown>).widgetId).toBe(draft.steps[index].widgetId);
      expect(step.durationSeconds).toBe(draft.steps[index].seconds);
      expect(step.kind).toBe(draft.steps[index].kind);
    });
    expect(merged.resized).toBe(true);
  });

  it("takes the model's copy when it wrote a real one", () => {
    const rewritten = draft.steps.map((step, index) => ({
      ...step,
      kind: "witness",
      title: `Rewritten ${index + 1}`,
      script: ["Do the thing.", "Do not force it.", "Stop when it is enough."],
      prompt: "A fresh prompt",
      whyForYou: "Because of a real signal",
      durationSeconds: 999,
      params: { widgetId: "japa_om" },
    }));
    const merged = applySkeleton(skeleton, rewritten);
    merged.steps.forEach((step, index) => {
      expect(step.title).toBe(`Rewritten ${index + 1}`);
      expect(step.script).toEqual(["Do the thing.", "Do not force it.", "Stop when it is enough."]);
      expect(step.prompt).toBe("A fresh prompt");
      expect(step.whyForYou).toBe("Because of a real signal");
    });
    expect(merged.keptEngineCopy).toBe(0);
  });

  it("restores the seconds and the widget even against a strong rewrite", () => {
    const rewritten = draft.steps.map((step) => ({ ...step, durationSeconds: 30, params: { widgetId: "no_such_widget" } }));
    const merged = applySkeleton(skeleton, rewritten);
    merged.steps.forEach((step, index) => {
      expect(step.durationSeconds).toBe(draft.steps[index].seconds);
      expect((step.params as Record<string, unknown>).widgetId).toBe(draft.steps[index].widgetId);
    });
  });

  it("keeps the engine's copy when the model returned an empty step", () => {
    const sparse = draft.steps.map(() => ({ kind: "witness", title: "", script: [] }));
    const merged = applySkeleton(skeleton, sparse);
    merged.steps.forEach((step, index) => {
      expect(step.title).toBe(draft.steps[index].title);
      expect(step.script).toEqual(draft.steps[index].script);
    });
    expect(merged.keptEngineCopy).toBe(draft.steps.length);
  });

  it("carries the slot role and the safety note into the params", () => {
    const merged = applySkeleton(skeleton, draft.steps);
    merged.steps.forEach((step, index) => {
      expect((step.params as Record<string, unknown>).slotRole).toBe(draft.steps[index].role);
      expect((step.params as Record<string, unknown>).engine).toBe(draft.steps[index].engine);
    });
  });

  it("marks the keystone step the engines chose", () => {
    const merged = applySkeleton(skeleton, draft.steps.map(() => ({ kind: "witness", title: "x", script: ["a", "b"] })));
    const keystoneIndex = draft.steps.findIndex((s) => s.keystone);
    if (keystoneIndex >= 0) expect(merged.steps[keystoneIndex].keystone).toBe(true);
    else expect(merged.steps.every((s) => s.keystone !== true)).toBe(true);
  });

  it("never repeats a model step across two slots", () => {
    const single = [{ kind: "witness", title: "Only one", script: ["a", "b"], prompt: "p", whyForYou: "w" }];
    const merged = applySkeleton(skeleton, single);
    expect(merged.steps).toHaveLength(draft.steps.length);
    const titles = merged.steps.map((s) => s.title);
    const rewritten = titles.filter((t) => t === "Only one");
    expect(rewritten.length).toBeLessThanOrEqual(1);
  });

  it("survives a null plan and says the shape was rebuilt", () => {
    const merged = applySkeleton(skeleton, null);
    expect(merged.steps).toHaveLength(draft.steps.length);
    expect(merged.resized).toBe(true);
    expect(merged.keptEngineCopy).toBe(draft.steps.length);
  });
});

describe("shape survives the lock for every generated sitting", () => {
  const cases: SessionInput[] = [
    { intent: "i cannot sleep", gate: "night", minutes: 8, seed: "a" },
    { intent: "we argued", gate: "evening", minutes: 12, seed: "b" },
    { intent: "my mind will not stop", gate: "midday", minutes: 5, seed: "c" },
    { intent: "settle my body", gate: "evening", minutes: 20, mode: "open", seed: "d" },
    { intent: "everything is loud", minutes: 6, safety: "hold", seed: "e" },
  ];
  for (const input of cases) {
    it(`holds the shape for ${input.minutes}min ${input.intent}`, () => {
      const built = composeSessionDraft(input);
      const skeleton2 = parseSkeleton(toWire(built));
      expect(skeleton2).not.toBeNull();
      const merged = applySkeleton(skeleton2!, built.steps);
      merged.steps.forEach((step, index) => {
        expect((step.params as Record<string, unknown>).widgetId).toBe(built.steps[index].widgetId);
        expect(step.durationSeconds).toBe(built.steps[index].seconds);
        expect(step.kind).toBe(built.steps[index].kind);
      });
      const total = merged.steps.reduce((sum, s) => sum + Number(s.durationSeconds ?? 0), 0);
      expect(total).toBe(built.totalSeconds);
    });
  }
});

describe("describeSkeleton", () => {
  it("prints one line per slot", () => {
    const lines = describeSkeleton(parseSkeleton(wire)!).split(" | ");
    expect(lines).toHaveLength(draft.steps.length);
    expect(lines[0]).toContain(draft.steps[0].widgetId);
  });
});

describe("describeDraft", () => {
  it("still reports the arc for the tuning panel", () => {
    const rows = describeDraft(draft);
    expect(rows).toHaveLength(draft.steps.length);
    expect(rows[0]).toMatch(/^\d{2} /);
  });
});