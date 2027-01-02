import type { WitnessWorldId } from "../types";

export type WitnessMotif = "ring" | "garden" | "sea" | "maze" | "mirror" | "valley" | "sanctuary";

export interface WorldAtmosphere {
  sky: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  light: string;
  rim: string;
  particle: string;
  particleCount: number;
  particleSpeed: number;
  particleSize: number;
  motif: WitnessMotif;
  accent: string;
}

export const WORLD_ATMOSPHERE: Record<WitnessWorldId, WorldAtmosphere> = {
  arrival: {
    sky: "#05060a",
    fog: "#05060a",
    fogNear: 8,
    fogFar: 20,
    light: "#ffe7b0",
    rim: "#e7c66b",
    particle: "#e7c66b",
    particleCount: 420,
    particleSpeed: 0.06,
    particleSize: 0.045,
    motif: "ring",
    accent: "#e7c66b",
  },
  garden: {
    sky: "#050a08",
    fog: "#050a08",
    fogNear: 8,
    fogFar: 20,
    light: "#d8ffe6",
    rim: "#8fd6a8",
    particle: "#9be7b8",
    particleCount: 520,
    particleSpeed: 0.09,
    particleSize: 0.05,
    motif: "garden",
    accent: "#8fd6a8",
  },
  sea: {
    sky: "#040a12",
    fog: "#040a12",
    fogNear: 8,
    fogFar: 22,
    light: "#cfe8ff",
    rim: "#7fb8e8",
    particle: "#8fd0ff",
    particleCount: 480,
    particleSpeed: 0.12,
    particleSize: 0.05,
    motif: "sea",
    accent: "#7fb8e8",
  },
  maze: {
    sky: "#0a0512",
    fog: "#0a0512",
    fogNear: 8,
    fogFar: 20,
    light: "#f0d7ff",
    rim: "#d79cf0",
    particle: "#e3b3ff",
    particleCount: 380,
    particleSpeed: 0.08,
    particleSize: 0.045,
    motif: "maze",
    accent: "#d79cf0",
  },
  mirror: {
    sky: "#06070f",
    fog: "#06070f",
    fogNear: 8,
    fogFar: 20,
    light: "#e5e9ff",
    rim: "#a9b6ff",
    particle: "#bfc8ff",
    particleCount: 360,
    particleSpeed: 0.05,
    particleSize: 0.04,
    motif: "mirror",
    accent: "#a9b6ff",
  },
  valley: {
    sky: "#060a0d",
    fog: "#060a0d",
    fogNear: 6,
    fogFar: 20,
    light: "#e3edf0",
    rim: "#c8d3d8",
    particle: "#dbe6ea",
    particleCount: 260,
    particleSpeed: 0.04,
    particleSize: 0.04,
    motif: "valley",
    accent: "#c8d3d8",
  },
  sanctuary: {
    sky: "#0a0703",
    fog: "#0a0703",
    fogNear: 8,
    fogFar: 22,
    light: "#fff1c8",
    rim: "#f2cf6b",
    particle: "#f7dc8c",
    particleCount: 620,
    particleSpeed: 0.07,
    particleSize: 0.055,
    motif: "sanctuary",
    accent: "#f2cf6b",
  },
};
