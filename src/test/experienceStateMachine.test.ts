import { describe, expect, it } from "vitest";
import {
  createInitialExperienceState,
  experienceReducer,
  type ExperienceEvent,
  type ExperienceState,
} from "@/lib/session-shell/experience/stateMachine";

function run(events: ExperienceEvent[], totalSteps = 0): ExperienceState {
  return events.reduce(
    (state, event) => experienceReducer(state, event),
    createInitialExperienceState(totalSteps),
  );
}

const READY: ExperienceEvent[] = [
  { type: "HOLD_START" },
  { type: "HOLD_COMPLETE" },
  { type: "SESSION_READY", totalSteps: 1 },
  { type: "ENTER" },
  { type: "CHAPTER_DONE" },
];

describe("experience state machine", () => {
  it("walks the happy path through every phase", () => {
    let state = createInitialExperienceState();
    state = experienceReducer(state, { type: "HOLD_START" });
    expect(state.phase).toBe("holding");
    state = experienceReducer(state, { type: "HOLD_COMPLETE" });
    expect(state.phase).toBe("composing");
    state = experienceReducer(state, { type: "SESSION_READY", totalSteps: 1 });
    expect(state.phase).toBe("reveal");
    state = experienceReducer(state, { type: "ENTER" });
    expect(state.phase).toBe("chapter");
    state = experienceReducer(state, { type: "CHAPTER_DONE" });
    expect(state.phase).toBe("step");
    state = experienceReducer(state, { type: "COMPLETE" });
    expect(state.phase).toBe("completing");
    state = experienceReducer(state, { type: "SAVED" });
    expect(state.phase).toBe("summary");
    state = experienceReducer(state, { type: "RETURN" });
    expect(state.phase).toBe("idle");
  });

  it("returns to idle on early hold release", () => {
    const state = run([{ type: "HOLD_START" }, { type: "HOLD_RELEASE" }]);
    expect(state.phase).toBe("idle");
  });

  it("ignores events that do not belong to the current state", () => {
    expect(run([{ type: "COMPLETE" }]).phase).toBe("idle");
    expect(run([{ type: "SAVED" }]).phase).toBe("idle");
    expect(run([{ type: "CHAPTER_DONE" }]).phase).toBe("idle");
    expect(run([{ type: "ENTER" }]).phase).toBe("idle");
  });

  it("never advances two steps on a double tap", () => {
    const state = run([
      { type: "HOLD_START" },
      { type: "HOLD_COMPLETE" },
      { type: "SESSION_READY", totalSteps: 3 },
      { type: "ENTER" },
      { type: "CHAPTER_DONE" },
      { type: "COMPLETE" },
      { type: "COMPLETE" },
    ]);
    expect(state.phase).toBe("chapter");
    expect(state.stepIndex).toBe(1);
  });

  it("goes to chapter between steps and to completing on the last step", () => {
    const afterFirst = run([
      { type: "HOLD_START" },
      { type: "HOLD_COMPLETE" },
      { type: "SESSION_READY", totalSteps: 2 },
      { type: "ENTER" },
      { type: "CHAPTER_DONE" },
      { type: "SKIP" },
    ]);
    expect(afterFirst.phase).toBe("chapter");
    expect(afterFirst.stepIndex).toBe(1);

    const afterLast = run([
      { type: "HOLD_START" },
      { type: "HOLD_COMPLETE" },
      { type: "SESSION_READY", totalSteps: 1 },
      { type: "ENTER" },
      { type: "CHAPTER_DONE" },
      { type: "COMPLETE" },
    ]);
    expect(afterLast.phase).toBe("completing");
  });

  it("handles pause and resume, and allows skip while paused", () => {
    const paused = run([...READY, { type: "PAUSE" }]);
    expect(paused.phase).toBe("paused");
    expect(experienceReducer(paused, { type: "RESUME" }).phase).toBe("step");
    expect(experienceReducer(paused, { type: "SKIP" }).phase).toBe("completing");
  });

  it("surfaces a save failure on the summary instead of blocking", () => {
    const state = run([...READY, { type: "COMPLETE" }, { type: "SAVE_FAILED" }]);
    expect(state.phase).toBe("summary");
    expect(state.saveFailed).toBe(true);
  });

  it("recovers from a compose error with RETRY or BACK", () => {
    const errored = run([
      { type: "HOLD_START" },
      { type: "HOLD_COMPLETE" },
      { type: "FAILED", reason: "offline" },
    ]);
    expect(errored.phase).toBe("error");
    expect(errored.error).toBe("offline");
    expect(experienceReducer(errored, { type: "RETRY" }).phase).toBe("composing");
    expect(experienceReducer(errored, { type: "BACK" }).phase).toBe("idle");
  });

  it("allows another session from reveal and back to idle", () => {
    const reveal = run([
      { type: "HOLD_START" },
      { type: "HOLD_COMPLETE" },
      { type: "SESSION_READY", totalSteps: 2 },
    ]);
    expect(experienceReducer(reveal, { type: "ANOTHER" }).phase).toBe("composing");
    expect(experienceReducer(reveal, { type: "BACK" }).phase).toBe("idle");
  });
});
