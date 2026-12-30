import { PRIORITY_SEEDS_1 } from "./prioritySet1";
import { PRIORITY_SEEDS_2 } from "./prioritySet2";
import { BLUEPRINTS_SET_1 } from "./blueprintSet1";
import { BLUEPRINTS_SET_2 } from "./blueprintSet2";
import { BLUEPRINTS_SET_3 } from "./blueprintSet3";
import { BLUEPRINTS_SET_4 } from "./blueprintSet4";
import { mergeDomainSeeds, seedsFromBlueprints } from "./blueprints";
import type { DomainSeeds } from "./types";

export type { DomainSeeds, LevelSeeds } from "./types";
export type { DomainBlueprint, LevelSeedTitles } from "./blueprints";
export { PRIORITY_SEEDS_1 } from "./prioritySet1";
export { PRIORITY_SEEDS_2 } from "./prioritySet2";
export { BLUEPRINTS_SET_1 } from "./blueprintSet1";
export { BLUEPRINTS_SET_2 } from "./blueprintSet2";
export { BLUEPRINTS_SET_3 } from "./blueprintSet3";
export { BLUEPRINTS_SET_4 } from "./blueprintSet4";
export { mergeDomainSeeds, seedsFromBlueprints } from "./blueprints";

export const CURATED_DOMAIN_SEEDS: DomainSeeds = mergeDomainSeeds(
  PRIORITY_SEEDS_1,
  PRIORITY_SEEDS_2,
  seedsFromBlueprints(BLUEPRINTS_SET_1),
  seedsFromBlueprints(BLUEPRINTS_SET_2),
  seedsFromBlueprints(BLUEPRINTS_SET_3),
  seedsFromBlueprints(BLUEPRINTS_SET_4),
);
