import { describe, expect, it } from "vitest";
import { buildComposeContext, slotForDate } from "@/lib/session-shell/experience/composer/context";
import { COMPOSER_WEIGHTS, scoreFramework } from "@/lib/session-shell/experience/composer/scoring";
import { COMPOSER_VERSION, composeSession } from "@/lib/session-shell/experience/composer/compose";
import type {
  CinematicFramework,
  ComposeContext,
  RecentSession,
  StepTemplate,
} from "@/lib/session-shell/experience/types";

function framework(id: string, overrides: Partial<CinematicFramework> = {}): CinematicFramework {
  return {
    id,
    name: id,
    sessionTitles: [`${id} title`],
    fits: ["steady"],
    slots: ["morning", "day", "evening", "night"],
    hue: 40,
    transition: "morph",
    steps: [
      { kind: "breath", beat: "peak", minutes: 2, title: "Breath", line: "Breathe.", widgetId: "breath_orb" },
    ],
    ...overrides,
  };
}

function context(overrides: Partial<ComposeContext> = {}): ComposeContext {
  return {
    now: new Date(2027, 0, 1, 9, 0, 0),
    slot: "morning",
    mood: null,
    minutesAvailable: 7,
    recent: [],
    excludedFrameworkIds: [],
    availableWidgetIds: ["breath_orb", "meditation_timer", "body_scan", "self_inquiry", "free_write", "meditation_timer", "asana_flow"],
    ...overrides,
  };
}

function recent(overrides: Partial<RecentSession> = {}): RecentSession {
  return {
    frameworkId: "other",
    completedAt: new Date(2027, 0, 1, 8, 0, 0).toISOString(),
    completedSteps: 1,
    totalSteps: 2,
    skippedKinds: [],
    completedKinds: [],
    ...overrides,
  };
}

describe("composer context", () => {
  it("derives the time slot from the local hour", () => {
    expect(slotForDate(new Date(2027, 0, 1, 5, 0))).toBe("morning");
    expect(slotForDate(new Date(2027, 0, 1, 10, 59))).toBe("morning");
    expect(slotForDate(new Date(2027, 0, 1, 11, 0))).toBe("day");
    expect(slotForDate(new Date(2027, 0, 1, 16, 59))).toBe("day");
    expect(slotForDate(new Date(2027, 0, 1, 17, 0))).toBe("evening");
    expect(slotForDate(new Date(2027, 0, 1, 20, 59))).toBe("evening");
    expect(slotForDate(new Date(2027, 0, 1, 21, 0))).toBe("night");
    expect(slotForDate(new Date(2027, 0, 1, 4, 59))).toBe("night");
  });

  it("builds context with defaults and keeps missing signals empty", () => {
    const ctx = buildComposeContext({ now: new Date(2027, 0, 1, 12, 0), availableWidgetIds: [] });
    expect(ctx.slot).toBe("day");
    expect(ctx.minutesAvailable).toBe(7);
    expect(ctx.mood).toBeNull();
    expect(ctx.recent).toEqual([]);
  });
});

describe("scoring", () => {
  it("adds the stated points for each positive signal", () => {
    const fw = framework("mirror", { fits: ["stuck"] });
    const result = scoreFramework(fw, context({ mood: "stuck", slot: "morning" }), 7);
    // mood 4 + slot 3 + notRecent 2 + trainsKind 2 + full time 1
    expect(result.score).toBe(
      COMPOSER_WEIGHTS.moodFit + COMPOSER_WEIGHTS.slotFit + COMPOSER_WEIGHTS.notRecent + COMPOSER_WEIGHTS.trainsKind + 1,
    );
    expect(result.reasons).toContain("fits feeling stuck");
    expect(result.reasons).toContain("suits your morning");
    expect(result.reasons).toContain("different from your recent sessions");
    expect(result.reasons.length).toBeLessThanOrEqual(3);
  });

  it("only shows reasons for signals that actually added points", () => {
    const fw = framework("mirror", { slots: ["evening"], fits: ["steady"] });
    const ctx = context({
      mood: null,
      slot: "morning",
      recent: [recent({ frameworkId: "mirror", completedAt: new Date(2027, 0, 1, 8).toISOString() })],
    });
    const result = scoreFramework(fw, ctx, 7);
    expect(result.reasons).not.toContain("fits feeling");
    expect(result.reasons).not.toContain("suits your morning");
    expect(result.reasons).not.toContain("different from your recent sessions");
  });

  it("penalises the same framework as last time and a mostly skipped session", () => {
    const fw = framework("mirror");
    const fresh = scoreFramework(fw, context(), 2);
    const repeat = scoreFramework(
      fw,
      context({
        recent: [recent({ frameworkId: "mirror", completedSteps: 0, totalSteps: 2 })],
      }),
      2,
    );
    expect(repeat.score).toBe(
      fresh.score +
        COMPOSER_WEIGHTS.sameAsLast +
        COMPOSER_WEIGHTS.mostlySkippedLast -
        COMPOSER_WEIGHTS.notRecent,
    );
  });

  it("counts a step kind as returning when it was not completed in the last 7 days", () => {
    const fw = framework("mirror", {
      steps: [{ kind: "inquiry", beat: "peak", minutes: 2, title: "Q", line: "Why?", widgetId: "self_inquiry" }],
    });
    const old = new Date(2027, 0, 1, 9).getTime() - 8 * 24 * 60 * 60 * 1000;
    const result = scoreFramework(
      fw,
      context({
        recent: [recent({ completedAt: new Date(old).toISOString(), completedKinds: ["inquiry"] })],
      }),
      2,
    );
    expect(result.reasons.some((r) => r.startsWith("brings back inquiry"))).toBe(true);

    const recentResult = scoreFramework(
      fw,
      context({
        recent: [recent({ completedAt: new Date(2027, 0, 1, 8).toISOString(), completedKinds: ["inquiry"] })],
      }),
      2,
    );
    expect(recentResult.reasons.some((r) => r.startsWith("brings back inquiry"))).toBe(false);
  });
});

