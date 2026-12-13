/**
 * signals.ts — the universal signal envelope.
 *
 * Every input that reaches the intelligence layer becomes a SignalEnvelope.
 * The point of the envelope is provenance: it records *where a value came
 * from*, because conflating three kinds of value is the failure mode this
 * architecture exists to prevent.
 *
 *   REPORTED  — the reader said it. Strong evidence about their experience,
 *               no evidence about the world.
 *   INFERRED  — a model read something out of language. A hypothesis with a
 *               confidence, never a measurement.
 *   ESTIMATED — a statistical model's belief about a latent quantity, with a
 *               standard error.
 */

export type Provenance = "reported" | "inferred" | "estimated";

export type Modality =
  | "text"
  | "voice"
  | "event"
  | "assessment"
  | "session"
  | "physiological";

export type Source =
  | "journal"
  | "guide"
  | "session"
  | "assessment"
  | "onboarding"
  | "wearable"
  | "self_report"
  | "behaviour"
  | "system";

/** Where a signal claims to be about. Names, not numbers, so they stay reviewable. */
export type SignalDomain =
  | "energy"
  | "body"
  | "emotion"
  | "thought"
  | "awareness"
  | "attention"
  | "behaviour"
  | "relationship"
  | "purpose"
  | "knowledge"
  | "practice";

/** One extracted signal. The smallest unit the intelligence layer moves. */
export interface Signal {
  id: string;
  domain: SignalDomain;
  /** What this says, in the reader's words where possible. */
  construct: string;
  provenance: Provenance;
  /** 0–1. For INFERRED this is a hypothesis strength, not a measurement. */
  confidence: number;
  /** The sentence or event this came from, when there is one. */
  evidence: string[];
  /** Free-form qualifier: "reported", "possible", "hypothesis". */
  qualifier?: string;
  /** When the observation happened, ISO. */
  observedAt: string;
}

/** An entity extracted from an input: a body region, a person, a situation. */
export interface Entity {
  id: string;
  type: "body_region" | "person" | "event" | "place" | "concept";
  label: string;
  confidence: number;
}

/** A proposed link between two things, which is not yet a belief. */
export interface RelationshipHypothesis {
  id: string;
  from: string;
  to: string;
  kind: "co_occurs" | "precedes" | "follows" | "contradicts";
  /** Observations supporting it. Below MIN_EVIDENCE a hypothesis is not shown. */
  support: number;
  confidence: number;
  note: string;
}

/** The result of understanding one input. */
export interface UnderstoodInput {
  id: string;
  modality: Modality;
  source: Source;
  occurredAt: string;
  ingestedAt: string;
  /** The raw content, kept so any later re-derivation is possible. */
  raw: unknown;
  summary: string;
  entities: Entity[];
  signals: Signal[];
  relationships: RelationshipHypothesis[];
  /** What this input is evidence about, and nothing else. */
  informsConcepts: string[];
  /** Why the input was rejected, when it was. */
  issues: Issue[];
}

export interface Issue {
  code: string;
  message: string;
  /** Steps this input is still allowed to travel through. */
  severity: "error" | "warn";
}

/** A relationship needs this many observations before it is ever surfaced. */
export const MIN_EVIDENCE = 3;

export const MODALITIES: Modality[] = [
  "text", "voice", "event", "assessment", "session", "physiological",
];

export const DOMAINS: SignalDomain[] = [
  "energy", "body", "emotion", "thought", "awareness", "attention",
  "behaviour", "relationship", "purpose", "knowledge", "practice",
];

/** Fixed id prefixes keep envelopes traceable to their source. */
export const ID_PREFIX: Record<Source, string> = {
  journal: "jrn",
  guide: "gde",
  session: "ses",
  assessment: "asm",
  onboarding: "onb",
  wearable: "wbl",
  self_report: "srf",
  behaviour: "bhv",
  system: "sys",
};