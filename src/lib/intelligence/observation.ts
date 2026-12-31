/**
 * observation.ts — the single Observation contract (F3).
 *
 * Every engine and every ingest writes this shape, never ad-hoc rows. It carries
 * provenance (source, method), confidence, validity, consent scope, and the
 * ontology version so old data stays interpretable. Unknown stays null.
 */
import { ONTOLOGY_VERSION } from "@/lib/human/schema";

export type EvidenceKind = "measured" | "reported" | "inferred";

export type ObservationLayer =
  | "identity"
  | "state"
  | "pattern"
  | "mechanism"
  | "development"
  | "integration"
  | "transformation";

export type ObservationSource =
  | "onboarding"
  | "checkin"
  | "journal"
  | "guide"
  | "session"
  | "game"
  | "behaviour"
  | "wearable"
  | "life_event"
  | "assessment";

export type ConsentScope = "general" | "health" | "journal" | "relationships" | "behaviour";

export interface Observation {
  id: string;
  userId: string;
  universeId: string | null;
  systemId: string | null;
  mirrorId: string | null;
  dimensionKey: string | null;
  layer: ObservationLayer;
  kind: EvidenceKind;
  /** 0..1 normalised value, or null when only qualitative. */
  value: number | null;
  qualitative: string | null;
  source: ObservationSource;
  sourceId: string | null;
  method: string;
  /** 0..1 confidence this observation is real and correctly attributed. */
  confidence: number;
  context: string | null;
  observedAt: string;
  validUntil: string | null;
  prevValue: number | null;
  delta: number | null;
  userVerified: boolean;
  consentScope: ConsentScope;
  ontologyVersion: string;
}

/** What callers provide; id/timestamps/version/defaults are filled in. */
export type ObservationInput = Partial<
  Pick<
    Observation,
    | "id"
    | "universeId"
    | "systemId"
    | "mirrorId"
    | "dimensionKey"
    | "layer"
    | "kind"
    | "value"
    | "qualitative"
    | "source"
    | "sourceId"
    | "method"
    | "confidence"
    | "context"
    | "observedAt"
    | "validUntil"
    | "prevValue"
    | "delta"
    | "userVerified"
    | "consentScope"
    | "ontologyVersion"
  >
