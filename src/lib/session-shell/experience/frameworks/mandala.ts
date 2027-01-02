import type { CinematicFramework } from "../types";

export const mandala: CinematicFramework = {
  id: "mandala",
  name: "Mandala",
  sessionTitles: ["Round to Centre", "The Long Circle", "Wheel"],
  fits: ["steady", "stuck"],
  slots: ["morning", "day", "evening"],
  hue: 310,
  transition: "spiral",
  steps: [
    { kind: "stillness", beat: "arrive", minutes: 3, title: "Centre", line: "Begin at the middle." },
    { kind: "breath", beat: "rise", minutes: 3, title: "First ring", line: "Let each breath widen the circle." },
    { kind: "body", beat: "rise", minutes: 4, title: "Second ring", line: "Move attention through the body.", optional: true },
    { kind: "inquiry", beat: "peak", minutes: 3, title: "Third ring", line: "What are you ready to see?" },
    { kind: "stillness", beat: "release", minutes: 3, title: "Back inward", line: "Let the answer rest.", optional: true },
    { kind: "intention", beat: "release", minutes: 2, title: "Centre", line: "What stays with you?" },
  ],
};
