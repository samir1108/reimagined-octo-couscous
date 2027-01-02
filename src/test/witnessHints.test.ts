import { describe, expect, it } from "vitest";
import {
  applyDueHint,
  createHintState,
  dueHint,
  hintsRemaining,
  useHint,
  type HintPlan,
} from "@/games/witness/engine/hints";

const plan: HintPlan = {
  steps: [
    { text: "Watch, do not chase." },
    { text: "The brightest one is not always the one.", afterSeconds: 12 },
    { text: "It slows before it turns.", afterMisses: 3 },
  ],
};

describe("THE WITNESS — hint system (W-12)", () => {
  it("gives hints in order and then stops", () => {
    let state = createHintState();
    const a = useHint(plan, state, 1);
    expect(a.hint).toBe("Watch, do not chase.");
    state = a.state;

    const b = useHint(plan, state, 2);
    expect(b.hint).toBe("The brightest one is not always the one.");
    state = b.state;

    const c = useHint(plan, state, 3);
    expect(c.hint).toBe("It slows before it turns.");
    state = c.state;

    expect(hintsRemaining(plan, state)).toBe(0);
    expect(useHint(plan, state, 4).hint).toBeNull();
    expect(useHint(plan, state, 4).state).toBe(state);
  });

  it("auto-hints when time or misses cross the threshold", () => {
    const state = createHintState();
    expect(dueHint(plan, { used: 1, lastAt: 0 }, { elapsed: 5, misses: 0 })).toBeNull();
    expect(dueHint(plan, { used: 1, lastAt: 0 }, { elapsed: 13, misses: 0 })?.text).toContain("brightest");
    expect(dueHint(plan, { used: 2, lastAt: 0 }, { elapsed: 1, misses: 2 })).toBeNull();
    expect(dueHint(plan, { used: 2, lastAt: 0 }, { elapsed: 1, misses: 3 })?.text).toContain("slows");
  });

  it("applyDueHint advances the counter once triggered", () => {
    const out = applyDueHint(plan, { used: 1, lastAt: null }, { elapsed: 30, misses: 0, t: 30 });
    expect(out.hint).toContain("brightest");
    expect(out.state.used).toBe(2);
    expect(out.state.lastAt).toBe(30);

    const quiet = applyDueHint(plan, createHintState(), { elapsed: 1, misses: 0, t: 1 });
    expect(quiet.hint).toBeNull();
    expect(quiet.state.used).toBe(0);
  });
});
