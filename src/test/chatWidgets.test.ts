import { describe, expect, it } from "vitest";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import type { SessionStep } from "@/lib/session-shell/types";

// The curated catalog (authoredCatalog) is the live set: 300 practices, every
// one on a bounded engine. The chat engine is still implemented in
// `StepWidget` but no curated row advertises it, so sessions no longer lose
// their place in a long dialogue mid-practice.
const chatWidgets = STEP_WIDGETS.filter((widget) => widget.engine === "chat");

describe("chat widgets", () => {
  it("are not advertised by the curated catalog", () => {
    expect(chatWidgets).toEqual([]);
  });

  it("resolves an unknown chat id to a curated widget rather than a dead screen", () => {
    const resolved = resolveStepWidget({
      kind: "practice",
      title: "Notice",
      est_minutes: 5,
      params: { widgetId: "notice_dialogue" },
    } satisfies SessionStep);
    expect(resolved?.definition.id).toBe("open_observation_attention");
    expect(resolved?.source).toBe("explicit");
  });

  it("still carries step questions into the engine config", () => {
    const writing = resolveStepWidget({
      kind: "free_write",
      title: "Write",
      est_minutes: 5,
      params: {
        widgetId: "write_three_beats",
        questions: ["What happened", "What you felt"],
        minChars: 40,
      },
    } satisfies SessionStep);
    expect(writing?.overrides.prompts).toEqual(["What happened", "What you felt"]);
    expect(writing?.overrides.minChars).toBe(40);

    const reflection = resolveStepWidget({
      kind: "reflection",
      title: "Reflect",
      est_minutes: 5,
      params: {
        widgetId: "integration_pattern",
        questions: ["What did you notice?", "Where have you seen it before?"],
      },
    } satisfies SessionStep);
    expect(reflection?.overrides.guidedQuestions).toEqual(["What did you notice?", "Where have you seen it before?"]);
  });
});