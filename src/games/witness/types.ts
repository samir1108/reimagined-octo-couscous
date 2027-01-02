export type WitnessWorldId =
  | "arrival"
  | "garden"
  | "sea"
  | "maze"
  | "mirror"
  | "valley"
  | "sanctuary";

export type WitnessMechanicId =
  | "m01_moving_thoughts"
  | "m02_pattern_observation"
  | "m03_distraction_resistance"
  | "m04_emotional_weather"
  | "m05_perspective_shift"
  | "m06_memory_observation"
  | "m07_silent_discovery"
  | "m08_multi_object_tracking"
  | "m09_change_detection"
  | "m10_reaction_vs_response"
  | "m11_attention_switching"
  | "m12_meta_observation";

export type WitnessTier = "intro" | "skill" | "mastery";

export interface WitnessLevel {
  id: string;
  world: WitnessWorldId;
  index: number;
  title: string;
  objective: string;
  primary: WitnessMechanicId;
  secondary?: WitnessMechanicId;
  tier: WitnessTier;
  seed: number;
  config: Record<string, unknown>;
  durationSeconds?: number;
  starThresholds: { silver: number; gold: number };
}

export interface WitnessAttemptResult {
  levelId: string;
  completed: boolean;
  accuracy: number;
  score: number;
  durationMs: number;
  hintsUsed: number;
  retries: number;
  timestamp: number;
}

export interface WitnessLevelProgress {
  levelId: string;
  completed: boolean;
  bestAccuracy: number;
  bestScore: number;
  attempts: number;
  stars: 0 | 1 | 2 | 3;
  lastPlayedAt: number | null;
}

export interface WitnessWorldProgress {
  world: WitnessWorldId;
  unlocked: boolean;
  completedCount: number;
  totalCount: number;
  masteryCleared: boolean;
}

export interface WitnessProgress {
  version: 1;
  levels: Record<string, WitnessLevelProgress>;
  worlds: Record<WitnessWorldId, WitnessWorldProgress>;
  totalKarma: number;
  reflections: number;
  updatedAt: number;
}

export interface WitnessSettings {
  reducedMotion: boolean;
  audioEnabled: boolean;
  ambienceVolume: number;
  adaptiveDifficulty: boolean;
  manualDifficulty: WitnessTier | "auto";
  textScale: 1 | 1.15 | 1.3;
}

export const DEFAULT_WITNESS_SETTINGS: WitnessSettings = {
  reducedMotion: false,
  audioEnabled: true,
  ambienceVolume: 0.5,
  adaptiveDifficulty: true,
  manualDifficulty: "auto",
  textScale: 1,
};
