import type { WitnessAttemptResult, WitnessWorldId } from "../types";

export type WitnessScreen =
  | { name: "intro" }
  | { name: "worldSelect" }
  | { name: "worldIntro"; world: WitnessWorldId }
  | { name: "levelSelect"; world: WitnessWorldId }
  | { name: "play"; world: WitnessWorldId; levelId: string }
  | { name: "complete"; world: WitnessWorldId; levelId: string; result: WitnessAttemptResult }
  | { name: "reflect"; world: WitnessWorldId; levelId: string; result: WitnessAttemptResult };

export interface WitnessMachineState {
  screen: WitnessScreen;
  history: WitnessScreen["name"][];
  transitions: number;
}

export type WitnessEvent =
  | { type: "START" }
  | { type: "OPEN_WORLD"; world: WitnessWorldId }
  | { type: "ENTER_WORLD"; world: WitnessWorldId }
  | { type: "SELECT_LEVEL"; world: WitnessWorldId; levelId: string }
  | { type: "COMPLETE"; result: WitnessAttemptResult }
  | { type: "RETRY" }
  | { type: "NEXT_LEVEL"; levelId: string }
  | { type: "REFLECT" }
  | { type: "FINISH_REFLECTION" }
  | { type: "EXIT_TO_WORLDS" }
  | { type: "EXIT_TO_LEVELS" }
  | { type: "RESET" };

export function initialWitnessState(): WitnessMachineState {
  return { screen: { name: "intro" }, history: ["intro"], transitions: 0 };
}

function move(state: WitnessMachineState, screen: WitnessScreen): WitnessMachineState {
  return {
    screen,
    history: [...state.history.slice(-19), screen.name],
    transitions: state.transitions + 1,
  };
}

export function witnessReducer(state: WitnessMachineState, event: WitnessEvent): WitnessMachineState {
  const s = state.screen;

  switch (event.type) {
    case "START":
      return s.name === "intro" ? move(state, { name: "worldSelect" }) : state;

    case "OPEN_WORLD":
      return s.name === "worldSelect" || s.name === "worldIntro"
        ? move(state, { name: "worldIntro", world: event.world })
        : state;

    case "ENTER_WORLD":
      return s.name === "worldIntro" && s.world === event.world
        ? move(state, { name: "levelSelect", world: event.world })
        : state;

    case "SELECT_LEVEL":
      return s.name === "levelSelect" && s.world === event.world
        ? move(state, { name: "play", world: event.world, levelId: event.levelId })
        : state;

    case "COMPLETE":
      return s.name === "play"
        ? move(state, { name: "complete", world: s.world, levelId: s.levelId, result: event.result })
        : state;

    case "RETRY":
      return s.name === "complete" || s.name === "reflect" || s.name === "play"
        ? move(state, { name: "play", world: s.world, levelId: s.levelId })
        : state;

    case "NEXT_LEVEL":
      return s.name === "complete" || s.name === "reflect"
        ? move(state, { name: "play", world: s.world, levelId: event.levelId })
        : state;

    case "REFLECT":
      return s.name === "complete"
        ? move(state, { name: "reflect", world: s.world, levelId: s.levelId, result: s.result })
        : state;

    case "FINISH_REFLECTION":
      return s.name === "reflect"
        ? move(state, { name: "levelSelect", world: s.world })
        : state;

    case "EXIT_TO_LEVELS":
      if (s.name === "play" || s.name === "complete" || s.name === "reflect") {
        return move(state, { name: "levelSelect", world: s.world });
      }
      return state;

    case "EXIT_TO_WORLDS":
      return move(state, { name: "worldSelect" });

    case "RESET":
      return initialWitnessState();

    default:
      return state;
  }
}

export function screenTitle(screen: WitnessScreen): string {
  switch (screen.name) {
    case "intro":
      return "The Witness";
    case "worldSelect":
      return "The Path";
    case "worldIntro":
      return "Enter the world";
    case "levelSelect":
      return "Choose a threshold";
    case "play":
      return "Observe";
    case "complete":
      return "What you noticed";
    case "reflect":
      return "A moment of reflection";
  }
}
