import { LEVELS_PER_WORLD, WITNESS_MECHANICS, WITNESS_WORLDS } from "../constants";
import type { WitnessLevel, WitnessTier, WitnessWorldId } from "../types";

export const WORLD_PREFIX: Record<WitnessWorldId, string> = {
  arrival: "w1",
  garden: "w2",
  sea: "w3",
  maze: "w4",
  mirror: "w5",
  valley: "w6",
  sanctuary: "w7",
};

export function expectedLevelId(world: WitnessWorldId, index: number): string {
  return `${WORLD_PREFIX[world]}-l${String(index).padStart(2, "0")}`;
}

export function expectedTier(index: number): WitnessTier {
  if (index <= 5) return "intro";
  if (index <= 10) return "skill";
  return "mastery";
}

export function validateLevel(level: WitnessLevel): string[] {
  const errors: string[] = [];

  if (!WITNESS_WORLDS.includes(level.world)) errors.push(`unknown world: ${level.world}`);
  else if (level.id !== expectedLevelId(level.world, level.index)) {
    errors.push(`id "${level.id}" does not match ${expectedLevelId(level.world, level.index)}`);
  }

  if (!Number.isInteger(level.index) || level.index < 1 || level.index > LEVELS_PER_WORLD) {
    errors.push(`index out of range: ${level.index}`);
  }

  if (level.title.trim().length < 3) errors.push("title too short");
  if (level.objective.trim().length < 8) errors.push("objective too short");

  if (!WITNESS_MECHANICS.includes(level.primary)) errors.push(`unknown primary mechanic: ${level.primary}`);
  if (level.secondary && !WITNESS_MECHANICS.includes(level.secondary)) {
    errors.push(`unknown secondary mechanic: ${level.secondary}`);
  }
  if (level.secondary && level.secondary === level.primary) {
    errors.push("secondary mechanic must differ from primary");
  }

  if (level.tier !== expectedTier(level.index)) {
    errors.push(`tier "${level.tier}" should be "${expectedTier(level.index)}" for level ${level.index}`);
  }

  if (!Number.isFinite(level.seed)) errors.push("seed must be a finite number");
  if (level.durationSeconds !== undefined && !(level.durationSeconds > 0)) {
    errors.push("durationSeconds must be positive");
  }

  const { silver, gold } = level.starThresholds ?? { silver: 0, gold: 0 };
  if (!(silver >= 0 && gold > silver && gold <= 100)) {
    errors.push(`star thresholds invalid: silver=${silver}, gold=${gold}`);
  }

  if (!level.config || typeof level.config !== "object") errors.push("config must be an object");

  return errors;
}

export function validateLevelSet(levels: readonly WitnessLevel[]): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const ids = new Set<string>();
  const byWorld = new Map<WitnessWorldId, Set<number>>();

  for (const level of levels) {
    if (ids.has(level.id)) errors.push(`duplicate id: ${level.id}`);
    ids.add(level.id);

    for (const e of validateLevel(level)) errors.push(`${level.id}: ${e}`);

    if (!byWorld.has(level.world)) byWorld.set(level.world, new Set());
    byWorld.get(level.world)!.add(level.index);
  }

  for (const world of WITNESS_WORLDS) {
    const set = byWorld.get(world);
    if (!set) {
      errors.push(`world ${world} has no levels`);
      continue;
    }
    for (let i = 1; i <= LEVELS_PER_WORLD; i += 1) {
      if (!set.has(i)) errors.push(`world ${world} is missing level ${i}`);
    }
    if (set.size !== LEVELS_PER_WORLD) errors.push(`world ${world} has ${set.size} levels, expected ${LEVELS_PER_WORLD}`);
  }

  if (levels.length !== WITNESS_WORLDS.length * LEVELS_PER_WORLD) {
    errors.push(`expected ${WITNESS_WORLDS.length * LEVELS_PER_WORLD} levels, got ${levels.length}`);
  }

  const mechanics = new Set(levels.map((l) => l.primary));
  if (mechanics.size < 12) errors.push(`only ${mechanics.size} primary mechanics used, expected all 12`);

  return { ok: errors.length === 0, errors };
}
