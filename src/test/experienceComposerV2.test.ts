import { describe, expect, it } from "vitest";
import { composeSession } from "@/lib/session-shell/experience/composer/compose";
import { scoreFramework } from "@/lib/session-shell/experience/composer/scoring";
import { resolveUniqueWidget } from "@/lib/session-shell/experience/composer/widgetResolver";
import type { CinematicFramework, ComposeContext, StepTemplate } from "@/lib/session-shell/experience/types";

function framework(id: string, steps: StepTemplate[]): CinematicFramework {
  return {
    id,
    name: id,
    sessionTitles: [`${id} title`],
    fits: ["steady"],
    slots: ["morning", "day", "evening", "night"],
    hue: 40,
    transition: "morph",
    steps,
  };
}

function context(overrides: Partial<ComposeContext> = {}): ComposeContext {
  return {
    now: new Date(2027, 0, 1, 9, 0, 0),
    slot: "morning",
    mood: null,
    minutesAvailable: 10,
    recent: [],
    excludedFrameworkIds: [],
    availableWidgetIds: ["meditation_timer", "open_awareness", "breath_orb", "self_inquiry"],
    ...overrides,
  };
}

const STILL: StepTemplate = { kind: "stillness", beat: "arrive", minutes: 2, title: "Still", line: "Sit." };
const BREATH: StepTemplate = { kind: "breath", beat: "peak", minutes: 2, title: "Breathe", line: "Softly." };

describe("composer 2.0", () => {
  it("never places the same widget twice in one session", () => {
    const fw = framework("double-still", [STILL, { ...STILL, title: "Still again" }]);
    const session = composeSession(context({ minutesAvailable: 10 }), [fw]);
    expect(session).toBeTruthy();
    const ids = session!.steps.map((step) => step.widgetId);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });

  it("resolveUniqueWidget returns the next free candidate and null when exhausted", () => {
    const available = ["meditation_timer", "open_awareness"];
    const used = new Set<string>(["meditation_timer"]);
    expect(resolveUniqueWidget(STILL, available, used)).toBe("open_awareness");
    used.add("open_awareness");
    expect(resolveUniqueWidget(STILL, available, used)).toBeNull();
  });

  it("adds a mood-trend reason when this framework steadied the user before", () => {
    const fw = framework("trend", [BREATH]);
    const lastWeek = new Date(2026, 11, 25, 9).toISOString();
    const result = scoreFramework(
      fw,
      context({
        recent: [
          {
            frameworkId: "trend",
            completedAt: lastWeek,
            completedSteps: 1,
            totalSteps: 1,
            skippedKinds: [],
            completedKinds: ["breath"],
            moodBefore: "tired",
            moodAfter: "steady",
          },
        ],
      }),
      2,
    );
    expect(result.reasons).toContain("has steadied you before");
  });

  it("drops the recency reason when the framework is in the last three", () => {
    const fw = framework("recent", [BREATH]);
    const recent = [
      { frameworkId: "other", completedAt: new Date(2027, 0, 1, 8).toISOString(), completedSteps: 1, totalSteps: 1, skippedKinds: [] },
      { frameworkId: "recent", completedAt: new Date(2026, 12, 31, 8).toISOString(), completedSteps: 1, totalSteps: 1, skippedKinds: [] },
    ];
    const result = scoreFramework(fw, context({ recent }), 2);
    expect(result.reasons).not.toContain("different from your recent sessions");
  });

  it("penalises repeating last session's main kind", () => {
    const fw = framework("kind", [BREATH]);
    const baseRecent = {
      frameworkId: "other",
      completedAt: new Date(2027, 0, 1, 8).toISOString(),
      completedSteps: 1,
      totalSteps: 1,
      skippedKinds: [] as [],
    };
    const fresh = scoreFramework(fw, context({ recent: [{ ...baseRecent, completedKinds: [] }] }), 7);
    const repeat = scoreFramework(fw, context({ recent: [{ ...baseRecent, completedKinds: ["breath"] }] }), 7);
    // Trains-kind (+2) no longer applies and kind-repeat (-1) applies.
    expect(repeat.score).toBeLessThan(fresh.score);
  });

  it("penalises a session that fills under 60% of available time", () => {
    const fw = framework("short", [BREATH]);
    const short = scoreFramework(fw, context({ minutesAvailable: 10 }), 2);
    const full = scoreFramework(fw, context({ minutesAvailable: 10 }), 10);
    expect(short.score).toBeLessThan(full.score);
  });
});
