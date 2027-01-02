import { getLevelDef, nextLevelOf, type PracticeLevelName } from "./levels";
import { UNIVERSE_LEVELS, getDomainPractices } from "./library";
import { TAXONOMY_DOMAINS, getTaxonomyDomain } from "./taxonomy";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeLevel,
  PracticeSpec,
} from "./types";

export const LEVEL_GATE_CRITERIA = {
  minAverageSelfReport: 6,
  minIntegrations: 1,
  completionRatio: 0.6,
} as const;

export function requiredCompletedForLevel(levelTotal: number): number {
  return Math.max(1, Math.ceil(levelTotal * LEVEL_GATE_CRITERIA.completionRatio));
}

export type DomainMasteryStatus =
  | "not_started"
  | "developing"
  | "practising"
  | "integrating"
  | "mastered";

export interface LevelGateCriterion {
  id: "completion" | "self_report" | "integration";
  label: string;
  met: boolean;
  detail: string;
}

export interface DomainLevelProgress {
  level: PracticeLevel;
  name: PracticeLevelName;
  total: number;
  completed: number;
  percent: number;
  unlocked: boolean;
  criteriaMet: boolean;
  criteria: LevelGateCriterion[];
  nextPracticeId: string | null;
}

export interface DomainProgression {
  domainId: string;
  domainName: string;
  familyId: string;
  currentLevel: PracticeLevel;
  highestCompletedLevel: PracticeLevel | null;
  total: number;
  completed: number;
  percent: number;
  status: DomainMasteryStatus;
  levels: DomainLevelProgress[];
  masteredLevels: PracticeLevel[];
  nextPractice: PracticeSpec | null;
  nextLevelUnlockHint: string;
}

function buildCriteria(
  levelEntries: PracticeEvidenceEntryV3[],
  requiredCompleted: number,
): LevelGateCriterion[] {
  const completed = levelEntries.length;
  const average =
    completed === 0
      ? 0
      : levelEntries.reduce((sum, entry) => sum + entry.selfReport, 0) / completed;
  const integrations = levelEntries.filter(
    (entry) => (entry.integration ?? "").trim().length > 0,
  ).length;

  return [
    {
      id: "completion",
      label: `Complete ${requiredCompleted} practices`,
      met: completed >= requiredCompleted,
      detail: `${Math.min(completed, requiredCompleted)}/${requiredCompleted}`,
    },
    {
      id: "self_report",
      label: `Average self-report ${LEVEL_GATE_CRITERIA.minAverageSelfReport}+`,
      met: completed > 0 && average >= LEVEL_GATE_CRITERIA.minAverageSelfReport,
      detail: `${average.toFixed(1)}/10`,
    },
    {
      id: "integration",
      label: `Integrate at least ${LEVEL_GATE_CRITERIA.minIntegrations} practice`,
      met: integrations >= LEVEL_GATE_CRITERIA.minIntegrations,
      detail: `${integrations}/${LEVEL_GATE_CRITERIA.minIntegrations}`,
    },
  ];
}

