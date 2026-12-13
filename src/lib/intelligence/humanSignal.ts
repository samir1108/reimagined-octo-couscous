/**
 * humanSignal.ts — the universal human-signal envelope (HISE Phase 1).
 *
 * Every source that reaches the intelligence layer — journal words, an energy
 * tap, a session outcome, a sensor reading — should describe itself in this
 * one shape before it touches the Twin. Sources stay free to produce whatever
 * they natively produce; the ADAPTER below is the single, reviewable place
 * where a HumanSignal becomes the pipeline's internal `Signal`.
 *
 * Why two confidences? `confidence` is how strongly this observation supports
 * its claim; `validity` is how much the SOURCE is to be trusted for this kind
 * of claim. "I am very compassionate" (self-report) and "consistently acted
 * compassionately under pressure" (behaviour) are both useful evidence and
 * not equivalent — effective confidence is their product.
 *
 * `decayRate` is carried but not yet applied (Phase 2 applies evidence decay);
 * it exists now so producers stop inventing their own ageing fields later.
 */

import { DOMAINS, type Signal, type SignalDomain } from "./signals";

/** How the observation was obtained. Drives provenance mapping below. */
export type EvidenceType = "self_report" | "behaviour" | "assessment" | "sensor" | "ai_inference";

/** One observation about a person, in the universal shape. */
export interface HumanSignal {
  userId: string;
  /** Origin label: "journal", "voice", "session", "energy_tap", "sensor"... */
  source: string;
  /** When the observation happened, ISO. */
  timestamp: string;
  /** What was observed, in the source's own vocabulary (e.g. an emotion name). */
  signalType: string;
  /** Intelligence domain this speaks to, when it maps to one. */
  dimension?: SignalDomain | string;
  /** Life domain, when known (work, relationship, health...). */
  lifeDomain?: string;
  /** Raw measured value, for sensor/assessment sources. */
  observedValue?: unknown;
  /** 0–1: strength of support this observation gives its claim. */
  confidence: number;
  evidenceType: EvidenceType;
  /** 0–1: trust in this source for this kind of claim. */
  validity: number;
  /** Per-day decay hint for evidence ageing. Stored now, applied in Phase 2. */
  decayRate?: number;
  /** Verbatim support: the sentence or event this came from. */
  evidence?: string[];
}

/**
 * Evidence type → pipeline provenance. Self-report and structured assessment
 * are the reader speaking (reported); behaviour/sensor readings are observed
 * and estimated; a model's reading of language is inferred, never reported.
 */
const PROVENANCE_BY_EVIDENCE: Record<EvidenceType, Signal["provenance"]> = {
  self_report: "reported",
  assessment: "reported",
  behaviour: "estimated",
  sensor: "estimated",
  ai_inference: "inferred",
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

/**
 * Adapt a universal signal to the pipeline's internal Signal (the partial
 * shape `ingestInput` accepts). Returns null when the signal carries no
 * usable domain — there is no silent default domain, because a wrong domain
 * moves the wrong beliefs.
 */
export function toIntelligenceSignal(human: HumanSignal): Partial<Signal> | null {
  if (!human || !human.signalType) return null;
  const domain = (DOMAINS as readonly string[]).includes(human.dimension ?? "")
    ? (human.dimension as SignalDomain)
    : null;
  if (!domain) return null;
  return {
    domain,
    construct: human.signalType,
    provenance: PROVENANCE_BY_EVIDENCE[human.evidenceType] ?? "inferred",
    confidence: clamp01(human.confidence) * clamp01(human.validity),
    evidence: human.evidence ?? [],
    observedAt: human.timestamp,
  };
}

/** Adapt a batch, dropping signals with no usable domain. */
export function toIntelligenceSignals(humans: readonly HumanSignal[]): Array<Partial<Signal>> {
  const out: Array<Partial<Signal>> = [];
  for (const human of humans) {
    const adapted = toIntelligenceSignal(human);
    if (adapted) out.push(adapted);
  }
  return out;
}
