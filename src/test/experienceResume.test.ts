import { beforeEach, describe, expect, it } from "vitest";
import {
  clearExperienceProgress,
  readExperienceProgress,
  saveExperienceProgress,
  takeExpiredProgress,
  withStepResult,
  type ExperienceProgress,
} from "@/lib/session-shell/experience/progress";
import { RESUME_WINDOW_MS } from "@/lib/session-shell/experience/resume";
import {
  createInitialExperienceState,
  experienceReducer,
} from "@/lib/session-shell/experience/stateMachine";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

const SESSION: ComposedSession = {
  id: "cs-1",
  frameworkId: "mirror",
  title: "Look, Then Look Again",
  totalMinutes: 4,
  reasons: [],
  composerVersion: "rules-1",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle.", widgetId: "breath_orb" },
    { kind: "inquiry", beat: "peak", minutes: 2, title: "First look", line: "What repeats?", widgetId: "self_inquiry" },
  ],
};

function snapshot(overrides: Partial<ExperienceProgress> = {}): ExperienceProgress {
  return {
    session: SESSION,
    stepIndex: 1,
    results: [{ index: 0, outcome: "completed", activeSeconds: 60 }],
    activeSeconds: 60,
    moodBefore: "stuck",
    savedAt: Date.now(),
    ...overrides,
  };
}

describe("experience resume progress", () => {
  beforeEach(() => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
    clearExperienceProgress();
  });

  it("saves and reads progress inside the resume window", () => {
    saveExperienceProgress(snapshot({ savedAt: 1000 }));
    const { snapshot: read, expired } = readExperienceProgress(1000 + RESUME_WINDOW_MS);
    expect(expired).toBe(false);
    expect(read?.session.title).toBe("Look, Then Look Again");
    expect(read?.stepIndex).toBe(1);
  });

  it("reports expired progress after 30 minutes and can hand it back to mark left", () => {
    saveExperienceProgress(snapshot({ savedAt: 1000 }));
    const later = 1000 + RESUME_WINDOW_MS + 1;
    const read = readExperienceProgress(later);
    expect(read.snapshot).toBeNull();
    expect(read.expired).toBe(true);

    const taken = takeExpiredProgress(later);
    expect(taken?.session.id).toBe("cs-1");
    expect(readExperienceProgress(later).snapshot).toBeNull();
    expect(readExperienceProgress(later).expired).toBe(false);
  });

  it("returns an empty read when nothing was saved", () => {
    expect(readExperienceProgress()).toEqual({ snapshot: null, expired: false });
  });

  it("records a step result immutably and moves the step pointer", () => {
    const base = snapshot({ results: [], activeSeconds: 0, stepIndex: 0 });
    const next = withStepResult(base, { index: 0, outcome: "completed", activeSeconds: 45 }, 1);
    expect(next.results).toEqual([{ index: 0, outcome: "completed", activeSeconds: 45 }]);
    expect(next.stepIndex).toBe(1);
    expect(next.activeSeconds).toBe(45);
    expect(next.savedAt).toBeGreaterThanOrEqual(base.savedAt);
    expect(base.results).toEqual([]);

    const replaced = withStepResult(next, { index: 0, outcome: "skipped", activeSeconds: 0 }, 1);
    expect(replaced.results).toHaveLength(1);
    expect(replaced.results[0].outcome).toBe("skipped");
  });
});

describe("state machine restore", () => {
  it("restores into the saved step chapter or step phase", () => {
    const restored = experienceReducer(createInitialExperienceState(), {
      type: "RESTORE",
      stepIndex: 1,
      totalSteps: 3,
    });
    expect(restored).toMatchObject({ phase: "chapter", stepIndex: 1, totalSteps: 3 });

    const direct = experienceReducer(createInitialExperienceState(), {
      type: "RESTORE",
      stepIndex: 99,
      totalSteps: 3,
      phase: "step",
    });
    expect(direct).toMatchObject({ phase: "step", stepIndex: 2 });
  });

  it("ignores restore with no steps and outside idle", () => {
    const empty = experienceReducer(createInitialExperienceState(), {
      type: "RESTORE",
      stepIndex: 0,
      totalSteps: 0,
    });
    expect(empty.phase).toBe("idle");

    const holding = experienceReducer(createInitialExperienceState(), { type: "HOLD_START" });
    const ignored = experienceReducer(holding, { type: "RESTORE", stepIndex: 0, totalSteps: 3 });
    expect(ignored.phase).toBe("holding");
  });
});
