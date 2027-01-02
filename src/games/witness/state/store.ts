import { LEVELS_PER_WORLD, WITNESS_WORLDS } from "../constants";
import { DEFAULT_WITNESS_SETTINGS } from "../types";
import type {
  WitnessAttemptResult,
  WitnessLevelProgress,
  WitnessProgress,
  WitnessSettings,
  WitnessWorldId,
  WitnessWorldProgress,
} from "../types";

const PROGRESS_KEY = "conscious-witness-progress-v1";
const SETTINGS_KEY = "conscious-witness-settings-v1";

const WORLD_PREFIX: Record<WitnessWorldId, string> = {
  arrival: "w1",
  garden: "w2",
  sea: "w3",
  maze: "w4",
  mirror: "w5",
  valley: "w6",
  sanctuary: "w7",
};

export function worldFromLevelId(levelId: string): WitnessWorldId | null {
  const prefix = levelId.split("-")[0];
  const entry = (Object.entries(WORLD_PREFIX) as [WitnessWorldId, string][]).find(([, p]) => p === prefix);
  return entry ? entry[0] : null;
}

function blankWorld(world: WitnessWorldId): WitnessWorldProgress {
  return {
    world,
    unlocked: world === "arrival",
    completedCount: 0,
    totalCount: LEVELS_PER_WORLD,
    masteryCleared: false,
  };
}

export function emptyProgress(): WitnessProgress {
  const worlds = Object.fromEntries(WITNESS_WORLDS.map((w) => [w, blankWorld(w)])) as Record<
    WitnessWorldId,
    WitnessWorldProgress
  >;
  return {
    version: 1,
    levels: {},
    worlds,
    totalKarma: 0,
    reflections: 0,
    updatedAt: Date.now(),
  };
}

export function starsForAccuracy(accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  if (accuracy > 0) return 1;
  return 0;
}

export function mergeLevel(
  prev: WitnessLevelProgress | undefined,
  result: WitnessAttemptResult,
): WitnessLevelProgress {
  const base: WitnessLevelProgress = prev ?? {
    levelId: result.levelId,
    completed: false,
    bestAccuracy: 0,
    bestScore: 0,
    attempts: 0,
    stars: 0,
    lastPlayedAt: null,
  };
  const bestAccuracy = Math.max(base.bestAccuracy, Math.min(100, Math.max(0, result.accuracy)));
  const stars = Math.max(base.stars, result.completed ? starsForAccuracy(bestAccuracy) : 0) as 0 | 1 | 2 | 3;
  return {
    levelId: result.levelId,
    completed: base.completed || result.completed,
    bestAccuracy,
    bestScore: Math.max(base.bestScore, result.score),
    attempts: base.attempts + 1,
    stars,
    lastPlayedAt: result.timestamp,
  };
}

export function recomputeWorlds(progress: WitnessProgress): WitnessProgress {
  const worlds = { ...progress.worlds };
  for (let i = 0; i < WITNESS_WORLDS.length; i += 1) {
    const world = WITNESS_WORLDS[i];
    let completed = 0;
    for (const level of Object.values(progress.levels)) {
      if (worldFromLevelId(level.levelId) === world && level.completed) completed += 1;
    }
    const prevUnlocked = i === 0 || (worlds[WITNESS_WORLDS[i - 1]]?.completedCount ?? 0) >= LEVELS_PER_WORLD;
    worlds[world] = {
      world,
      unlocked: i === 0 ? true : prevUnlocked,
      completedCount: completed,
      totalCount: LEVELS_PER_WORLD,
      masteryCleared: completed >= LEVELS_PER_WORLD,
    };
  }
  return { ...progress, worlds, updatedAt: Date.now() };
}

export function recordAttempt(progress: WitnessProgress, result: WitnessAttemptResult): WitnessProgress {
  const prev = progress.levels[result.levelId];
  const nextLevels = { ...progress.levels, [result.levelId]: mergeLevel(prev, result) };
  return recomputeWorlds({ ...progress, levels: nextLevels, updatedAt: Date.now() });
}

export function mergeProgress(local: WitnessProgress, remote: WitnessProgress): WitnessProgress {
  const levels: Record<string, WitnessLevelProgress> = { ...local.levels };
  for (const [id, r] of Object.entries(remote.levels)) {
    const l = levels[id];
    if (!l) {
      levels[id] = r;
      continue;
    }
    levels[id] = {
      levelId: id,
      completed: l.completed || r.completed,
      bestAccuracy: Math.max(l.bestAccuracy, r.bestAccuracy),
      bestScore: Math.max(l.bestScore, r.bestScore),
      attempts: Math.max(l.attempts, r.attempts),
      stars: Math.max(l.stars, r.stars) as 0 | 1 | 2 | 3,
      lastPlayedAt: Math.max(l.lastPlayedAt ?? 0, r.lastPlayedAt ?? 0) || null,
    };
  }
  return recomputeWorlds({
    ...local,
    levels,
    totalKarma: Math.max(local.totalKarma, remote.totalKarma),
    reflections: Math.max(local.reflections, remote.reflections),
    updatedAt: Date.now(),
  });
}

export function loadProgress(): WitnessProgress {
  if (typeof localStorage === "undefined") return emptyProgress();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as WitnessProgress;
    if (!parsed || parsed.version !== 1) return emptyProgress();
    return recomputeWorlds({ ...emptyProgress(), ...parsed });
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: WitnessProgress): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* storage optional */
  }
}

export function loadSettings(): WitnessSettings {
  if (typeof localStorage === "undefined") return DEFAULT_WITNESS_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_WITNESS_SETTINGS;
    return { ...DEFAULT_WITNESS_SETTINGS, ...(JSON.parse(raw) as Partial<WitnessSettings>) };
  } catch {
    return DEFAULT_WITNESS_SETTINGS;
  }
}

export function saveSettings(settings: WitnessSettings): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* storage optional */
  }
}
