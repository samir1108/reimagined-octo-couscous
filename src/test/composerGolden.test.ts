import { describe, expect, it } from "vitest";
import { composeSessionDraft } from "@/lib/session/compose/architect";

/**
 * Golden fixtures for the single client composer. If a change to arcs, engines,
 * selection or the validator alters an accepted shape, these fail — not to
 * forbid evolution, but to force an explicit update of what "the sitting" is.
 */
const CASES = [
  {
    input: {
      intent: "settle my mind",
      gate: "morning",
      energy: "medium",
      minutes: 10,
      mode: "sequence" as const,
      safety: null,
      seed: "golden-1",
    },
    expected: {
      totalSeconds: 540,
      groundingOnly: false,
      steps: [
        { widgetId: "v2:attention_101", engine: "integration", seconds: 135, role: "arrive" },
        { widgetId: "v2:attention_115", engine: "observation", seconds: 225, role: "explore" },
        { widgetId: "v2:attention_193", engine: "integration", seconds: 180, role: "integrate" },
      ],
    },
  },
  {
    input: {
      intent: "anxious and overwhelmed",
      gate: "evening",
      energy: "low",
      minutes: 20,
      mode: "open" as const,
      safety: null,
      seed: "golden-2",
    },
    expected: {
      totalSeconds: 1275,
      groundingOnly: false,
      steps: [
        { widgetId: "v2:breath_125", engine: "practice", seconds: 240, role: "settle" },
        { widgetId: "v2:body_117", engine: "observation", seconds: 420, role: "practice" },
        { widgetId: "v2:witness_protocol", engine: "inquiry", seconds: 360, role: "practice" },
        { widgetId: "v2:breath_149", engine: "integration", seconds: 255, role: "integrate" },
      ],
    },
  },
  {
    input: {
      intent: "grateful today",
      gate: "night",
      energy: "high",
      minutes: 5,
      mode: "single" as const,
      safety: "hold",
      seed: "golden-3",
    },
    expected: {
      totalSeconds: 300,
      groundingOnly: true,
      steps: [{ widgetId: "v2:body_157", engine: "practice", seconds: 300, role: "settle" }],
    },
  },
];

describe("composer golden fixtures", () => {
  for (const testCase of CASES) {
    it(`matches golden shape for ${testCase.input.seed}`, () => {
      const draft = composeSessionDraft(testCase.input as never);
      expect(draft.totalSeconds).toBe(testCase.expected.totalSeconds);
      expect(draft.groundingOnly).toBe(testCase.expected.groundingOnly);
      expect(
        draft.steps.map((s) => ({ widgetId: s.widgetId, engine: s.engine, seconds: s.seconds, role: s.role })),
      ).toEqual(testCase.expected.steps);
    });
  }
});
