import { describe, expect, it } from "vitest";
import {
  WIDGET_SPEC_CONTRACT,
  parseWidgetSpec,
  specAuthoredSeconds,
  specSummary,
  type WidgetSpec,
} from "@/lib/session-shell/widgets/spec";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import type { SessionStep, StepKind } from "@/lib/session-shell/types";

const good: WidgetSpec = {
  version: 1,
  title: "Taste one thing",
  subtitle: "A single ordinary sip",
  seconds: 120,
  intensity: 2,
  blocks: [
    { type: "heading", text: "Taste, slowly" },
    { type: "paragraph", text: "Bring one small sip or piece to your mouth." },
    { type: "timer", seconds: 60, prompt: "Notice flavour, texture, temperature." },
    {
      type: "choice",
      prompt: "What was most vivid?",
      options: [
        { id: "taste", label: "Taste" },
        { id: "texture", label: "Texture" },
        { id: "temperature", label: "Temperature" },
      ],
    },
    { type: "input", inputType: "textarea", prompt: "One line you want to keep.", minChars: 10 },
  ],
  safety: "Stop if swallowing is uncomfortable.",
};

describe("widget spec contract", () => {
  it("parses a complete AI composition", () => {
    const parsed = parseWidgetSpec(good);
    expect(parsed?.title).toBe("Taste one thing");
    expect(parsed?.blocks).toHaveLength(5);
    expect(specAuthoredSeconds(parsed!)).toBe(60);
    expect(specSummary(parsed!)).toBe("A single ordinary sip");
  });

  it("uses the title when there is no subtitle or paragraph", () => {
    expect(specSummary({ ...good, subtitle: undefined, blocks: [{ type: "heading", text: "Hi" }] })).toBe("Taste one thing");
  });

  it("rejects malformed generations instead of rendering a broken screen", () => {
    expect(parseWidgetSpec(null)).toBeNull();
    expect(parseWidgetSpec({})).toBeNull();
    expect(parseWidgetSpec({ ...good, version: 2 })).toBeNull();
    expect(parseWidgetSpec({ ...good, seconds: 5 })).toBeNull();
    expect(parseWidgetSpec({ ...good, blocks: [] })).toBeNull();
    expect(
      parseWidgetSpec({
        ...good,
        blocks: Array.from({ length: 25 }, () => ({ type: "heading", text: "Too many" })),
      }),
    ).toBeNull();
    expect(
      parseWidgetSpec({ ...good, blocks: [{ type: "breath", pattern: "wim-hof", seconds: 60 }] }),
    ).toBeNull();
    expect(
      parseWidgetSpec({
        ...good,
        blocks: [{ type: "scale", prompt: "Rate", min: 0, max: 0 }],
      }),
    ).toBeNull();
  });

  it("keeps the composer contract aligned with the validator", () => {
    for (const token of ["paragraph", "timer", "breath", "input", "choice", "scale", "safety"]) {
      expect(WIDGET_SPEC_CONTRACT).toContain(token);
    }
    expect(WIDGET_SPEC_CONTRACT).toContain("No exclamation marks");
  });

  it("parses the four new mechanics", () => {
    const parsed = parseWidgetSpec({
      version: 1,
      title: "Four mechanics",
      seconds: 300,
      blocks: [
        { type: "voice", prompt: "Say what is true.", seconds: 60, placeholder: "Speak or type." },
        { type: "draw", prompt: "Sketch where it lives.", seconds: 90 },
        { type: "constellation", prompt: "Place your people.", people: ["A", "B", "C"] },
        { type: "timeline", prompt: "Rate the week.", days: 7, labels: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
      ],
    });
    expect(parsed?.blocks).toHaveLength(4);
  });

  it("rejects malformed new mechanics", () => {
    expect(
      parseWidgetSpec({ ...good, blocks: [{ type: "constellation", prompt: "P", people: ["only one"] }] }),
    ).toBeNull();
    expect(parseWidgetSpec({ ...good, blocks: [{ type: "timeline", prompt: "P", days: 20 }] })).toBeNull();
    expect(parseWidgetSpec({ ...good, blocks: [{ type: "voice", prompt: "" }] })).toBeNull();
  });
});

describe("AI-composed steps resolve without new components", () => {
  it("routes params.widgetSpec to the universal custom engine", () => {
    const step: SessionStep = {
      kind: "practice",
      title: "Taste one thing",
      est_minutes: 2,
      params: { family: "body", widgetSpec: good },
    };
    const resolved = resolveStepWidget(step);
    expect(resolved?.definition.engine).toBe("custom");
    expect(resolved?.definition.id).toBe("custom_spec");
    expect(resolved?.definition.label).toBe("Taste one thing");
    expect(resolved?.definition.durationSeconds).toBe(120);
    expect(resolved?.definition.intensity).toBe(2);
    expect(resolved?.definition.note).toBe(good.safety);
    expect(resolved?.source).toBe("explicit");
  });

  it("falls back to a curated widget when the spec is invalid", () => {
    const step: SessionStep = {
      kind: "practice",
      title: "Taste",
      est_minutes: 2,
      params: { family: "sound", widgetSpec: { version: 99, blocks: [] } },
    };
    const resolved = resolveStepWidget(step);
    expect(resolved?.definition.engine).not.toBe("custom");
    expect(resolved?.definition.id).toBe("session_reflection_choice");
    expect(resolved?.source).not.toBe("explicit");
  });

  it("supports any number of steps: a 250-step sitting resolves end to end", () => {
    const kinds: StepKind[] = [
      "wisdom-read", "breathwork", "journal", "micro-act", "reflection", "movement",
      "sound_bath", "mantra", "contemplation", "gratitude", "plan", "noticing",
    ];
    const steps: SessionStep[] = Array.from({ length: 250 }, (_, index) => ({
      kind: kinds[index % kinds.length],
      title: `Step ${index + 1}`,
      est_minutes: 1 + (index % 5),
      params: index % 17 === 0 ? { widgetSpec: good } : {},
    }));

    const resolved = steps.map((step) => resolveStepWidget(step));
    expect(resolved).toHaveLength(250);
    expect(resolved.every(Boolean), "every step resolves").toBe(true);
    expect(resolved.filter((r) => r?.definition.engine === "custom")).toHaveLength(15);
  });
});