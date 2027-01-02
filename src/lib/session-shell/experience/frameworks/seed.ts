import type { CinematicFramework } from "../types";

export const seed: CinematicFramework = {
  id: "seed",
  name: "Seed",
  sessionTitles: ["One Still Point", "Just This Breath", "A Small Return"],
  fits: ["tired", "restless"],
  slots: ["morning", "day", "evening", "night"],
  hue: 42,
  transition: "morph",
  steps: [
    {
      kind: "breath",
      beat: "peak",
      minutes: 2,
      title: "Only the breath",
      line: "In as the light grows, out as it softens.",
    },
  ],
};
