import { describe, expect, it } from "vitest";
import { getStepWidget, STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import type { SessionStep } from "@/lib/session-shell/types";

const chatWidgets = STEP_WIDGETS.filter((widget) => widget.engine === "chat");

function step(widgetId: string): SessionStep {
  return {
    kind: "practice",
    title: "Chat practice",
    est_minutes: 5,
    params: { widgetId },
  };
}

describe("chat widget catalog", () => {
  it("ships the chat observation set", () => {
    expect(chatWidgets.length).toBeGreaterThanOrEqual(30);
  });

  it("gives every chat widget a focus line and at least one probe", () => {
    for (const widget of chatWidgets) {
      expect(getStepWidget(widget.id)).toBeDefined();
      expect(typeof widget.config.opener).toBe("string");
      expect(Array.isArray(widget.config.probes)).toBe(true);
      expect((widget.config.probes as unknown[]).length).toBeGreaterThan(0);
    }
  });

  it("resolves every chat widget by explicit id", () => {
    for (const widget of chatWidgets) {
      const resolved = resolveStepWidget(step(widget.id));
      expect(resolved?.definition.id).toBe(widget.id);
      expect(resolved?.definition.engine).toBe("chat");
      expect(resolved?.source).toBe("explicit");
    }
  });

  it("carries step questions into chat probes when the step overrides them", () => {
    const resolved = resolveStepWidget({
      kind: "practice",
      title: "Notice",
      est_minutes: 5,
      params: {
        widgetId: "notice_dialogue",
        questions: ["What arrived first?", "What left last?"],
        maxTurns: 3,
      },
    });
    expect(resolved?.overrides.probes).toEqual(["What arrived first?", "What left last?"]);
    expect(resolved?.overrides.maxTurns).toBe(3);
  });
});
