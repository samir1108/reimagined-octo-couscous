import type {
  DomainProgressView,
  PracticeDomainDef,
  PracticeEvidenceEntry,
  PracticeEvidenceSummary,
  PracticeItem,
} from "./types";
import {
  PRACTICE_LEVELS,
  getPracticeDomain,
  practicesForDomain,
  practiceLevelIndex,
} from "./registry";

export type EvidenceMap = Record<string, PracticeEvidenceEntry>;

const STORAGE_KEY = "consciousos:practice-universe:evidence:v1";

export function readPracticeEvidence(): EvidenceMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as EvidenceMap;
  } catch {
    return {};
  }
}

export function writePracticeEvidence(map: EvidenceMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Evidence is helpful, never a hard dependency.
  }
}

export interface PracticeCompletionInput {
  practice: PracticeItem;
  selfReport: number;
  confidence: number;
  observations?: number;
  note?: string;
  integration?: string;
}

export function recordPracticeCompletion(
  map: EvidenceMap,
  input: PracticeCompletionInput,
): EvidenceMap {
  const previous = map[input.practice.id];
  const entry: PracticeEvidenceEntry = {
    practiceId: input.practice.id,
    domainId: input.practice.domainId,
    level: input.practice.level,
    completedAt: new Date().toISOString(),
    selfReport: clamp(input.selfReport, 0, 10),
    confidence: clamp(input.confidence, 0, 10),
    observations: input.observations,
    note: input.note,
    integration: input.integration,
    attempts: (previous?.attempts ?? 0) + 1,
  };
  return { ...map, [input.practice.id]: entry };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[], fallback = 0): number {
  if (values.length === 0) return fallback;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function summarizeEvidence(entries: PracticeEvidenceEntry[], total: number): PracticeEvidenceSummary {
  const uniqueDays = new Set(entries.map((entry) => entry.completedAt.slice(0, 10)));
  const withNotes = entries.filter((entry) => (entry.note ?? "").trim().length >= 8);
  const withIntegration = entries.filter((entry) => (entry.integration ?? "").trim().length > 0);
  return {
    completed: entries.length,
    consistency_score: round(Math.min(1, uniqueDays.size / 7)),
    self_report: round(average(entries.map((entry) => entry.selfReport), 0) / 10),
    performance_score: round(total > 0 ? entries.length / total : 0),
    understanding_score: round(entries.length > 0 ? withNotes.length / entries.length : 0),
    real_world_transfer: round(entries.length > 0 ? withIntegration.length / entries.length : 0),
    confidence: round(average(entries.map((entry) => entry.confidence), 0) / 10),
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export function nextPracticeForDomain(
  domain: PracticeDomainDef,
  evidence: EvidenceMap,
): PracticeItem {
  const practices = practicesForDomain(domain.id);
  const done = new Set(
    Object.values(evidence)
      .filter((entry) => entry.domainId === domain.id)
      .map((entry) => entry.practiceId),
  );
  const next = practices.find((practice) => !done.has(practice.id));
  if (next) return next;

  const lastLevel = domain.stages[domain.stages.length - 1]?.level ?? "L5";
  const lastPractice = practices.find((practice) => practice.level === lastLevel && practice.index === 5);
  return lastPractice ?? practices[practices.length - 1];
}

export function summarizeDomain(
  domain: PracticeDomainDef,
  evidence: EvidenceMap,
): DomainProgressView {
  const practices = practicesForDomain(domain.id);
  const entries = Object.values(evidence).filter((entry) => entry.domainId === domain.id);
  const completedIds = new Set(entries.map((entry) => entry.practiceId));
  const completed = completedIds.size;
  const total = practices.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const completedEntries = entries.filter((entry) => completedIds.has(entry.practiceId));
  const highestLevel = completedEntries.reduce<PracticeItem["level"]>((current, entry) => {
    const candidate = practices.find((practice) => practice.id === entry.practiceId)?.level ?? entry.level;
    return practiceLevelIndex(candidate) > practiceLevelIndex(current) ? candidate : current;
  }, "L0");

  const currentLevel = completed === 0 ? "L0" : highestLevel;
  const masteryStatus: DomainProgressView["masteryStatus"] =
    completed === 0 ? "not_started" : progress < 33 ? "developing" : progress < 75 ? "practising" : "integrating";

  return {
    domain,
    currentLevel,
    completed,
    total,
    progress,
    nextPractice: nextPracticeForDomain(domain, evidence),
    evidence: summarizeEvidence(completedEntries, total),
    masteryStatus,
  };
}

export function summarizeAllDomains(
  domains: PracticeDomainDef[],
  evidence: EvidenceMap,
): DomainProgressView[] {
  return domains.map((domain) => summarizeDomain(domain, evidence));
}

export type ExperienceMode = "guided" | "interactive" | "independent";

export interface AdaptedExperience {
  mode: ExperienceMode;
  minutes: number;
  short: boolean;
  attempts: number;
  guideLine: string;
  observePrompt: string;
  integrateOptions: string[];
}

export function adaptExperience(
  practice: PracticeItem,
  evidence: EvidenceMap,
  opts: { energy?: "low" | "medium" | "high"; availableMinutes?: number } = {},
): AdaptedExperience {
  const previous = evidence[practice.id];
  const attempts = previous?.attempts ?? 0;
  const confidence = previous?.confidence ?? 0;
  const short = opts.energy === "low" || (opts.availableMinutes !== undefined && opts.availableMinutes <= 2);
  const requested = opts.availableMinutes ?? practice.minutes;
  const minutes = Math.max(1, Math.min(short ? 2 : requested, short ? 2 : practice.minutes));
  const mode: ExperienceMode =
    attempts >= 2 && confidence >= 7 ? "independent" : attempts >= 1 ? "interactive" : "guided";

  const guideLine =
    mode === "independent"
      ? `You have practised this before. Stay with "${practice.title}" and let the observation lead.`
      : mode === "interactive"
        ? `Return to "${practice.title}" and notice what is different this time.`
        : `We will practise "${practice.title}" slowly, without forcing any result.`;

  const observePrompt =
    practice.widget === "focus"
      ? "What happened to your attention?"
      : practice.widget === "body"
        ? "What did the body reveal?"
        : practice.widget === "knowledge"
          ? "What is clearer now?"
          : practice.widget === "decision" || practice.widget === "simulation"
            ? "What changed in how you see the situation?"
            : "What did you notice?";

  const integrateOptions = integrateOptionsFor(practice);

  return { mode, minutes, short, attempts, guideLine, observePrompt, integrateOptions };
}

function integrateOptionsFor(practice: PracticeItem): string[] {
  switch (practice.widget) {
    case "focus":
      return ["Reading", "Working", "Listening", "Walking"];
    case "body":
    case "movement":
      return ["Sitting at my desk", "Before sleep", "After waking", "During a walk"];
    case "knowledge":
      return ["Notice it today", "Write one line", "Explain it to someone", "Connect it to a decision"];
    case "decision":
    case "simulation":
      return ["A current decision", "A difficult conversation", "A project", "A daily choice"];
    case "observation":
      return ["A meal", "A walk", "A conversation", "A quiet pause"];
    case "social":
      return ["With a friend", "At work", "With family", "In a message"];
    default:
      return ["A conversation", "A piece of work", "A quiet moment", "A commitment"];
  }
}

export function levelProgressLabel(domain: PracticeDomainDef, evidence: EvidenceMap, level: PracticeItem["level"]): string {
  const target = domain.stages.find((stage) => stage.level === level);
  if (!target) return "0 / 5";
  const done = practicesForDomain(domain.id).filter(
    (practice) => practice.level === level && Boolean(evidence[practice.id]),
  ).length;
  return `${done} / ${target.practices.length}`;
}

export function getDomainOrThrow(domainId: string): PracticeDomainDef {
  const domain = getPracticeDomain(domainId);
  if (!domain) throw new Error(`Unknown practice domain: ${domainId}`);
  return domain;
}

export function nextLevel(level: PracticeItem["level"]): PracticeItem["level"] {
  const index = practiceLevelIndex(level);
  return PRACTICE_LEVELS[Math.min(PRACTICE_LEVELS.length - 1, index + 1)];
}
