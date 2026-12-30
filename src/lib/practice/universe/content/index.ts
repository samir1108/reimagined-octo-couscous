import { PRIORITY_SEEDS_1 } from "./prioritySet1";
import { PRIORITY_SEEDS_2 } from "./prioritySet2";
import type { DomainSeeds } from "./types";

export type { DomainSeeds, LevelSeeds } from "./types";
export { PRIORITY_SEEDS_1 } from "./prioritySet1";
export { PRIORITY_SEEDS_2 } from "./prioritySet2";

export const CURATED_DOMAIN_SEEDS: DomainSeeds = {
  ...PRIORITY_SEEDS_1,
  ...PRIORITY_SEEDS_2,
};
