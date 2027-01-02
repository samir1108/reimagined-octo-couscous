import type { CinematicFramework } from "../types";

export const descent: CinematicFramework = {
  id: "descent",
  name: "Descent",
  sessionTitles: ["Below the Noise", "The Quiet Floor", "Going In"],
  fits: ["stuck", "steady"],
  slots: ["day", "evening"],
  hue: 224,
  transition: "dive",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Let the shoulders drop." },
    { kind: "body", beat: "rise", minutes: 3, title: "Body", line: "Notice each place, one at a time." },
    { kind: "stillness", beat: "rise", minutes: 3, title: "Watching thought", line: "Let thoughts pass without following." },
    { kind: "inquiry", beat: "peak", minutes: 3, title: "Deep inquiry", line: "What do you know but have not admitted?" },
    { kind: "intention", beat: "release", minutes: 1, title: "Return", line: "Carry one line back with you." },
  ],
};
