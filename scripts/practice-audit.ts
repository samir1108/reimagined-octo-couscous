import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  PRACTICE_DOMAINS,
  PRACTICE_FAMILIES,
  PRACTICES,
} from "../src/lib/practice/universe/registry";

const LEVELS = ["L0", "L1", "L2", "L3", "L4", "L5"] as const;

const TARGETS = {
  minFamilies: 12,
  minDomains: 160,
  minPracticesPerLevel: 10,
  minTotalPractices: 9600,
};

type Level = (typeof LEVELS)[number];

interface FamilyReport {
  id: string;
  name: string;
  domains: number;
  practices: number;
}

interface AuditReport {
  generatedAt: string;
  totals: {
    families: number;
    domains: number;
    practices: number;
  };
  targets: typeof TARGETS;
  meetsTargets: boolean;
  perLevel: Record<Level, number>;
  perFamily: FamilyReport[];
  issues: {
    duplicateTitles: { domainId: string; title: string; count: number }[];
    levelsBelowMinimum: { domainId: string; level: Level; count: number }[];
    domainsBelowMinimum: { domainId: string; total: number }[];
    duplicateIds: string[];
  };
}

function buildReport(): AuditReport {
  const perLevel = Object.fromEntries(LEVELS.map((level) => [level, 0])) as Record<Level, number>;
  const duplicateTitles: AuditReport["issues"]["duplicateTitles"] = [];
  const levelsBelowMinimum: AuditReport["issues"]["levelsBelowMinimum"] = [];
  const domainsBelowMinimum: AuditReport["issues"]["domainsBelowMinimum"] = [];
  const idCounts = new Map<string, number>();

  for (const practice of PRACTICES) {
    perLevel[practice.level] += 1;
    idCounts.set(practice.id, (idCounts.get(practice.id) ?? 0) + 1);
  }

  for (const domain of PRACTICE_DOMAINS) {
    const domainPractices = PRACTICES.filter((practice) => practice.domainId === domain.id);
    if (domainPractices.length < TARGETS.minPracticesPerLevel * LEVELS.length) {
      domainsBelowMinimum.push({ domainId: domain.id, total: domainPractices.length });
    }

    for (const level of LEVELS) {
      const levelCount = domainPractices.filter((practice) => practice.level === level).length;
      if (levelCount < TARGETS.minPracticesPerLevel) {
        levelsBelowMinimum.push({ domainId: domain.id, level, count: levelCount });
      }
    }

    const titles = new Map<string, number>();
    for (const practice of domainPractices) {
      const key = practice.title.trim().toLowerCase();
      titles.set(key, (titles.get(key) ?? 0) + 1);
    }
    for (const [title, count] of titles) {
      if (count > 1) duplicateTitles.push({ domainId: domain.id, title, count });
    }
  }

  const perFamily: FamilyReport[] = PRACTICE_FAMILIES.map((family) => {
    const domains = PRACTICE_DOMAINS.filter((domain) => domain.familyId === family.id);
    return {
      id: family.id,
      name: family.name,
      domains: domains.length,
      practices: PRACTICES.filter((practice) => practice.familyId === family.id).length,
    };
  });

  const totals = {
    families: PRACTICE_FAMILIES.length,
    domains: PRACTICE_DOMAINS.length,
    practices: PRACTICES.length,
  };

  const meetsTargets =
    totals.families >= TARGETS.minFamilies &&
    totals.domains >= TARGETS.minDomains &&
    totals.practices >= TARGETS.minTotalPractices &&
    duplicateTitles.length === 0 &&
    levelsBelowMinimum.length === 0 &&
    duplicateIdsCount(idCounts) === 0;

  return {
    generatedAt: new Date().toISOString(),
    totals,
    targets: TARGETS,
    meetsTargets,
    perLevel,
    perFamily,
    issues: {
      duplicateTitles,
      levelsBelowMinimum,
      domainsBelowMinimum,
      duplicateIds: [...idCounts.entries()].filter(([, count]) => count > 1).map(([id]) => id),
    },
  };
}

function duplicateIdsCount(counts: Map<string, number>): number {
  return [...counts.values()].filter((count) => count > 1).length;
}

function printReport(report: AuditReport): void {
  console.log("Practice Universe audit");
  console.log("=======================");
  console.log(`Families : ${report.totals.families} (target >= ${report.targets.minFamilies})`);
  console.log(`Domains  : ${report.totals.domains} (target >= ${report.targets.minDomains})`);
  console.log(`Practices: ${report.totals.practices} (target >= ${report.targets.minTotalPractices})`);
  console.log("");
  console.log("Per level:");
  for (const level of LEVELS) {
    console.log(`  ${level}: ${report.perLevel[level]}`);
  }
  console.log("");
  console.log("Per family:");
  for (const family of report.perFamily) {
    console.log(`  ${family.id.padEnd(24)} ${String(family.domains).padStart(3)} domains  ${String(family.practices).padStart(5)} practices`);
  }
  console.log("");
  console.log("Issues:");
  console.log(`  duplicate titles in domain : ${report.issues.duplicateTitles.length}`);
  console.log(`  levels below ${report.targets.minPracticesPerLevel} practices  : ${report.issues.levelsBelowMinimum.length}`);
  console.log(`  domains below level min    : ${report.issues.domainsBelowMinimum.length}`);
  console.log(`  duplicate practice ids     : ${report.issues.duplicateIds.length}`);
  console.log("");
  console.log(`Meets targets: ${report.meetsTargets ? "YES" : "NO"}`);
}

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const writeIndex = args.indexOf("--write");
const writePath = writeIndex >= 0 ? args[writeIndex + 1] : undefined;

const report = buildReport();

if (writePath) {
  const absolute = resolve(process.cwd(), writePath);
  mkdirSync(dirname(absolute), { recursive: true });
  writeFileSync(absolute, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(`Report written: ${writePath}`);
}

printReport(report);

if (strict && !report.meetsTargets) {
  process.exit(1);
}
