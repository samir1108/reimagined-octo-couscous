import type { CinematicFramework } from "../types";

export const voidFramework: CinematicFramework = {
  id: "void",
  name: "Void",
  sessionTitles: ["Nothing Needed", "The Open Room", "Witness"],
  fits: ["steady"],
  slots: ["morning", "day", "evening", "night"],
  hue: 270,
  transition: "fade",
  steps: [
    { kind: "stillness", beat: "peak", minutes: 5, title: "Silence", line: "Be here. Nothing else." },
  ],
};
