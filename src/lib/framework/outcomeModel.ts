/**
 * outcomeModel.ts — the outcome → model loop (P3).
 *
 * Every universe sitting records `universe:<domain>` in the outcome ledger.
 * This module folds those outcomes into the framework:
 *   - H-12 capacities: an unmeasured capacity with helped-outcomes becomes an
 *     INFERRED reading (helped-rate × 10), never "measured".
 *   - V sub-dimensions: helped-rate per mapped domain produces V sub-dimension
 *     scores for buildVLevelAssessment().
 *   - Loop tags on outcomes map to the seven core loops.
 *
 * Helped answers: yes = 1, somewhat = 0.5, no = 0. Unanswered sittings count
 * as sessions (they show engagement) but not as helped evidence.
 */

import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import { getSessionDomain } from "@/lib/session/universe/taxonomy";
import type { SessionDomainId } from "@/lib/session/universe/types";
import { capacityStage, type CapacityId, type CapacityReading } from "./capacities";
import { buildVLevelAssessment, type VLevelAssessment, type VSubdimensionId } from "./vLevel21";
import { coreLoopsFromLoopIds, type CoreLoopId } from "./loops";

export const CAPACITY_DOMAINS: Record<CapacityId, SessionDomainId[]> = {
  awareness: ["observation", "thought", "self_inquiry", "memory"],
  stillness: ["yogic", "breath", "sleep", "attention"],
  presence: ["body", "breath", "observation", "energy"],
  inquiry: ["self_inquiry", "beliefs", "identity", "memory"],
  equanimity: ["emotion", "regulation", "stress", "shadow"],
  compassion: ["compassion", "relationship", "communication"],
  wisdom: ["beliefs", "self_inquiry", "purpose", "integration", "thought"],
  courage: ["discipline", "communication", "shadow", "purpose"],
  patience: ["integration", "habits", "regulation", "sleep"],
  humility: ["shadow", "identity", "self_inquiry", "beliefs"],
  generosity: ["compassion", "relationship", "purpose"],
  dedication: ["discipline", "habits", "focus", "attention"],
};

export const SUBDIMENSION_DOMAINS: Record<VSubdimensionId, SessionDomainId[]> = {
  thoughtAwareness: ["observation", "thought", "attention", "focus", "memory"],
  emotionalPresence: ["emotion", "regulation", "compassion", "shadow"],
  bodyAwareness: ["body", "breath", "sleep", "energy", "stress"],
  relationalClarity: ["relationship", "communication", "compassion"],
  situationalResponse: ["regulation", "discipline", "habits", "stress", "integration"],
  selfInquiryDepth: ["self_inquiry", "identity", "beliefs", "observation", "memory"],
  formIdentification: ["identity", "shadow", "beliefs", "self_inquiry"],
};

function helpedScore(helped: OutcomeRecord["helped"]): number | null {
  if (helped === "yes") return 1;
  if (helped === "somewhat") return 0.5;
  if (helped === "no") return 0;
  return null;
}

/** The universe domain carried by `universe:<domain>`, or null for other outcomes. */
export function universeDomainOf(practiceId: string): SessionDomainId | null {
  if (!practiceId.startsWith("universe:")) return null;
  const domain = practiceId.slice("universe:".length);
  return getSessionDomain(domain) ? (domain as SessionDomainId) : null;
}

interface Tally {
  sessions: number;
  answered: number;
  helpedSum: number;
}

const emptyTally = (): Tally => ({ sessions: 0, answered: 0, helpedSum: 0 });

function addOutcome(tally: Tally, record: OutcomeRecord): void {
  tally.sessions += 1;
  const score = helpedScore(record.helped);
  if (score !== null) {
    tally.answered += 1;
    tally.helpedSum += score;
  }
}

function rate(tally: Tally): number | null {
  if (tally.answered === 0) return null;
  return Math.round((tally.helpedSum / tally.answered) * 100) / 100;
}

export interface DomainOutcomeEvidence {
  domain: SessionDomainId;
  sessions: number;
  answered: number;
  /** 0–1, or null when no sitting was rated. */
  helpedRate: number | null;
}

/** Aggregate universe outcomes by domain. Only `universe:<domain>` rows count. */
export function outcomeEvidenceByDomain(outcomes: readonly OutcomeRecord[]): DomainOutcomeEvidence[] {
  const byDomain = new Map<SessionDomainId, Tally>();
  for (const record of outcomes) {
    const domain = universeDomainOf(record.practiceId);
    if (!domain) continue;
    const tally = byDomain.get(domain) ?? emptyTally();
    addOutcome(tally, record);
    byDomain.set(domain, tally);
  }
  return [...byDomain.entries()]
    .map(([domain, tally]) => ({
      domain,
      sessions: tally.sessions,
      answered: tally.answered,
      helpedRate: rate(tally),
    }))
    .sort((a, b) => b.sessions - a.sessions || a.domain.localeCompare(b.domain));
}

export interface CapacityOutcomeEvidence {
  capacity: CapacityId;
  sessions: number;
  answered: number;
  helpedRate: number | null;
  domains: SessionDomainId[];
}

