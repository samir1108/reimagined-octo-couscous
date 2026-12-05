// ─────────────────────────────────────────────────────────────────────────────
//  Session Knowledge Base — decision rules the session composer & AI read.
//
//  These are NOT content entries. They answer: "given this user, at this
//  moment, which session / widget / order / tone / length?" Each rule is a
//  composable, falsifiable decision with an explicit "why" and a
//  contraindication. Rules are data; the composer and the AI prompt consume
//  them. Nothing here invents user facts.
// ─────────────────────────────────────────────────────────────────────────────

export type KnowledgeDomain =
  | "session-selection"
  | "step-sequencing"
  | "widget-selection"
  | "length"
  | "tone"
  | "loop-intervention"
  | "safety"
  | "meta";

export type RulePriority = "CRITICAL" | "ABSOLUTE" | "HIGH" | "MEDIUM" | "LOW";

/** A minimal, typed predicate DSL. Evaluated by the composer, never by the UI. */
export type RuleCondition =
  | { op: "band-in"; values: number[] }
  | { op: "band-lte"; value: number }
  | { op: "band-gte"; value: number }
  | { op: "mood-in"; values: string[] }
  | { op: "loops-contain"; values: string[] }
  | { op: "loops-count-gte"; value: number }
  | { op: "energy-in"; values: string[] }
  | { op: "time-in"; values: string[] }
  | { op: "completed-sessions-lte"; value: number }
  | { op: "completed-sessions-gte"; value: number }
  | { op: "days-since-gte"; value: number }
  | { op: "has-widget"; widgetId: string; count?: number }
  | { op: "not-has-widget"; widgetId: string }
  | { op: "crisis"; value: boolean }
  | { op: "text-matches"; pattern: string }
  | { op: "all"; of: RuleCondition[] }
  | { op: "any"; of: RuleCondition[] }
  | { op: "not"; of: RuleCondition };

export interface SessionKnowledgeRule {
  /** Stable id, e.g. R-WS-031. */
  id: string;
  domain: KnowledgeDomain;
  name: string;
  /** Inclusive band range this rule applies to. */
  bandRange: [number, number];
  priority: RulePriority;
  condition: RuleCondition;
  /** What the composer should do when the condition holds. */
  action: {
    /** Widget ids this rule selects; empty when the rule only constrains. */
    selectWidgets?: string[];
    /** Widget ids this rule forbids in the same step/session. */
    forbidWidgets?: string[];
    /** Session-level constraint, e.g. "no-inquiry", "silence-only". */
    sessionMode?: string;
    /** Free-form config hints merged into the widget spec. */
    config?: Record<string, unknown>;
  };
  /** 2-4 sentences: the reasoning, so the model can generalise. */
  why: string;
  /** When NOT to apply this rule. */
  contraindication?: string;
  /** One concrete scenario. */
  example?: string;
  /** provenance: design | lineage | research. */
  source?: string;
  relatedRules?: string[];
  /** Chat batch this rule arrived in, for provenance + progress. */
  batch?: number;
}

/** Progress bookkeeping for the 100-chat knowledge build. */
export interface KnowledgeProgress {
  chatsComplete: number;
  chatsTotal: number;
  rulesComplete: number;
  rulesTarget: number;
  domainsComplete: KnowledgeDomain[];
}

export const KNOWLEDGE_BATCHES: Record<number, { domain: KnowledgeDomain; title: string }> = {
  1: { domain: "session-selection", title: "Band 0–2 session selection" },
  2: { domain: "session-selection", title: "Band 2–4 session selection" },
  3: { domain: "session-selection", title: "Band 4–6 session selection" },
  4: { domain: "session-selection", title: "Band 6–7 session selection" },
  5: { domain: "session-selection", title: "Band 8–10 + cross-band" },
  6: { domain: "step-sequencing", title: "Opening patterns" },
  7: { domain: "step-sequencing", title: "Transitions + length" },
  8: { domain: "step-sequencing", title: "Widget pairing + audio" },
  9: { domain: "widget-selection", title: "Observation — thought/emotion/body/breath" },
  10: { domain: "widget-selection", title: "Observation — sensory + meta" },
  11: { domain: "widget-selection", title: "Observation — micro + environmental" },
};