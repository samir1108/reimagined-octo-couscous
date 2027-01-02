import type { WitnessWorldId } from "./types";

export interface WitnessWorldMeta {
  name: string;
  line: string;
  accent: string;
}

export const WITNESS_WORLD_META: Record<WitnessWorldId, WitnessWorldMeta> = {
  arrival: {
    name: "The Arrival",
    line: "A silent celestial threshold where seeing begins.",
    accent: "#e7c66b",
  },
  garden: {
    name: "The Thought Garden",
    line: "Thoughts drift as light. Watch them come and go.",
    accent: "#8fd6a8",
  },
  sea: {
    name: "The Emotion Sea",
    line: "Weather turns on the water. Notice the shift.",
    accent: "#7fb8e8",
  },
  maze: {
    name: "The Distraction Maze",
    line: "A moving labyrinth where signal and noise split.",
    accent: "#d79cf0",
  },
  mirror: {
    name: "The Mirror Chamber",
    line: "One room, many views. Which one is yours?",
    accent: "#a9b6ff",
  },
  valley: {
    name: "The Silence Valley",
    line: "Less to see. More to hear.",
    accent: "#c8d3d8",
  },
  sanctuary: {
    name: "The Witness Sanctuary",
    line: "Everything you have noticed, gathered in gold.",
    accent: "#f2cf6b",
  },
};
