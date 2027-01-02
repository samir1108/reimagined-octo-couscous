import type { CinematicFramework } from "../types";

export const mountain: CinematicFramework = {
  id: "mountain",
  name: "Mountain",
  sessionTitles: ["Solid Ground", "Unmoved", "Weight and Rest"],
  fits: ["restless", "heavy"],
  slots: ["morning", "day", "evening", "night"],
  hue: 145,
  transition: "materialize",
  steps: [
    { kind: "body", beat: "arrive", minutes: 3, title: "Ground", line: "Feel what is holding you up." },
    { kind: "breath", beat: "peak", minutes: 2, title: "Base", line: "Breathe low and slow." },
    { kind: "intention", beat: "release", minutes: 1, title: "Stand", line: "What will you stay steady on?" },
  ],
};
