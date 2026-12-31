/**
 * observationStore.ts — bridge between the existing ingest adapters and the
 * `evidence_records` Observation store (F5).
 *
 * Each ingest keeps folding the Twin as before, and additionally writes the
 * same signals as Observations so the single write path is populated from every
 * source. Best-effort: a failed observation insert never fails the caller.
 */
import {
  normaliseObservation,
  type EvidenceKind,
  type Observation,
  type ObservationInput,
  type ObservationSource,
} from "./observation";
import type { HumanSignal } from "./humanSignal";

const SOURCE_MAP: Record<string, ObservationSource> = {
  journal: "journal",
  voice: "journal",
  energy_tap: "checkin",
  checkin: "checkin",
  session: "session",
  sensor: "wearable",
  wearable: "wearable",
  health: "wearable",
  assessment: "assessment",
  elder: "assessment",
  onboarding: "onboarding",
  game: "game",
  behaviour: "behaviour",
  guide: "guide",
  life_event: "life_event",
};

export function observationSourceFrom(label: string | undefined): ObservationSource {
  const key = String(label ?? "").toLowerCase();
  return SOURCE_MAP[key] ?? "checkin";
}

const KIND_MAP: Record<string, EvidenceKind> = {
  sensor: "measured",
  behaviour: "measured",
  assessment: "reported",
  self_report: "reported",
  ai_inference: "inferred",
};

export function observationKindFrom(evidenceType: string | undefined): EvidenceKind {
  return KIND_MAP[String(evidenceType ?? "").toLowerCase()] ?? "reported";
}

function numericValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Convert a universal HumanSignal into an Observation (pure). */
export function humanSignalToObservation(signal: HumanSignal, ontologyVersion?: string): Observation {
  const confidence = Math.max(0, Math.min(1, (signal.confidence ?? 0.5) * (signal.validity ?? 1)));
  const input: ObservationInput = {
    userId: signal.userId,
    dimensionKey: typeof signal.dimension === "string" ? signal.dimension : null,
    mirrorId: null,
    layer: "state",
    kind: observationKindFrom(signal.evidenceType),
    value: numericValue(signal.observedValue),
    qualitative: signal.evidence?.[0] ?? null,
    source: observationSourceFrom(signal.source),
    sourceId: signal.signalType ?? null,
    method: `${signal.source}:${signal.signalType}`,
    confidence,
    context: signal.lifeDomain ?? null,
    observedAt: signal.timestamp,
    ontologyVersion,
  };
  return normaliseObservation(input);
}

/** CamelCase Observation → the snake_case row written to public.evidence_records. */
export function toEvidenceRow(o: Observation): Record<string, unknown> {
  return {
    id: o.id,
    user_id: o.userId,
    universe_id: o.universeId,
    system_id: o.systemId,
    mirror_id: o.mirrorId,
    dimension_key: o.dimensionKey,
    layer: o.layer,
    kind: o.kind,
    value: o.value,
    qualitative: o.qualitative,
    source: o.source,
    source_id: o.sourceId,
    method: o.method,
    confidence: o.confidence,
    context: o.context,
    observed_at: o.observedAt,
    valid_until: o.validUntil,
    prev_value: o.prevValue,
    delta: o.delta,
    user_verified: o.userVerified,
    consent_scope: o.consentScope,
    ontology_version: o.ontologyVersion,
  };
}

interface ObservationInsertClient {
  from(table: string): {
    insert(rows: Record<string, unknown>[]): PromiseLike<{ error: { message?: string } | null }>;
  };
}

/**
 * Best-effort batch write into `evidence_records`.
 * Returns the number of rows attempted (0 on failure).
 */
export async function writeObservations(
  client: unknown,
  observations: readonly Observation[],
): Promise<number> {
  if (observations.length === 0) return 0;
  try {
    const db = client as ObservationInsertClient;
    const rows = observations.map(toEvidenceRow);
    const res = await db.from("evidence_records").insert(rows);
    if (res?.error) return 0;
    return rows.length;
  } catch {
    return 0;
  }
}

/** Convert + write a batch of HumanSignals. Best-effort. */
export async function writeHumanSignals(client: unknown, signals: readonly HumanSignal[]): Promise<number> {
  if (signals.length === 0) return 0;
  return writeObservations(client, signals.map((s) => humanSignalToObservation(s)));
}
