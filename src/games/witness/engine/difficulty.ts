import type { WitnessTier } from "../types";

export interface AdaptiveState {
  enabled: boolean;
  manual: WitnessTier | "auto";
  tier: WitnessTier;
  recent: number[];
  consecutiveStrong: number;
}

export interface DifficultyOutcome {
  accuracy: number;
  completed: boolean;
  hintsUsed: number;
}

export interface DifficultyProfile {
  tier: WitnessTier;
  speed: number;
  objectCount: number;
  complexity: number;
  timePressure: number;
  hintAvailability: number;
}

const ORDER: WitnessTier[] = ["intro", "skill", "mastery"];

const BASE: Record<WitnessTier, Omit<DifficultyProfile, "tier">> = {
  intro: { speed: 0.8, objectCount: 4, complexity: 0.25, timePressure: 0, hintAvailability: 1 },
  skill: { speed: 1, objectCount: 7, complexity: 0.55, timePressure: 0.25, hintAvailability: 0.9 },
  mastery: { speed: 1.2, objectCount: 10, complexity: 0.85, timePressure: 0.5, hintAvailability: 0.8 },
};

const STRONG_ACCURACY = 85;
const STRUGGLE_ACCURACY = 55;

export function createAdaptiveState(init: Partial<AdaptiveState> = {}): AdaptiveState {
  return {
    enabled: init.enabled ?? true,
    manual: init.manual ?? "auto",
    tier: init.tier ?? "intro",
    recent: init.recent ?? [],
    consecutiveStrong: init.consecutiveStrong ?? 0,
  };
}

export function effectiveTier(state: AdaptiveState): WitnessTier {
  return state.manual === "auto" ? state.tier : state.manual;
}

export function profileFor(state: AdaptiveState, hintsUsed = 0): DifficultyProfile {
  const tier = effectiveTier(state);
  const base = BASE[tier];
  const hintRelief = Math.min(1, Math.max(0, hintsUsed) * 0.1);
  return {
    tier,
    speed: Math.max(0.6, base.speed - hintRelief * 0.2),
    objectCount: Math.max(3, Math.round(base.objectCount - hintRelief * 2)),
    complexity: Math.max(0.15, base.complexity - hintRelief * 0.15),
    timePressure: base.timePressure,
    hintAvailability: base.hintAvailability,
  };
}

export function recordOutcome(state: AdaptiveState, outcome: DifficultyOutcome): AdaptiveState {
  if (!state.enabled || state.manual !== "auto") {
    return { ...state, recent: [...state.recent, outcome.accuracy].slice(-5) };
  }

  const recent = [...state.recent, outcome.accuracy].slice(-5);
  const idx = ORDER.indexOf(state.tier);

  const struggled = !outcome.completed || outcome.accuracy < STRUGGLE_ACCURACY || outcome.hintsUsed >= 2;
  if (struggled) {
    const down = ORDER[Math.max(0, idx - 1)];
    return { ...state, tier: down, recent, consecutiveStrong: 0 };
  }

  const strong = outcome.completed && outcome.accuracy >= STRONG_ACCURACY && outcome.hintsUsed === 0;
  const consecutiveStrong = strong ? state.consecutiveStrong + 1 : 0;

  if (consecutiveStrong >= 2) {
    const up = ORDER[Math.min(ORDER.length - 1, idx + 1)];
    return { ...state, tier: up, recent, consecutiveStrong: 0 };
  }

  return { ...state, recent, consecutiveStrong };
}