describe("composeSession", () => {
  it("filters frameworks that don't fit the minutes and widgets", () => {
    const long = framework("long", {
      steps: [{ kind: "stillness", beat: "peak", minutes: 15, title: "Still", line: "Sit.", widgetId: "meditation_timer" }],
    });
    const missingWidget = framework("missing", {
      steps: [{ kind: "body", beat: "rise", minutes: 2, title: "Body", line: "Feel.", widgetId: "not_available" }],
    });
    const result = composeSession(context({ minutesAvailable: 7 }), [long, missingWidget]);
    expect(result).toBeNull();
  });

  it("is deterministic for the same context", () => {
    const frameworks = [framework("a"), framework("b")];
    const ctx = context();
    const first = composeSession(ctx, frameworks);
    const second = composeSession(ctx, frameworks);
    expect(first).toEqual(second);
    expect(first?.composerVersion).toBe(COMPOSER_VERSION);
  });

  it("breaks score ties by least recently used, then registry order", () => {
    const frameworks = [framework("a"), framework("b")];
    const ctxOrder = context();
    expect(composeSession(ctxOrder, frameworks)?.frameworkId).toBe("a");

    const olderB = recent({ frameworkId: "b", completedAt: new Date(2027, 0, 1, 2).toISOString() });
    const newerA = recent({ frameworkId: "a", completedAt: new Date(2027, 0, 1, 7).toISOString() });
    const ctxRecency = context({
      recent: [recent({ frameworkId: "other" }), newerA, olderB],
    });
    expect(composeSession(ctxRecency, frameworks)?.frameworkId).toBe("b");
  });

  it("shows another by excluding the current framework and clears exclusions if exhausted", () => {
    const frameworks = [framework("a"), framework("b")];
    const ctx = context();
    const first = composeSession(ctx, frameworks);
    const second = composeSession({ ...ctx, excludedFrameworkIds: [first!.frameworkId] }, frameworks);
    expect(second?.frameworkId).not.toBe(first?.frameworkId);

    const exhausted = composeSession({ ...ctx, excludedFrameworkIds: ["a", "b"] }, frameworks);
    expect(exhausted?.frameworkId).toBe("a");
  });

  it("picks a title not used in the last 3 sessions", () => {
    const fw = framework("a", { sessionTitles: ["Used title", "Fresh title"] });
    const ctx = context({
      recent: [recent({ frameworkId: "a", title: "Used title" })],
      recentTitles: ["Used title"],
    });
    expect(composeSession(ctx, [fw])?.title).toBe("Fresh title");
  });

  it("falls back to seed when nothing else fits, and returns null if seed is unavailable", () => {
    const long = framework("long", {
      steps: [{ kind: "stillness", beat: "peak", minutes: 15, title: "Still", line: "Sit.", widgetId: "meditation_timer" }],
    });
    const seed = framework("seed", {
      steps: [{ kind: "breath", beat: "peak", minutes: 2, title: "Only the breath", line: "Breathe.", widgetId: "breath_orb" }],
    });
    const result = composeSession(context({ excludedFrameworkIds: ["long"] }), [long, seed]);
    expect(result?.frameworkId).toBe("seed");

    const noSeed = composeSession(context(), [long]);
    expect(noSeed).toBeNull();
  });

  it("drops optional steps that no longer fit and never repeats the same inquiry back to back", () => {
    const steps: StepTemplate[] = [
      { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Breathe.", widgetId: "breath_orb", optional: true },
      { kind: "inquiry", beat: "peak", minutes: 3, title: "Ask", line: "Who am I?", widgetId: "self_inquiry" },
      { kind: "inquiry", beat: "release", minutes: 3, title: "Ask again", line: "Who am I?", widgetId: "self_inquiry", optional: true },
    ];
    const fw = framework("tight", { steps });
    const result = composeSession(context({ minutesAvailable: 5 }), [fw]);
    expect(result?.steps.map((s) => s.title)).toEqual(["Arrive", "Ask"]);
  });
});

