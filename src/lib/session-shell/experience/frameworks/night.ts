import type { CinematicFramework } from "../types";

export const night: CinematicFramework = {
  id: "night",
  name: "Night",
  sessionTitles: ["Set the Day Down", "Lamps Out", "Until Tomorrow"],
  fits: ["tired", "heavy", "restless"],
  slots: ["evening", "night"],
  hue: 238,
  transition: "fade",
  steps: [
    { kind: "release", beat: "arrive", minutes: 2, title: "Let go", line: "What can wait until tomorrow?" },
    { kind: "body", beat: "rise", minutes: 2, title: "Soften", line: "Relax one place at a time." },
    { kind: "breath", beat: "release", minutes: 2, title: "Toward sleep", line: "Slow, quiet, easy." },
  ],
};
