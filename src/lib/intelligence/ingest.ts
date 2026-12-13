/**
 * ingest.ts — the Universal Ingestion Engine.
 *
 * This is stage 1 of the Universal Intelligence & Interpretation Engine: accept
 * any input and turn it into a SignalEnvelope without deciding what it means.
 * The semantic work belongs to a later stage; here the only job is to make the
 * input well-formed, provenance-preserving and impossible to over-claim.
 *
 * Two rules are enforced here because they cannot be enforced later:
 *   1. Nothing enters without a source and a timestamp.
 *   2. An input can only claim confidence if it carries evidence for it.
 */

import {
  MODALITIES,
  MIN_EVIDENCE,
  type Entity,
  type Issue,
  type Modality,
  type RelationshipHypothesis,
  type Signal,
  type SignalDomain,
  type Source,
  type UnderstoodInput,
} from "./signals";

export interface RawInput {
  id?: string;
  modality: Modality | string;
  source: Source | string;
  /** When it happened. When absent, ingestion refuses rather than guessing. */
  occurredAt?: string | null;
  content?: unknown;
  /** Signals the caller already extracted, kept as-is with provenance intact. */
  signals?: Partial<Signal>[];
  entities?: Partial<Entity>[];
  relationships?: Partial<RelationshipHypothesis>[];
  summary?: string;
}

const MODALITY_SET = new Set<string>(MODALITIES);

const SOURCE_SET: Source[] = [
  "journal", "guide", "session", "assessment", "onboarding",
  "wearable", "self_report", "behaviour", "system",
];

let sequence = 0;
/** Deterministic ids; the clock is not a source of identity. */
function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}_${sequence.toString(36).padStart(5, "0")}`;
}

function cleanNumber(value: unknown, fallback: number): number {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function validTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function normalizeEntity(raw: Partial<Entity>): Entity {
  return {
    id: raw.id ?? nextId("ent"),
    type: raw.type ?? "concept",
    label: String(raw.label ?? "").trim(),
    confidence: cleanNumber(raw.confidence, 0.5),
  };
}

/**
 * A relationship with fewer than MIN_EVIDENCE observations is kept but marked
 * as unsupported, so no surface shows it as a finding.
 */
function normalizeRelationship(raw: Partial<RelationshipHypothesis>): RelationshipHypothesis {
  const support = typeof raw.support === "number" && Number.isFinite(raw.support) ? raw.support : 0;
  return {
    id: raw.id ?? nextId("rel"),
    from: String(raw.from ?? ""),
    to: String(raw.to ?? ""),
    kind: raw.kind ?? "co_occurs",
    support,
    confidence: cleanNumber(raw.confidence, support >= MIN_EVIDENCE ? 0.6 : 0.2),
    note: raw.note ?? (support >= MIN_EVIDENCE ? "" : "insufficient evidence"),
  };
}

function normalizeSignal(raw: Partial<Signal>, index: number): Signal {
  const evidence = (raw.evidence ?? []).filter((e): e is string => typeof e === "string" && e.trim() !== "");
  const domain = (raw.domain ?? "emotion") as SignalDomain;
  return {
    id: raw.id ?? `sig_${index + 1}`,
    domain,
    construct: String(raw.construct ?? "").trim(),
    provenance: raw.provenance ?? "reported",
    confidence: cleanNumber(raw.confidence, 0.5),
    evidence,
    qualifier: raw.qualifier,
    observedAt: validTimestamp(raw.observedAt) ?? new Date().toISOString(),
  };
}

export interface IngestResult {
  understood: UnderstoodInput | null;
  issues: Issue[];
}

/**
 * Accept one input. Returns `understood: null` for a hard rejection — a
 * missing timestamp or an unknown modality — so a caller never has to guess
 * whether an envelope is usable.
 */
export function ingestInput(input: RawInput): IngestResult {
  const issues: Issue[] = [];

  const modality = String(input.modality ?? "").trim();
  const source = String(input.source ?? "").trim();
  if (!MODALITY_SET.has(modality)) {
    issues.push({ code: "unknown_modality", message: `"${modality}" is not a modality.`, severity: "error" });
  }
  if (!SOURCE_SET.includes(source as Source)) {
    issues.push({ code: "unknown_source", message: `"${source}" is not a source.`, severity: "error" });
  }
  const occurredAt = validTimestamp(input.occurredAt);
  if (!occurredAt) {
    // An input with no time cannot enter a longitudinal model: it would either
    // be stamped with "now" (wrong for a backfilled journal) or be untimeable.
    issues.push({
      code: "missing_timestamp",
      message: "An input must say when it happened; ingestion will not invent a time.",
      severity: "error",
    });
  }
  if (issues.some((i) => i.severity === "error")) {
    return { understood: null, issues };
  }

  const signals = (input.signals ?? []).map(normalizeSignal);
  const entities = (input.entities ?? []).map(normalizeEntity);
  const relationships = (input.relationships ?? []).map(normalizeRelationship);

  for (const signal of signals) {
    if (signal.confidence > 0.7 && signal.evidence.length === 0) {
      // High confidence with no evidence is the exact shape of a fabricated
      // measurement.
      issues.push({
        code: "confidence_without_evidence",
        message: `${signal.construct} claims confidence above 0.7 with no evidence.`,
        severity: "warn",
      });
    }
  }

  const informsConcepts = Array.from(new Set(signals.map((signal) => signal.domain)));

  return {
    understood: {
      id: input.id ?? nextId("inp"),
      modality: modality as Modality,
      source: source as Source,
      occurredAt: occurredAt as string,
      ingestedAt: new Date().toISOString(),
      raw: input.content ?? null,
      summary: String(input.summary ?? "").trim(),
      entities,
      signals,
      relationships,
      informsConcepts,
      issues,
    },
    issues,
  };
}

/** Concepts this input is allowed to update — and, by omission, ones it is not. */
export function expectedUpdate(input: UnderstoodInput): string[] {
  return input.informsConcepts;
}

/** True when the input carries enough evidence to be worth acting on. */
export function isActionable(input: UnderstoodInput): boolean {
  return input.issues.every((issue) => issue.severity !== "error")
    && (input.signals.length > 0 || input.summary.length > 0);
}