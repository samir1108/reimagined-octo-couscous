import type { PracticeSeed } from "../composer";
import type { PracticeLevel } from "../types";

export type LevelSeeds = Partial<Record<PracticeLevel, PracticeSeed[]>>;
export type DomainSeeds = Record<string, LevelSeeds>;
