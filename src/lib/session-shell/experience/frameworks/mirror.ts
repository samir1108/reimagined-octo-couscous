import type { CinematicFramework } from "../types";

export const mirror: CinematicFramework = {
  id: "mirror",
  name: "Mirror",
  sessionTitles: ["Look, Then Look Again", "Behind the Habit", "The Honest Glass"],
  fits: ["steady", "stuck"],
  slots: ["morning", "day", "evening"],
  hue: 258,
  transition: "dissolve",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle before you look." },
    { kind: "inquiry", beat: "rise", minutes: 2, title: "First look", line: "What keeps repeating this week?" },
    { kind: "inquiry", beat: "peak", minutes: 2, title: "Second look", line: "What does it protect you from?" },
    { kind: "intention", beat: "release", minutes: 1, title: "Name it", line: "One thing you will do differently today." },
  ],
};
