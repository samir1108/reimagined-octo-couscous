import type { PracticeLevel } from "../types";
import type { DomainSeeds, LevelSeeds } from "./types";

const LEVELS: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

export type LevelSeedTitles = Partial<Record<PracticeLevel, readonly string[]>>;

export interface DomainBlueprint {
  domainId: string;
  levelSeeds: LevelSeedTitles;
}

export function seedsFromBlueprints(blueprints: readonly DomainBlueprint[]): DomainSeeds {
  const out: DomainSeeds = {};
  for (const blueprint of blueprints) {
    const levels: LevelSeeds = {};
    for (const level of LEVELS) {
      const titles = blueprint.levelSeeds[level] ?? [];
      if (titles.length === 0) continue;
      levels[level] = titles.map((name) => ({ name }));
    }
    out[blueprint.domainId] = levels;
  }
  return out;
}

export function mergeDomainSeeds(...sets: DomainSeeds[]): DomainSeeds {
  const merged: DomainSeeds = {};
  for (const set of sets) {
    for (const [domainId, levels] of Object.entries(set)) {
      const target = merged[domainId] ?? {};
      for (const level of LEVELS) {
        const incoming = levels[level] ?? [];
        if (incoming.length === 0) continue;
        const current = target[level] ?? [];
        const seen = new Set(current.map((seed) => seed.name.trim().toLowerCase()));
        const additions = incoming.filter((seed) => {
          const key = seed.name.trim().toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        target[level] = [...current, ...additions];
      }
      merged[domainId] = target;
    }
  }
  return merged;
}
