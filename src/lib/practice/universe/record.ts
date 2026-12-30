import { selectPractice, type AdaptiveSession } from "./adaptive";
import type { DomainProgression } from "./progression";
import { domainProgression } from "./progression";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeLevel,
  PracticeSpec,
} from "./types";

export interface RecordCompletionInput {
  evidence: PracticeEvidenceV3;
  practice: PracticeSpec;
  selfReport: number;
  confidence: number;
  integration?: string;
  note?: string;
  observations?: number;
  durationSec?: number;
  now?: Date;
}

export interface RecordCompletionResult {
  evidence: PracticeEvidenceV3;
  entry: PracticeEvidenceEntryV3;
  attempts: number;
  progression: DomainProgression | null;
  nextPractice: PracticeSpec | null;
  nextSession: AdaptiveSession | null;
  unlockedLevel: PracticeLevel | null;
}

export function recordPracticeCompletion(input: RecordCompletionInput): RecordCompletionResult {
  const now = input.now ?? new Date();
  const timestamp = now.toISOString();
  const previous = input.evidence.entries[input.practice.id];
  const attempts = (previous?.attempts ?? 0) + 1;

  const entry: PracticeEvidenceEntryV3 = {
    practiceId: input.practice.id,
    domainId: input.practice.domainId,
    level: input.practice.level,
    completedAt: timestamp,
    selfReport: input.selfReport,
    confidence: input.confidence,
    attempts,
    observations:
      input.observations !== undefined && input.observations > 0
        ? input.observations
        : undefined,
    note: input.note?.trim() ? input.note.trim() : undefined,
    integration: input.integration?.trim() ? input.integration.trim() : undefined,
    durationSec: input.durationSec,
    source: "practice",
  };

  const nextEvidence: PracticeEvidenceV3 = {
    version: 3,
    updatedAt: timestamp,
    entries: { ...input.evidence.entries, [entry.practiceId]: entry },
  };

  const before = domainProgression(input.practice.domainId, input.evidence);
  const progression = domainProgression(input.practice.domainId, nextEvidence);
  const unlockedLevel =
    progression && before && progression.currentLevel !== before.currentLevel
      ? progression.currentLevel
      : null;

  const nextSession =
    selectPractice(nextEvidence, { now, domainId: input.practice.domainId }) ??
    selectPractice(nextEvidence, { now });

  return {
    evidence: nextEvidence,
    entry,
    attempts,
    progression,
    nextPractice: progression?.nextPractice ?? null,
    nextSession,
    unlockedLevel,
  };
}
