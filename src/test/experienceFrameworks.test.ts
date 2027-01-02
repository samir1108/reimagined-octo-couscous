import { describe, expect, it } from "vitest";
import {
  CINEMATIC_FRAMEWORKS,
  validateFramework,
  validateFrameworkRegistry,
} from "@/lib/session-shell/experience/frameworks";
import { composeSession } from "@/lib/session-shell/experience/composer/compose";
import { buildComposeContext } from "@/lib/session-shell/experience/composer/context";
import type { CinematicFramework } from "@/lib/session-shell/experience/types";

const AVAILABLE = [
  "breath_orb",
  "meditation_timer",
  "body_scan",
  "self_inquiry",
  "free_write",
  "if_then_plan",
  "asana_flow",
];

describe("cinematic framework library", () => {
  it("ships ten valid frameworks in registry order", () => {
    expect(CINEMATIC_FRAMEWORKS.map((f) => f.id)).toEqual([
      "seed",
      "threshold",
      "mirror",
      "river",
      "descent",
      "night",
      "fire",
      "mountain",
      "void",
      "mandala",
    ]);
    const result = validateFrameworkRegistry();
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("marks mandala's body and closing stillness as optional", () => {
    const mandala = CINEMATIC_FRAMEWORKS.find((f) => f.id === "mandala")!;
    expect(mandala.steps[2].optional).toBe(true);
    expect(mandala.steps[4].optional).toBe(true);
    expect(mandala.steps.filter((s) => !s.optional).map((s) => s.kind)).toEqual([
      "stillness",
      "breath",
      "inquiry",
      "intention",
    ]);
  });

  it("rejects malformed frameworks", () => {
    const bad: CinematicFramework = {
      id: "",
      name: "",
      sessionTitles: [],
      fits: ["unknown" as never],
      slots: [],
      hue: 900,
      transition: "nope" as never,
      steps: [{ kind: "dance" as never, beat: "arrive", minutes: 0, title: "", line: "" }],
    };
    const result = validateFramework(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(3);
  });

  it("flags duplicate ids in the registry", () => {
    const duplicate = [...CINEMATIC_FRAMEWORKS, CINEMATIC_FRAMEWORKS[0]];
    const result = validateFrameworkRegistry(duplicate);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("duplicate"))).toBe(true);
  });

  it("produces a session for every time choice", () => {
    for (const minutes of [2, 7, 12, 20]) {
      const ctx = buildComposeContext({
        now: new Date(2027, 0, 1, 9, 0),
        mood: "steady",
        minutesAvailable: minutes,
        availableWidgetIds: AVAILABLE,
      });
      const session = composeSession(ctx, CINEMATIC_FRAMEWORKS);
      expect(session).toBeTruthy();
      expect(session!.steps.length).toBeGreaterThan(0);
      expect(session!.steps.every((step) => AVAILABLE.includes(step.widgetId))).toBe(true);
    }
  });

  it("never exceeds the time budget for any framework", () => {
    for (const fw of CINEMATIC_FRAMEWORKS) {
      const required = fw.steps.filter((s) => !s.optional).reduce((sum, s) => sum + s.minutes, 0);
      expect(required).toBeGreaterThan(0);
      const ctx = buildComposeContext({
        minutesAvailable: required,
        availableWidgetIds: AVAILABLE,
      });
      const session = composeSession(ctx, CINEMATIC_FRAMEWORKS, {
        resolveWidget: (step) => step.widgetId ?? AVAILABLE[0],
      });
      if (session?.frameworkId === fw.id) {
        expect(session.totalMinutes).toBeLessThanOrEqual(required);
      }
    }
  });
});
