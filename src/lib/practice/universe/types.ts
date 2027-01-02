export type PracticeLevel = "L0" | "L1" | "L2" | "L3" | "L4" | "L5";

export type PracticeWidgetKind =
  | "focus"
  | "breath"
  | "body"
  | "knowledge"
  | "observation"
  | "reflection"
  | "decision"
  | "movement"
  | "social"
  | "simulation";

export interface PracticeStageDef {
  level: PracticeLevel;
  name: string;
  focus: string;
  practices: string[];
}

export interface PracticeDomainDef {
  id: string;
  number: number;
  slug: string;
  name: string;
  family: string;
  familyId: string;
  objective: string;
  widget: PracticeWidgetKind;
  stages: PracticeStageDef[];
  metrics: string[];
  safetyNote?: string;
}

export interface PracticeItem {
  id: string;
  domainId: string;
  domainName: string;
  domainNumber: number;
  family: string;
  familyId: PracticeDomainDef["familyId"];
  level: PracticeLevel;
  levelName: string;
  title: string;
  index: number;
  minutes: number;
  widget: PracticeWidgetKind;
  metrics: string[];
}

export interface PracticeEvidenceEntry {
  practiceId: string;
  domainId: string;
  level: PracticeLevel;
  completedAt: string;
  selfReport: number;
  confidence: number;
  attempts?: number;
  observations?: number;
  note?: string;
  integration?: string;
}

export interface PracticeEvidenceSummary {
  completed: number;
  consistency_score: number;
  self_report: number;
  performance_score: number;
  understanding_score: number;
  real_world_transfer: number;
  confidence: number;
}

export interface DomainProgressView {
  domain: PracticeDomainDef;
  currentLevel: PracticeLevel;
  completed: number;
  total: number;
  progress: number;
  nextPractice: PracticeItem;
  evidence: PracticeEvidenceSummary;
  masteryStatus: "not_started" | "developing" | "practising" | "integrating";
}

export interface PracticeEvidenceEntryV3 {
  practiceId: string;
  domainId: string;
  level: PracticeLevel;
  completedAt: string;
  selfReport: number;
  confidence: number;
  attempts: number;
  observations?: number;
  note?: string;
  integration?: string;
  durationSec?: number;
  source?: "practice" | "v1-migration";
}

export interface PracticeEvidenceV3 {
  version: 3;
  updatedAt: string;
  entries: Record<string, PracticeEvidenceEntryV3>;
}

export type PracticeType =
  | "guided"
  | "interactive"
  | "independent"
  | "inquiry"
  | "contemplation"
  | "movement"
  | "writing"
  | "reflection";

export type PracticeDifficulty = 1 | 2 | 3 | 4 | 5;

export interface PracticeSpec {
  id: string;
  domainId: string;
  level: PracticeLevel;
  name: string;
  category: string;
  difficulty: PracticeDifficulty;
  durationSec: number;
  practiceType: PracticeType;
  objective: string;
  instructions: string[];
  inputs: string[];
  outputs: string[];
  progression: {
    nextLevel: PracticeLevel | null;
    unlockCondition: string;
  };
  widget: PracticeWidgetKind;
  tags?: string[];
  masterIds?: string[];
  source?: string;
}
