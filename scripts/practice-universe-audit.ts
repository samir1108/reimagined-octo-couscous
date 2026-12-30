import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  UNIVERSE_LEVELS,
  getUniversePractices,
  getUniverseStats,
} from "../src/lib/practice/universe/library";
import { TAXONOMY_DOMAINS, TAXONOMY_FAMILIES } from "../src/lib/practice/universe/taxonomy";
import type { PracticeLevel, PracticeSpec } from "../src/lib/practice/universe/types";

const TARGETS = {
  minFamilies: 12,
  minDomains: 160,
  minPracticesPerLevel: 10,
  minTotalPractices: 9600,
};

const practices = getUniversePractices();
const stats = getUniverseStats();

const duplicateIds = new Set<string>();
const seenIds = new Set<string>();
for (const practice of practices) {
  if (seenIds.has(practice.id)) duplicateIds.add(practice.id);
  seenIds.add(practice.id);
}

const duplicateTitles: { domainId: string; level: PracticeLevel; title: string; count: number }[] = [];
const missingFields: string[] = [];
const levelsBelowMinimum: { domainId: string; level: PracticeLevel; count: number }[] = [];
const domainsBelowMinimum: { domainId: string; total: number }[] = [];

for (const domain of TAXONOMY_DOMAINS) {
  const domainPractices = practices.filter((practice) => practice.domainId === domain.id);
  if (domainPractices.length < 60) {
    domainsBelowMinimum.push({ domainId: domain.id, total: domainPractices.length });
  }

  for (const level of UNIVERSE_LEVELS) {
    const levelPractices = domainPractices.filter((practice) => practice.level === level);
    if (levelPractices.length < TARGETS.minPracticesPerLevel) {
      levelsBelowMinimum.push({ domainId: domain.id, level, count: levelPractices.length });
    }
    const titles = new Map<string, number>();
    for (const practice of levelPractices) {
      const key = practice.name.trim().toLowerCase();
      titles.set(key, (titles.get(key) ?? 0) + 1);
    }
    for (const [title, count] of titles) {
      if (count > 1) duplicateTitles.push({ domainId: domain.id, level, title, count });
    }
  }

  for (const practice of domainPractices) {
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
  }
}

const perFamily = TAXONOMY_FAMILIES.map((family) => {
  const familyDomains = TAXONOMY_DOMAINS.filter((domain) => domain.familyId === family.id);
  return {
    id: family.id,
    name: family.name,
    domains: familyDomains.length,
    practices: practices.filter((practice: PracticeSpec) => practice.category === family.name).length,
  };
});

const meetsTargets =
  stats.families >= TARGETS.minFamilies &&
  stats.domains >= TARGETS.minDomains &&
  stats.practices >= TARGETS.minTotalPractices &&
  duplicateIds.size === 0 &&
  duplicateTitles.length === 0 &&
  levelsBelowMinimum.length === 0 &&
  domainsBelowMinimum.length === 0 &&
  missingFields.length === 0;

const report = {
  generatedAt: new Date().toISOString(),
  totals: { families: stats.families, domains: stats.domains, practices: stats.practices },
  targets: TARGETS,
  perLevel: stats.perLevel,
  perFamily,
  issues: {
    duplicateIds: [...duplicateIds],
    duplicateTitles,
    levelsBelowMinimum,
    domainsBelowMinimum,
    missingFields,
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

console.log("Practice Universe audit (v3)");
console.log("============================");
console.log(`Families : ${stats.families} (target >= ${TARGETS.minFamilies})`);
console.log(`Domains  : ${stats.domains} (target >= ${TARGETS.minDomains})`);
console.log(`Practices: ${stats.practices} (target >= ${TARGETS.minTotalPractices})`);
console.log("");
console.log("Per level:");
for (const level of UNIVERSE_LEVELS) {
  console.log(`  ${level}: ${stats.perLevel[level]}`);
}
console.log("");
console.log("Per family:");
for (const family of perFamily) {
  console.log(
    `  ${family.id.padEnd(24)} ${String(family.domains).padStart(3)} domains  ${String(family.practices).padStart(5)} practices`,
  );
}
console.log("");
console.log("Issues:");
console.log(`  duplicate ids             : ${duplicateIds.size}`);
console.log(`  duplicate titles          : ${duplicateTitles.length}`);
console.log(`  levels below ${TARGETS.minPracticesPerLevel}            : ${levelsBelowMinimum.length}`);
console.log(`  domains below 60 practices: ${domainsBelowMinimum.length}`);
console.log(`  incomplete practice fields: ${missingFields.length}`);
console.log("");
console.log(`Meets targets: ${meetsTargets ? "YES" : "NO"}`);

if (!meetsTargets) {
  process.exit(1);
}
