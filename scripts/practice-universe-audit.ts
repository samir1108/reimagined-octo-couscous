import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  UNIVERSE_LEVELS,
  getUniversePractices,
  getUniverseStats,
} from "../src/lib/practice/universe/library";
import { TAXONOMY_DOMAINS, TAXONOMY_FAMILIES } from "../src/lib/practice/universe/taxonomy";
import { MASTER_PROFILES } from "../src/lib/practice/universe/masters/roster";
import type { PracticeLevel } from "../src/lib/practice/universe/types";

const TARGETS = {
  families: 18,
  masters: 300,
  totalPractices: 3000,
  minPracticesPerMaster: 5,
  minCoAttributedPercent: 25,
};

const practices = getUniversePractices();
const stats = getUniverseStats();
const masterIds = new Set(TAXONOMY_DOMAINS.map((domain) => domain.id));

const duplicateIds = new Set<string>();
const seenIds = new Set<string>();
for (const practice of practices) {
  if (seenIds.has(practice.id)) duplicateIds.add(practice.id);
  seenIds.add(practice.id);
}

const duplicateTitles: { masterId: string; level: PracticeLevel; title: string; count: number }[] = [];
const missingFields: string[] = [];
const unresolvedMasterIds: string[] = [];
const mastersBelowMinimum: { masterId: string; total: number }[] = [];

for (const domain of TAXONOMY_DOMAINS) {
  const masterPractices = practices.filter((practice) => practice.domainId === domain.id);
  if (masterPractices.length < TARGETS.minPracticesPerMaster) {
    mastersBelowMinimum.push({ masterId: domain.id, total: masterPractices.length });
  }
  for (const level of UNIVERSE_LEVELS) {
    const levelPractices = masterPractices.filter((practice) => practice.level === level);
    const titles = new Map<string, number>();
    for (const practice of levelPractices) {
      const key = practice.name.trim().toLowerCase();
      titles.set(key, (titles.get(key) ?? 0) + 1);
    }
    for (const [title, count] of titles) {
      if (count > 1) duplicateTitles.push({ masterId: domain.id, level, title, count });
    }
  }
  for (const practice of masterPractices) {
    const complete =
      practice.name.trim().length > 0 &&
      practice.objective.trim().length > 10 &&
      practice.instructions.length >= 3 &&
      practice.instructions.length <= 6 &&
      practice.inputs.length >= 1 &&
      practice.outputs.length >= 1 &&
      practice.durationSec > 0 &&
      practice.progression.unlockCondition.trim().length > 5;
    if (!complete) missingFields.push(practice.id);
    const owners = practice.masterIds ?? [];
    if (owners.length === 0 || !owners.includes(practice.domainId)) {
      unresolvedMasterIds.push(practice.id);
    }
    for (const id of owners) {
      if (!masterIds.has(id)) unresolvedMasterIds.push(`${practice.id}->${id}`);
    }
  }
}

const coAttributed = practices.filter((practice) => (practice.masterIds?.length ?? 0) > 1).length;
const coAttributedPercent = practices.length > 0 ? Math.round((coAttributed / practices.length) * 100) : 0;

const perFamily = TAXONOMY_FAMILIES.map((family) => {
  const familyMasters = TAXONOMY_DOMAINS.filter((domain) => domain.familyId === family.id);
  return {
    id: family.id,
    name: family.name,
    masters: familyMasters.length,
    practices: practices.filter((practice) => practice.category === family.name).length,
  };
});

const perMaster = MASTER_PROFILES.map((profile) => ({
  id: profile.id,
  name: profile.name,
  category: profile.category,
  tier: profile.tier,
  practices: practices.filter((practice) => practice.domainId === profile.id).length,
}));

const meetsTargets =
  stats.families === TARGETS.families &&
  stats.domains === TARGETS.masters &&
  stats.practices === TARGETS.totalPractices &&
  duplicateIds.size === 0 &&
  duplicateTitles.length === 0 &&
  missingFields.length === 0 &&
  unresolvedMasterIds.length === 0 &&
  mastersBelowMinimum.length === 0 &&
  coAttributedPercent >= TARGETS.minCoAttributedPercent;

const report = {
  generatedAt: new Date().toISOString(),
  totals: { families: stats.families, masters: stats.domains, practices: stats.practices, coAttributed },
  targets: TARGETS,
  perLevel: stats.perLevel,
  perFamily,
  perMaster,
  issues: {
    duplicateIds: [...duplicateIds],
    duplicateTitles,
    mastersBelowMinimum,
    missingFields,
    unresolvedMasterIds,
  },
  meetsTargets,
};

const args = process.argv.slice(2);
const writeIndex = args.indexOf("--write");
const writePath = writeIndex >= 0 ? args[writeIndex + 1] : undefined;

if (writePath) {
  const absolute = resolve(process.cwd(), writePath);
  mkdirSync(dirname(absolute), { recursive: true });
  writeFileSync(absolute, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(`Report written: ${writePath}`);
}

console.log("Master Practice Universe audit (3K)");
console.log("===================================");
console.log(`Families : ${stats.families} (target = ${TARGETS.families})`);
console.log(`Masters  : ${stats.domains} (target = ${TARGETS.masters})`);
console.log(`Practices: ${stats.practices} (target = ${TARGETS.totalPractices})`);
console.log(`Co-taught: ${coAttributed} (${coAttributedPercent}%, target >= ${TARGETS.minCoAttributedPercent}%)`);
console.log("");
console.log("Per level:");
for (const level of UNIVERSE_LEVELS) {
  console.log(`  ${level}: ${stats.perLevel[level]}`);
}
console.log("");
console.log("Per family:");
for (const family of perFamily) {
  console.log(
    `  ${family.id.padEnd(26)} ${String(family.masters).padStart(3)} masters  ${String(family.practices).padStart(5)} practices`,
  );
}
console.log("");
console.log("Issues:");
console.log(`  duplicate ids               : ${duplicateIds.size}`);
console.log(`  duplicate titles            : ${duplicateTitles.length}`);
console.log(`  masters below ${TARGETS.minPracticesPerMaster} practices     : ${mastersBelowMinimum.length}`);
console.log(`  incomplete practice fields  : ${missingFields.length}`);
console.log(`  unresolved master ids       : ${unresolvedMasterIds.length}`);
console.log("");
console.log(`Meets targets: ${meetsTargets ? "YES" : "NO"}`);

if (!meetsTargets) {
  process.exit(1);
}
