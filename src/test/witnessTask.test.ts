import { describe, expect, it } from "vitest";
import {
  createTaskState,
  expireTask,
  isTaskExpired,
  recordHit,
  recordMiss,
  taskAccuracy,
  taskProgress,
} from "@/games/witness/engine/task";

const def = {
  id: "w1-l01",
  mechanic: "m01_moving_thoughts" as const,
  prompt: "Notice which thought moves",
  targetCount: 2,
  timeLimitSeconds: 30,
};

describe("THE WITNESS — observation task framework (W-11)", () => {
  it("completes after the target count is reached", () => {
    let state = createTaskState(def, 0);
    let fb = recordHit(state, 1);
    state = fb.state;
    expect(fb.feedback.verdict).toBe("hit");
    expect(taskProgress(state)).toBeCloseTo(0.5);

    fb = recordHit(state, 2);
    state = fb.state;
    expect(fb.feedback.verdict).toBe("complete");
    expect(state.completedAt).toBe(2);
    expect(taskAccuracy(state)).toBe(100);
  });

  it("accuracy falls with misses", () => {
    let state = createTaskState(def, 0);
    state = recordHit(state, 1).state;
    state = recordMiss(state, 2).state;
    expect(taskAccuracy(state)).toBe(50);
    expect(taskProgress(state)).toBeCloseTo(0.5);
  });

  it("ignores hits after completion", () => {
    let state = createTaskState({ ...def, targetCount: 1 }, 0);
    state = recordHit(state, 1).state;
    const again = recordHit(state, 2);
    expect(again.state.hits).toBe(1);
    expect(again.feedback.verdict).toBe("complete");
  });

  it("expires when past the time limit", () => {
    const state = createTaskState(def, 0);
    expect(isTaskExpired(state, 10)).toBe(false);
    expect(isTaskExpired(state, 31)).toBe(true);

    const out = expireTask(state, 31);
    expect(out.feedback.verdict).toBe("expired");
    expect(out.state.completedAt).toBe(31);
  });

  it("tasks without a time limit never expire", () => {
    const state = createTaskState({ ...def, timeLimitSeconds: undefined }, 0);
    expect(isTaskExpired(state, 9999)).toBe(false);
  });
});
