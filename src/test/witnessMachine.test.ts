import { describe, expect, it } from "vitest";
import {
  initialWitnessState,
  screenTitle,
  witnessReducer,
  type WitnessMachineState,
} from "@/games/witness/state/machine";
import type { WitnessAttemptResult } from "@/games/witness/types";

const result: WitnessAttemptResult = {
  levelId: "w1-l01",
  completed: true,
  accuracy: 92,
  score: 880,
  durationMs: 42000,
  hintsUsed: 0,
  retries: 0,
  timestamp: 1,
};

function run(state: WitnessMachineState, events: Parameters<typeof witnessReducer>[1][]) {
  return events.reduce(witnessReducer, state);
}

describe("THE WITNESS — screen state machine (W-06)", () => {
  it("walks intro → worlds → world intro → levels → play → complete → reflect", () => {
    const s = run(initialWitnessState(), [
      { type: "START" },
      { type: "OPEN_WORLD", world: "arrival" },
      { type: "ENTER_WORLD", world: "arrival" },
      { type: "SELECT_LEVEL", world: "arrival", levelId: "w1-l01" },
      { type: "COMPLETE", result },
      { type: "REFLECT" },
    ]);
    expect(s.screen.name).toBe("reflect");
    expect(s.history).toEqual([
      "intro",
      "worldSelect",
      "worldIntro",
      "levelSelect",
      "play",
      "complete",
      "reflect",
    ]);
  });

  it("ignores events that do not belong to the current screen", () => {
    const intro = initialWitnessState();
    expect(witnessReducer(intro, { type: "OPEN_WORLD", world: "arrival" })).toBe(intro);
    expect(witnessReducer(intro, { type: "COMPLETE", result })).toBe(intro);

    const play = run(intro, [
      { type: "START" },
      { type: "OPEN_WORLD", world: "arrival" },
      { type: "ENTER_WORLD", world: "arrival" },
      { type: "SELECT_LEVEL", world: "arrival", levelId: "w1-l01" },
    ]);
    expect(play.screen.name).toBe("play");
    expect(witnessReducer(play, { type: "START" })).toBe(play);
  });

  it("retry returns to the same level, next level advances", () => {
    const complete = run(initialWitnessState(), [
      { type: "START" },
      { type: "OPEN_WORLD", world: "garden" },
      { type: "ENTER_WORLD", world: "garden" },
      { type: "SELECT_LEVEL", world: "garden", levelId: "w2-l03" },
      { type: "COMPLETE", result },
    ]);

    const retry = witnessReducer(complete, { type: "RETRY" });
    expect(retry.screen).toMatchObject({ name: "play", world: "garden", levelId: "w2-l03" });

    const next = witnessReducer(complete, { type: "NEXT_LEVEL", levelId: "w2-l04" });
    expect(next.screen).toMatchObject({ name: "play", world: "garden", levelId: "w2-l04" });
  });

  it("exit paths and reset behave", () => {
    const play = run(initialWitnessState(), [
      { type: "START" },
      { type: "OPEN_WORLD", world: "sea" },
      { type: "ENTER_WORLD", world: "sea" },
      { type: "SELECT_LEVEL", world: "sea", levelId: "w3-l01" },
    ]);
    expect(witnessReducer(play, { type: "EXIT_TO_LEVELS" }).screen).toMatchObject({
      name: "levelSelect",
      world: "sea",
    });
    expect(witnessReducer(play, { type: "EXIT_TO_WORLDS" }).screen.name).toBe("worldSelect");
    expect(witnessReducer(play, { type: "RESET" }).screen.name).toBe("intro");
  });

  it("history is bounded and titles exist for every screen", () => {
    let s = initialWitnessState();
    for (let i = 0; i < 40; i += 1) s = witnessReducer(s, { type: "EXIT_TO_WORLDS" });
    expect(s.history.length).toBeLessThanOrEqual(20);

    for (const name of ["intro", "worldSelect", "worldIntro", "levelSelect", "play", "complete", "reflect"] as const) {
      const screen =
        name === "worldIntro"
          ? ({ name, world: "arrival" } as const)
          : name === "levelSelect"
            ? ({ name, world: "arrival" } as const)
            : name === "play"
              ? ({ name, world: "arrival", levelId: "w1-l01" } as const)
              : name === "complete" || name === "reflect"
                ? ({ name, world: "arrival", levelId: "w1-l01", result } as const)
                : ({ name } as const);
      expect(screenTitle(screen).length).toBeGreaterThan(2);
    }
  });
});
