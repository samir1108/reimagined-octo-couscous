import { describe, expect, it } from "vitest";
import {
  createInitialExperienceState,
  experienceReducer,
} from "@/lib/session-shell/experience/stateMachine";

function toStep() {
  let state = createInitialExperienceState();
  state = experienceReducer(state, { type: "HOLD_START" });
  state = experienceReducer(state, { type: "HOLD_COMPLETE" });
  state = experienceReducer(state, { type: "SESSION_READY", totalSteps: 2 });
  state = experienceReducer(state, { type: "ENTER" });
  state = experienceReducer(state, { type: "CHAPTER_DONE" });
  return state;
}

describe("wiring — early end event", () => {
  it("ends early from step into completing", () => {
    const state = experienceReducer(toStep(), { type: "END" });
    expect(state.phase).toBe("completing");
  });

  it("ends early while paused", () => {
    const paused = experienceReducer(toStep(), { type: "PAUSE" });
    expect(paused.phase).toBe("paused");
    expect(experienceReducer(paused, { type: "END" }).phase).toBe("completing");
  });

  it("ignores END outside step/paused", () => {
    expect(experienceReducer(createInitialExperienceState(), { type: "END" }).phase).toBe("idle");
  });
});
