export const WITNESS_WORLDS = [
  "arrival",
  "garden",
  "sea",
  "maze",
  "mirror",
  "valley",
  "sanctuary",
] as const;

export const WITNESS_MECHANICS = [
  "m01_moving_thoughts",
  "m02_pattern_observation",
  "m03_distraction_resistance",
  "m04_emotional_weather",
  "m05_perspective_shift",
  "m06_memory_observation",
  "m07_silent_discovery",
  "m08_multi_object_tracking",
  "m09_change_detection",
  "m10_reaction_vs_response",
  "m11_attention_switching",
  "m12_meta_observation",
] as const;

export const LEVELS_PER_WORLD = 15;

export const WITNESS_LEVEL_COUNT = WITNESS_WORLDS.length * LEVELS_PER_WORLD;