function buildDomainProgression(
  domain: { id: string; name: string; familyId: string },
  entries: PracticeEvidenceEntryV3[],
): DomainProgression {
  const specs = getDomainPractices(domain.id);
  const completedIds = new Set(entries.map((entry) => entry.practiceId));
  const entriesByLevel = new Map<PracticeLevel, PracticeEvidenceEntryV3[]>();
  for (const level of UNIVERSE_LEVELS) entriesByLevel.set(level, []);

  const specById = new Map(specs.map((spec) => [spec.id, spec]));
  for (const entry of entries) {
    const spec = specById.get(entry.practiceId);
    if (!spec) continue;
    const bucket = entriesByLevel.get(spec.level);
    if (bucket) bucket.push(entry);
  }

  const specsByLevel = new Map<PracticeLevel, PracticeSpec[]>();
  for (const level of UNIVERSE_LEVELS) {
    specsByLevel.set(
      level,
      specs.filter((spec) => spec.level === level),
    );
  }

  const criteriaByLevel = new Map<PracticeLevel, LevelGateCriterion[]>();
  const criteriaMetByLevel = new Map<PracticeLevel, boolean>();
  const completedByLevel = new Map<PracticeLevel, number>();

  for (const level of UNIVERSE_LEVELS) {
    const levelEntries = entriesByLevel.get(level) ?? [];
    const levelTotal = (specsByLevel.get(level) ?? []).length;
    const criteria = buildCriteria(levelEntries, requiredCompletedForLevel(levelTotal));
    criteriaByLevel.set(level, criteria);
    criteriaMetByLevel.set(
      level,
      criteria.every((criterion) => criterion.met),
    );
    completedByLevel.set(level, levelEntries.length);
  }

  let highestCompletedIndex = -1;
  for (let index = 0; index < UNIVERSE_LEVELS.length; index += 1) {
    if ((completedByLevel.get(UNIVERSE_LEVELS[index]) ?? 0) > 0) highestCompletedIndex = index;
  }
  const highestCompletedLevel =
    highestCompletedIndex >= 0 ? UNIVERSE_LEVELS[highestCompletedIndex] : null;

  const unlockedByLevel = new Map<PracticeLevel, boolean>();
  for (let index = 0; index < UNIVERSE_LEVELS.length; index += 1) {
    const level = UNIVERSE_LEVELS[index];
    const previous = index > 0 ? UNIVERSE_LEVELS[index - 1] : null;
    const unlocked =
      index === 0 ||
      index <= highestCompletedIndex ||
      Boolean(previous && criteriaMetByLevel.get(previous));
    unlockedByLevel.set(level, unlocked);
  }

  let currentIndex = 0;
  for (let index = 0; index < UNIVERSE_LEVELS.length; index += 1) {
    if (unlockedByLevel.get(UNIVERSE_LEVELS[index])) currentIndex = index;
  }
  const currentLevel = UNIVERSE_LEVELS[currentIndex];

  const total = specs.length;
  const completed = specs.filter((spec) => completedIds.has(spec.id)).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const status: DomainMasteryStatus =
    completed === 0
      ? "not_started"
      : completed >= total
        ? "mastered"
        : percent < 25
          ? "developing"
          : percent < 60
            ? "practising"
            : "integrating";

  const levels: DomainLevelProgress[] = UNIVERSE_LEVELS.map((level) => {
    const levelSpecs = specsByLevel.get(level) ?? [];
    const levelCompleted = levelSpecs.filter((spec) => completedIds.has(spec.id)).length;
    return {
      level,
      name: getLevelDef(level).name,
      total: levelSpecs.length,
      completed: levelCompleted,
      percent: levelSpecs.length > 0 ? Math.round((levelCompleted / levelSpecs.length) * 100) : 0,
      unlocked: Boolean(unlockedByLevel.get(level)),
      criteriaMet: Boolean(criteriaMetByLevel.get(level)),
      criteria: criteriaByLevel.get(level) ?? [],
      nextPracticeId:
        levelSpecs.find((spec) => !completedIds.has(spec.id))?.id ?? null,
    };
  });

  const currentSpecs = specsByLevel.get(currentLevel) ?? [];
  let nextPractice: PracticeSpec | null =
    currentSpecs.find((spec) => !completedIds.has(spec.id)) ?? null;

  if (!nextPractice && !(currentLevel === "L5" && completed >= total)) {
    const currentEntries = entriesByLevel.get(currentLevel) ?? [];
    if (currentEntries.length > 0) {
      let lowest = currentEntries[0];
      for (const entry of currentEntries) {
        if (entry.selfReport < lowest.selfReport) lowest = entry;
      }
      nextPractice = specById.get(lowest.practiceId) ?? null;
    }
  }

  const nextLevel = nextLevelOf(currentLevel);
  const currentCriteriaMet = Boolean(criteriaMetByLevel.get(currentLevel));
  const currentRequired = requiredCompletedForLevel(currentSpecs.length);
  const nextLevelUnlockHint =
    nextLevel === null
      ? "Mastery level: complete all practices to finish this master."
      : currentCriteriaMet
        ? `Level ${nextLevel} is unlocked.`
        : `Complete ${currentRequired} ${currentLevel} practices with self-report ${LEVEL_GATE_CRITERIA.minAverageSelfReport}+ and one integration to unlock ${nextLevel}.`;

  return {
    domainId: domain.id,
    domainName: domain.name,
    familyId: domain.familyId,
    currentLevel,
    highestCompletedLevel,
    total,
    completed,
    percent,
    status,
    levels,
    masteredLevels: UNIVERSE_LEVELS.filter((level) => Boolean(criteriaMetByLevel.get(level))),
    nextPractice,
    nextLevelUnlockHint,
  };
}

export function domainProgression(
  domainId: string,
  evidence: PracticeEvidenceV3,
): DomainProgression | null {
  const domain = getTaxonomyDomain(domainId);
  if (!domain) return null;
  const entries = Object.values(evidence.entries).filter(
    (entry) => entry.domainId === domainId,
  );
  return buildDomainProgression(domain, entries);
}

export function allDomainProgressions(evidence: PracticeEvidenceV3): DomainProgression[] {
  const byDomain = new Map<string, PracticeEvidenceEntryV3[]>();
  for (const entry of Object.values(evidence.entries)) {
    const bucket = byDomain.get(entry.domainId);
    if (bucket) bucket.push(entry);
    else byDomain.set(entry.domainId, [entry]);
  }
  return TAXONOMY_DOMAINS.map((domain) =>
    buildDomainProgression(domain, byDomain.get(domain.id) ?? []),
  );
}

export function nextPracticeForDomain(
  domainId: string,
  evidence: PracticeEvidenceV3,
): PracticeSpec | null {
  return domainProgression(domainId, evidence)?.nextPractice ?? null;
}
