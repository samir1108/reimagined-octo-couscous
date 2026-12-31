/**
 * types.ts — the Human Intelligence Mirror contract.
 *
 * Every layer of the Mirror answers one of the ten questions a person brings
 * to their own inner life (who am I, how does my mind work, what repeats…).
 * The shared rule across all types: nothing is a bare number. Every claim
 * carries how sure we are (`confidence`), where it came from (`evidence`),
 * and whether it was directly observed, inferred, or simply unknown.
 */

/** How a claim was arrived at. Never blur these three. */
export type Certainty = "observed" | "inferred" | "unknown";

export type EvidenceSource =
  | "onboarding"
  | "session"
  | "journal"
  | "reflection"
  | "task"
  | "observation"
  | "profile"
  | "vlevel-history";

/** The smallest unit of "why we said this". */
export interface EvidenceRef {
  id: string;
  source: EvidenceSource;
  /** Human label, e.g. "Journal — 'Work feels heavy'" */
  label: string;
  /** ISO timestamp, when known. */
  at?: string | null;
}

export type InsightKind = "strength" | "repeating" | "explore" | "watch" | "direction";

export interface NextStep {
  label: string;
  /** `tab` opens a Mirror deep view; `route` navigates the app. */
  kind: "tab" | "route";
  target: string;
  reason?: string;
}

/** One finding the Mirror can stand behind. */
export interface Insight {
  id: string;
  category: string;
  kind: InsightKind;
  /** One clear human sentence. No jargon. */
  statement: string;
  /** One supporting sentence — why we believe it. */
  detail: string;
  certainty: Certainty;
  /** 0–1. Confidence in the interpretation, not the person. */
  confidence: number;
  /** How many observations contributed. */
  recurrence: number;
  firstSeen?: string | null;
  lastSeen?: string | null;
  previousState?: string | null;
  currentState?: string | null;
  evidence: EvidenceRef[];
  nextStep?: NextStep;
}

export type MicroLevel = "entering" | "deepening" | "mastery";

export interface VLevelBandInfo {
  band: number;
  name: string;
  coreState: string;
  blurb: string;
}

export interface VLevelReading {
  value: number;
  band: number;
  microLevel: MicroLevel;
  bandName: string;
  bandCoreState: string;
  bandBlurb: string;
  /** 0–1 from how many observations sit behind this reading. */
  confidence: number;
  observations: number;
  /** 0–1 — how consistent the recent series is. */
  stability: number;
  change: {
    direction: "rising" | "falling" | "flat";
    delta: number;
    meaningful: boolean;
    observations: number;
  };
  /** A concrete next developmental opportunity, in plain language. */
  nextOpportunity: string;
  /** Top plausible bands, so the band is not a false certainty. */
  posterior: Array<{ band: number; probability: number }>;
  supportingEvidence: EvidenceRef[];
  history: Array<{ at: string; value: number; band: number }>;
}

export interface CapacityReading {
  key: string;
  label: string;
  /** 0–100 when known, null when there is not enough evidence. */
  score: number | null;
  state: "strong" | "steady" | "developing" | "unknown";
  confidence: number;
  evidenceCount: number;
  /** Which existing constructs fed this reading. */
  sourceKeys: string[];
  blurb: string;
  relatedTab: string;
  trend: "rising" | "steady" | "unknown";
}

export interface LoopStage {
  key:
    | "trigger"
    | "thought"
    | "belief"
    | "emotion"
    | "body"
    | "impulse"
    | "action"
    | "consequence"
    | "reinforcement";
  label: string;
  text: string;
  certainty: Certainty;
}

export interface LoopRelation {
  loopId: string;
  name: string;
  basis: "shared-category" | "shared-trigger";
  why: string;
}

export interface LoopPattern {
  loopId: string;
  name: string;
  category: string;
  severity: string;
  severityScore: number;
  awareness: number;
  recurrence: number;
  lastSeen?: string | null;
  stages: LoopStage[];
  relations: LoopRelation[];
  certainty: Certainty;
  evidence: EvidenceRef[];
  nextStep?: NextStep;
}

export interface InnerDimension {
  key: string;
  label: string;
  /** 0–100, or null when unknown. */
  score: number | null;
  certainty: Certainty;
  confidence: number;
  evidenceCount: number;
  note: string;
  relatedTab: string;
}