> & {
  userId: string;
  source: ObservationSource;
  dimensionKey?: string | null;
  value?: number | null;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** Base reliability per source (how much a single reading from it can be trusted). */
export const SOURCE_RELIABILITY: Record<ObservationSource, number> = {
  wearable: 0.85,
  assessment: 0.75,
  behaviour: 0.72,
  session: 0.68,
  game: 0.62,
  checkin: 0.6,
  life_event: 0.7,
  guide: 0.55,
  journal: 0.5,
  onboarding: 0.5,
};

/** Kind multiplier: measured > reported > inferred. */
export const KIND_FACTOR: Record<EvidenceKind, number> = {
  measured: 1,
  reported: 0.85,
  inferred: 0.6,
};

/** Estimate confidence from source, kind and verification. */
export function estimateConfidence(params: {
  source: ObservationSource;
  kind?: EvidenceKind;
  userVerified?: boolean;
  base?: number;
}): number {
  const base = params.base ?? SOURCE_RELIABILITY[params.source] ?? 0.5;
  const kind = KIND_FACTOR[params.kind ?? "reported"] ?? 0.85;
  const verified = params.userVerified ? 0.1 : 0;
  return Math.round(clamp01(base * kind + verified) * 100) / 100;
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `obs_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

/** Build a complete Observation from a loose input; never throws on bad numbers. */
export function normaliseObservation(input: ObservationInput, now: string = new Date().toISOString()): Observation {
  const kind: EvidenceKind = input.kind ?? "reported";
  const value = typeof input.value === "number" && Number.isFinite(input.value) ? clamp01(input.value) : null;
  const prevValue =
    typeof input.prevValue === "number" && Number.isFinite(input.prevValue) ? clamp01(input.prevValue) : null;
  const delta =
    value !== null && prevValue !== null
      ? Math.round((value - prevValue) * 1000) / 1000
      : typeof input.delta === "number" && Number.isFinite(input.delta)
        ? input.delta
        : null;
  const userVerified = Boolean(input.userVerified);
  return {
    id: input.id ?? makeId(),
    userId: input.userId,
    universeId: input.universeId ?? null,
    systemId: input.systemId ?? null,
    mirrorId: input.mirrorId ?? null,
    dimensionKey: input.dimensionKey ?? null,
    layer: input.layer ?? "state",
    kind,
    value,
    qualitative: input.qualitative ?? null,
    source: input.source,
    sourceId: input.sourceId ?? null,
    method: input.method ?? "unspecified",
    confidence: clamp01(
      input.confidence ?? estimateConfidence({ source: input.source, kind, userVerified }),
    ),
    context: input.context ?? null,
    observedAt: input.observedAt ?? now,
    validUntil: input.validUntil ?? null,
    prevValue,
    delta,
    userVerified,
    consentScope: input.consentScope ?? scopeForSource(input.source),
    ontologyVersion: input.ontologyVersion ?? ONTOLOGY_VERSION,
  };
}

function scopeForSource(source: ObservationSource): ConsentScope {
  if (source === "wearable") return "health";
  if (source === "journal" || source === "guide") return "journal";
  if (source === "behaviour") return "behaviour";
  return "general";
}

// ── Recency decay ────────────────────────────────────────────────────────────

const DAY_MS = 86_400_000;

/** Half-life in days per source; faster-moving signals decay faster. */
export const SOURCE_HALF_LIFE_DAYS: Record<ObservationSource, number> = {
  wearable: 3,
  checkin: 14,
  session: 21,
  behaviour: 14,
  game: 14,
  journal: 21,
  guide: 21,
  assessment: 60,
  onboarding: 90,
  life_event: 90,
};

export function ageDays(observedAt: string, now: number = Date.now()): number {
  const t = Date.parse(observedAt);
  if (!Number.isFinite(t)) return Number.POSITIVE_INFINITY;
  return Math.max(0, (now - t) / DAY_MS);
}

/** Recency weight `exp(-age / halfLife)` in (0..1]. */
export function recencyWeight(
  observation: Pick<Observation, "observedAt" | "source">,
  now: number = Date.now(),
): number {
  const halfLife = SOURCE_HALF_LIFE_DAYS[observation.source] ?? 21;
  const age = ageDays(observation.observedAt, now);
  if (!Number.isFinite(age)) return 0;
  return Math.round(Math.exp(-age / Math.max(1, halfLife)) * 1000) / 1000;
}

/** Effective weight of an observation: confidence × recency. */
export function evidenceWeight(
  observation: Pick<Observation, "observedAt" | "source" | "confidence">,
  now: number = Date.now(),
): number {
  return Math.round(clamp01(observation.confidence) * recencyWeight(observation, now) * 1000) / 1000;
}

/** True while the observation is inside its validity window (or has none). */
export function isValidNow(observation: Pick<Observation, "validUntil" | "observedAt">, now: number = Date.now()): boolean {
  if (!observation.validUntil) return true;
  const until = Date.parse(observation.validUntil);
  return Number.isFinite(until) ? now <= until : true;
}

// ── Conflict detection ───────────────────────────────────────────────────────

export interface ObservationConflict {
  key: string;
  a: Observation;
  b: Observation;
  gap: number;
}

/**
 * Two numeric observations of the same target (mirror or dimension + layer)
 * inside the same window disagree by more than `threshold`. The conflict is
 * surfaced — never averaged away.
 */
export function detectConflicts(
  observations: readonly Observation[],
  opts: { windowDays?: number; threshold?: number } = {},
): ObservationConflict[] {
  const windowDays = opts.windowDays ?? 7;
  const threshold = opts.threshold ?? 0.4;
  const windowMs = windowDays * DAY_MS;
  const groups = new Map<string, Observation[]>();
  for (const o of observations) {
    if (o.value === null) continue;
    const target = o.mirrorId ?? o.dimensionKey;
    if (!target) continue;
    const key = `${target}|${o.layer}`;
    const list = groups.get(key);
    if (list) list.push(o);
    else groups.set(key, [o]);
  }
  const conflicts: ObservationConflict[] = [];
  for (const [key, list] of groups) {
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        const ta = Date.parse(a.observedAt);
        const tb = Date.parse(b.observedAt);
        if (!Number.isFinite(ta) || !Number.isFinite(tb)) continue;
        if (Math.abs(ta - tb) > windowMs) continue;
        const gap = Math.abs((a.value ?? 0) - (b.value ?? 0));
        if (gap >= threshold) conflicts.push({ key, a, b, gap: Math.round(gap * 100) / 100 });
      }
    }
  }
  return conflicts.sort((x, y) => y.gap - x.gap || x.key.localeCompare(y.key));
}
