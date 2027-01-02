import type { CinematicFramework } from "../types";

export const river: CinematicFramework = {
  id: "river",
  name: "River",
  sessionTitles: ["Let It Move", "Downstream", "What Can Pass"],
  fits: ["restless", "heavy"],
  slots: ["morning", "day", "evening"],
  hue: 196,
  transition: "liquid",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Slow the water", line: "Longer out than in." },
    { kind: "release", beat: "peak", minutes: 2, title: "Put it down", line: "Write what is crowding you. Then let it go." },
    { kind: "stillness", beat: "release", minutes: 2, title: "Settle", line: "Watch what remains." },
  ],
};
