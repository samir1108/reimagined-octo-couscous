import type { CinematicFramework } from "../types";

export const fire: CinematicFramework = {
  id: "fire",
  name: "Fire",
  sessionTitles: ["Strike the Match", "Wake the Body", "Forward"],
  fits: ["tired", "stuck"],
  slots: ["morning", "day"],
  hue: 18,
  transition: "ignite",
  steps: [
    { kind: "movement", beat: "rise", minutes: 2, title: "Wake up", line: "Stand or stretch in any way that feels safe." },
    { kind: "breath", beat: "peak", minutes: 2, title: "Steady flame", line: "Full, even breaths." },
    { kind: "intention", beat: "release", minutes: 1, title: "Aim", line: "Name the first thing you will do." },
  ],
};