export interface JourneyWindow {
  key: "week" | "month" | "quarter" | "year";
  label: string;
  spanDays: number;
  activeDays: number;
  sessions: number;
  journals: number;
  practices: number;
  /** % change in activity vs the previous equal window; null if no baseline. */
  deltaPct: number | null;
  note: string;
}

export interface ArchetypeReading {
  key: string;
  label: string;
  role: "dominant" | "shadow" | "aspirational" | "active";
  confidence: number;
  blurb: string;
}

export interface BeliefReading {
  statement: string;
  kind: "core" | "limiting" | "empowering" | "value";
  certainty: Certainty;
  confidence: number;
  blurb: string;
}

export interface EmotionalTheme {
  label: string;
  strength: number;
  kind: "dominant" | "suppressed" | "baseline" | "range";
  confidence: number;
}

export interface RelationshipReading {
  key: string;
  label: string;
  certainty: Certainty;
  confidence: number;
  detail: string;
}

/* ── deeper psyche layers (from user_psyche_profile + engine) ───── */

export interface InnerVoiceReading {
  key: string;
  label: string;
  /** 0–10 when known, null when not yet detected. */
  strength: number | null;
  detail: string;
  confidence: number;
}

export interface MindReading {
  chittaVritti: { key: string; name: string; description: string; certainty: Certainty } | null;
  cognitiveStyle: string | null;
  thinkingTraps: string[];
  flexibility: number | null;
  rumination: number | null;
  innerVoices: InnerVoiceReading[];
  /** Symbolic head/heart/gut mapping of Thought/Emotion/Body, 0–100. */
  threeBrains: { head: number | null; heart: number | null; gut: number | null };
  certainty: Certainty;
}

export interface PurposeReading {
  detectedValues: string[];
  statedValues: string[];
  alignment: number | null;
  valueConflicts: string[];
  clarity: number | null;
  lifeDirection: string | null;
  ikigai: { love: string[]; goodAt: string[]; worldNeeds: string[]; paidFor: string[] };
  certainty: Certainty;
}

export interface ShadowReading {
  primaryDefense: string | null;
  activeDefenses: string[];
  defenseAwareness: number | null;
  disownedParts: string[];
  projectionPatterns: string[];
  integration: number | null;
  certainty: Certainty;
}

export interface SomaticReading {
  bodyAwareness: number | null;
  tensionAreas: string[];
  chronicPatterns: string[];
  certainty: Certainty;
}

export interface ChakraReading {
  key: string;
  label: string;
  /** 0–10 reflective score, null when unknown. */
  score: number | null;
  note: string;
}

/** Everything a surface needs, built once and cached. */
export interface MirrorModel {
  asOf: string;
  coverage: {
    observations: number;
    sessions: number;
    journals: number;
    spanDays: number;
    /** 0–1 overall data completeness. */
    completeness: number;
  };
  /** The single sentence for the top of the page. */
  headline: string;
  vlevel: VLevelReading;
  capacities: CapacityReading[];
  topCapacity: CapacityReading | null;
  weakestCapacity: CapacityReading | null;
  /** Always ≤ 3: stronger · repeating · explore. */
  changing: Insight[];
  /** Full list, for deeper levels. */
  allInsights: Insight[];
  patterns: LoopPattern[];
  innerWorld: InnerDimension[];
  journey: JourneyWindow[];
  archetypes: ArchetypeReading[];
  beliefs: BeliefReading[];
  emotions: EmotionalTheme[];
  relationships: RelationshipReading[];
  mind: MindReading;
  purpose: PurposeReading;
  shadow: ShadowReading;
  somatic: SomaticReading;
  chakras: ChakraReading[];
  /** What should I do next? Chosen from real engine suggestions. */
  nextSteps: NextStep[];
}

/** Raw inputs. All optional — missing data becomes "unknown", never a guess. */
export interface MirrorInput {
  profile?: any;
  plan?: any;
  sessions?: any[];
  journals?: any[];
  tasks?: any[];
  obsTask?: any[];
  reflections?: any[];
  loops?: any[];
  samskaras?: any[];
  psycheData?: any | null;
  regressions?: any[];
  loopSeverity?: Record<string, number> | null;
  vLevelHistory?: Array<{ value: number; band: number; created_at?: string | null }>;
  now?: Date;
}

export const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

export function confidenceFromCount(count: number, base = 0.35, step = 0.09, ceiling = 0.9): number {
  return Math.round(Math.min(ceiling, base + Math.max(0, count) * step) * 100) / 100;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