/** Fold unrated/helped universe outcomes into each capacity's mapped domains. */
export function capacityEvidenceFromOutcomes(
  outcomes: readonly OutcomeRecord[],
): Record<CapacityId, CapacityOutcomeEvidence> {
  const byDomain = new Map<SessionDomainId, Tally>();
  for (const record of outcomes) {
    const domain = universeDomainOf(record.practiceId);
    if (!domain) continue;
    const tally = byDomain.get(domain) ?? emptyTally();
    addOutcome(tally, record);
    byDomain.set(domain, tally);
  }
  const out = {} as Record<CapacityId, CapacityOutcomeEvidence>;
  for (const [capacity, domains] of Object.entries(CAPACITY_DOMAINS) as Array<[CapacityId, SessionDomainId[]]>) {
    const total = emptyTally();
    for (const domain of domains) {
      const tally = byDomain.get(domain);
      if (!tally) continue;
      total.sessions += tally.sessions;
      total.answered += tally.answered;
      total.helpedSum += tally.helpedSum;
    }
    out[capacity] = { capacity, sessions: total.sessions, answered: total.answered, helpedRate: rate(total), domains };
  }
  return out;
}

/**
 * Merge outcome evidence into H-12 capacity readings: measured readings stay
 * untouched; an unmeasured capacity with helped outcomes becomes an INFERRED
 * reading (helpedRate × 10). With no outcome evidence nothing changes.
 */
export function integrateCapacitiesFromOutcomes(
  readings: CapacityReading[],
  outcomes: readonly OutcomeRecord[],
): CapacityReading[] {
  const evidence = capacityEvidenceFromOutcomes(outcomes);
  return readings.map((reading) => {
    if (reading.score !== null) return reading;
    const ev = evidence[reading.id];
    if (!ev || ev.sessions === 0 || ev.helpedRate === null) return reading;
    const score = Math.round(ev.helpedRate * 10 * 10) / 10;
    const stage = capacityStage(score);
    return {
      ...reading,
      score,
      stage: stage.id,
      stageLabel: stage.label,
      evidence: "inferred",
      confidence: Math.round(Math.min(0.6, 0.15 + ev.sessions * 0.05) * 100) / 100,
    };
  });
}

export interface SubdimensionOutcomeEvidence {
  sessions: number;
  answered: number;
  helpedRate: number | null;
}

export function subdimensionEvidenceFromOutcomes(
  outcomes: readonly OutcomeRecord[],
): Record<VSubdimensionId, SubdimensionOutcomeEvidence> {
  const byDomain = new Map<SessionDomainId, Tally>();
  for (const record of outcomes) {
    const domain = universeDomainOf(record.practiceId);
    if (!domain) continue;
    const tally = byDomain.get(domain) ?? emptyTally();
    addOutcome(tally, record);
    byDomain.set(domain, tally);
  }
  const out = {} as Record<VSubdimensionId, SubdimensionOutcomeEvidence>;
  for (const [subdim, domains] of Object.entries(SUBDIMENSION_DOMAINS) as Array<[VSubdimensionId, SessionDomainId[]]>) {
    const total = emptyTally();
    for (const domain of domains) {
      const tally = byDomain.get(domain);
      if (!tally) continue;
      total.sessions += tally.sessions;
      total.answered += tally.answered;
      total.helpedSum += tally.helpedSum;
    }
    out[subdim] = { sessions: total.sessions, answered: total.answered, helpedRate: rate(total) };
  }
  return out;
}

/** V sub-dimension scores (0–10) from helped outcome rates. */
export function vSubdimensionsFromOutcomes(
  outcomes: readonly OutcomeRecord[],
): Partial<Record<VSubdimensionId, number>> {
  const evidence = subdimensionEvidenceFromOutcomes(outcomes);
  const out: Partial<Record<VSubdimensionId, number>> = {};
  for (const [subdim, ev] of Object.entries(evidence) as Array<[VSubdimensionId, SubdimensionOutcomeEvidence]>) {
    if (ev.sessions > 0 && ev.helpedRate !== null) {
      out[subdim] = Math.round(ev.helpedRate * 10 * 10) / 10;
    }
  }
  return out;
}

/** A V assessment built from outcomes alone (confidence capped at 0.6). */
export function buildVAssessmentFromOutcomes(outcomes: readonly OutcomeRecord[]): VLevelAssessment {
  const dimensions = vSubdimensionsFromOutcomes(outcomes);
  const sessions = outcomes.filter((o) => universeDomainOf(o.practiceId) !== null).length;
  return buildVLevelAssessment({
    dimensions,
    confidence: Math.round(Math.min(0.6, sessions * 0.02) * 100) / 100,
  });
}

/** Unique loop tags on outcomes, mapped to core loops. */
export function coreLoopsFromOutcomes(outcomes: readonly OutcomeRecord[]): CoreLoopId[] {
  const ids = new Set<string>();
  for (const record of outcomes) if (record.loopId) ids.add(record.loopId);
  return coreLoopsFromLoopIds([...ids]);
}
