/**
 * Conscious Session Universe — the 100,000-session experience library.
 *
 * Architecture:
 *   25 domains × 40 base sessions = 1,000 authored-shaped designs
 *   × 5 life contexts × 5 depth levels × 4 experience modes = 100,000 sessions
 *
 * A session is the experience layer of ConsciousOS: every session observes a
 * human capability, runs real widgets from the shared catalog, collects
 * typed evidence, and never confuses self-report with measurement.
 */

import type { WidgetEngine } from "@/lib/session-shell/widgets/types";

export type SessionDomainId =
  | "observation"
  | "self_inquiry"
  | "attention"
  | "focus"
  | "thought"
  | "emotion"
  | "regulation"
  | "body"
  | "energy"
  | "breath"
  | "sleep"
  | "stress"
  | "identity"
  | "beliefs"
  | "shadow"
  | "relationship"
  | "communication"
  | "habits"
  | "discipline"
  | "purpose"
  | "creativity"
  | "memory"
  | "yogic"
  | "compassion"
  | "integration";

export type SessionGate = "morning" | "midday" | "evening" | "night" | "any";

export type ContextId = "work" | "family" | "social" | "disappointment" | "digital";
export type DepthId = "beginner" | "guided" | "intermediate" | "advanced" | "self_directed";
export type ModeId = "guided" | "interactive" | "journal" | "contemplative";

/** Life domains a sitting serves — the reader's actual life, not the practice taxonomy. */
export type LifeDomainId =
  | "work"
  | "family"
  | "health"
  | "money"
  | "creativity"
  | "spirituality"
  | "relationships"
  | "inner_growth";

/** The four classical yogic paths (Karma, Bhakti, Jnana, Raja). */
export type YogaPathId = "karma" | "bhakti" | "jnana" | "raja";

/**
 * How a metric was known. The engine must never present an inference as a
 * measurement, and must keep self-report distinct from observed behaviour.
 */
export type EvidenceKind = "self_report" | "observed" | "device" | "inferred";

export type StepRole =
  | "arrive"
  | "settle"
  | "explore"
  | "interact"
  | "observe"
  | "reflect"
  | "silence"
  | "close";

export interface TrackingMetric {
  id: string;
  label: string;
  /** A key from the 100-dimension Living Human Model, or "session" for process metrics. */
  dimensionKey: string;
  evidence: EvidenceKind;
}

export interface SessionStepDef {
  order: number;
  role: StepRole;
  title: string;
  instruction: string;
  /** Real catalog widget id — resolves through getStepWidget(). */
  widgetId: string;
  engine: WidgetEngine;
  durationMinutes: number;
  /** What this step contributes. */
  collects: EvidenceKind[];
}

export interface ConsciousSessionClassification {
  domain: SessionDomainId;
  subdomain: string;
  capabilities: string[];
  methodology: string[];
}

export interface ConsciousSessionObjective {
  primary: string;
  secondary: string[];
  intendedExperience: string;
}

export interface ConsciousSessionEligibility {
  suitableStates: SessionGate[];
  availableDurations: number[];
  difficulty: DepthId;
  difficultyLevel: 1 | 2 | 3 | 4 | 5;
  exclusionRules: string[];
}

export interface ConsciousSessionExperience {
  introduction: string;
  steps: SessionStepDef[];
  conclusion: string;
}

export interface ConsciousSessionTracking {
  inputMetrics: TrackingMetric[];
  outputMetrics: TrackingMetric[];
  reflectionMetrics: TrackingMetric[];
}

export interface ConsciousSessionAdaptation {
  skipRules: string[];
  difficultyRules: string[];
  alternativeSteps: string[];
}

export interface ConsciousSessionProgression {
  prerequisites: string[];
  recommendedNext: string[];
}

export interface ConsciousSession {
  id: string;
  baseId: string;
  title: string;
  classification: ConsciousSessionClassification;
  objective: ConsciousSessionObjective;
  eligibility: ConsciousSessionEligibility;
  experience: ConsciousSessionExperience;
  tracking: ConsciousSessionTracking;
  adaptation: ConsciousSessionAdaptation;
  progression: ConsciousSessionProgression;
  context: ContextId;
  depth: DepthId;
  mode: ModeId;
  /** The reader's life domains this sitting serves. */
  lifeDomains: LifeDomainId[];
  /** The yogic paths this sitting belongs to. */
  yogaPaths: YogaPathId[];
}

/** A base design before context/depth/mode expansion. */
export interface BaseSession {
  id: string;
  domain: SessionDomainId;
  threadId: string;
  threadLabel: string;
  kindIndex: 0 | 1 | 2 | 3;
  title: string;
  keywords: string[];
}

export interface DomainThread {
  id: string;
  label: string;
}

export interface SessionDomain {
  id: SessionDomainId;
  code: string;
  label: string;
  methodology: string[];
  /** Live widget engines used to resolve real widgets for this domain. */
  engines: WidgetEngine[];
  /** Keys from the 100-dimension Living Human Model. */
  dimensions: string[];
  gates: SessionGate[];
  minutes: [number, number];
  difficulty: 1 | 2 | 3 | 4 | 5;
  objective: string;
  safety?: string;
  threads: string[];
  /** Optional curated titles for the first 20 base sessions. */
  curatedTitles?: string[];
}
