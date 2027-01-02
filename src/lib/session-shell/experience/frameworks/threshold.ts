import type { CinematicFramework } from "../types";

export const threshold: CinematicFramework = {
  id: "threshold",
  name: "Threshold",
  sessionTitles: ["The Weight of Returning", "The First Door", "Before the Day"],
  fits: ["steady", "tired"],
  slots: ["morning"],
  hue: 36,
  transition: "portal",
  steps: [
    { kind: "stillness", beat: "arrive", minutes: 2, title: "Stillness", line: "Sit. Nothing to do yet." },
    { kind: "breath", beat: "rise", minutes: 2, title: "Gathering", line: "Let the breath lengthen." },
    { kind: "inquiry", beat: "peak", minutes: 1, title: "Crossing", line: "What are you avoiding?" },
  ],
};
