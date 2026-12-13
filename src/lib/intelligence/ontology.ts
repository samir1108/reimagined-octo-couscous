/**
 * ontology.ts — the canonical data model.
 *
 * ConsciousOS has 337 tables and no single answer to "where is a user's
 * energy stored?". Four tables hold dimension scores (`dimension_scores`,
 * `dimension_map_scores`, `daily_dimension_summary`, `human_map_dimensions`),
 * seventeen of the engines described in the architecture are already tabulated
 * but never written. This module fixes one authority per concept and forces
 * every other table to declare itself as derived or deprecated.
 *
 * Three statuses, and the test enforces that every table referenced by code
 * has one:
 *   AUTHORITATIVE — the single source of truth for a concept.
 *   DERIVED       — computed from an authoritative table; safe to rebuild.
 *   DEPRECATED    — still written for compatibility; no code may depend on it.
 */

import { TABLE_FACTS } from "./table-registry.generated";

export type TableStatus = "AUTHORITATIVE" | "DERIVED" | "DEPRECATED" | "UNCLASSIFIED";

/**
 * The measurable quantities the Personal Twin holds. Each names the table that
 * owns it today — including the ones marked MISSING, where the table exists
 * but nothing writes it, or where nothing exists at all.
 */
export interface Concept {
  id: ConceptId;
  label: string;
  /** Which layer of the three-layer model this belongs to. */
  layer: "state" | "trait" | "pattern" | "development" | "meta";
  /** Authoritative table, or null when the concept has no store yet. */
  table: string | null;
  /** Human note on what it means and what it is not. */
  note: string;
}

export type ConceptId =
  // Layers 1–2: state and trait
  | "energy" | "body_awareness" | "emotion" | "thought" | "awareness"
  | "attention" | "behaviour" | "breath" | "sleep" | "motivation"
  | "relationship" | "integration" | "stress" | "cognitive"
  | "v_level" | "h_level" | "band" | "witness" | "three_brains"
  | "reactivity" | "presence" | "bypassing_risk"
  // Layer 3: patterns and development
  | "loops" | "triggers" | "avoidance" | "habits" | "purpose"
  | "practice_level" | "practice_response" | "readiness" | "regression"
  | "life_domain" | "karma"
  // Memory, knowledge, meta
  | "episodic_memory" | "semantic_memory" | "pattern_memory"
  | "knowledge" | "prediction" | "experiment" | "engine_reliability";

/**
 * The authoritative store per concept. `null` means the concept is measured
 * today but has no dedicated history store — those are the gaps the build plan
 * closes, named here so the gap is visible in code rather than in a doc.
 */
export const CONCEPTS: Record<ConceptId, Concept> = {
  // ── State ──────────────────────────────────────────────────────────────
  energy: {
    id: "energy", label: "Energy", layer: "state", table: null,
    note: "Subjective energy. Reported as low/medium/high per sitting and currently discarded. No history store.",
  },
  body_awareness: {
    id: "body_awareness", label: "Body awareness", layer: "state", table: "journal_observations",
    note: "Somatic noticing. Free-text observations today; a region/sensation model is not yet a store.",
  },
  emotion: {
    id: "emotion", label: "Emotion", layer: "state", table: "journal_emotional_signals",
    note: "Emotional signals with evidence quotes. Seven families: fear, sadness, anger, joy, calm, confusion, mixed.",
  },
  thought: {
    id: "thought", label: "Thought", layer: "state", table: "journal_thoughts",
    note: "Recurring thoughts, rumination, thought patterns.",
  },
  awareness: {
    id: "awareness", label: "Awareness", layer: "state", table: "user_consciousness_profile",
    note: "The fourth core dimension. Stored in dimension_bands. Named `awareness` here and `spirit` in places — this is the canonical name.",
  },
  attention: {
    id: "attention", label: "Attention", layer: "state", table: null,
    note: "Focus stability and distraction. Measured from practice telemetry only; no store yet.",
  },
  breath: {
    id: "breath", label: "Breath", layer: "state", table: null,
    note: "Breath awareness and rhythm. Practice exists; no per-sit breath telemetry store.",
  },
  cognitive: {
    id: "cognitive", label: "Cognitive", layer: "state", table: "user_consciousness_profile",
    note: "Clarity and cognitive flexibility. Partially overlaps thought; kept separate for IRT.",
  },
  stress: {
    id: "stress", label: "Stress", layer: "state", table: "mood_pulses",
    note: "Perceived stress and recovery. Derived partly from moods and loops.",
  },
  sleep: {
    id: "sleep", label: "Sleep", layer: "state", table: null,
    note: "Sleep duration and self-reported restfulness. Wearable sleep is a consumer store, not an engine store.",
  },

  // ── Trait ──────────────────────────────────────────────────────────────
  behaviour: {
    id: "behaviour", label: "Behaviour", layer: "trait", table: "user_patterns",
    note: "Habits, avoidance, consistency. Table exists; nothing writes it yet.",
  },
  motivation: {
    id: "motivation", label: "Motivation", layer: "trait", table: "user_goals",
    note: "Drive, purpose, intrinsic motivation.",
  },
  relationship: {
    id: "relationship", label: "Relationship", layer: "trait", table: "user_relationships",
    note: "Connection, empathy, boundaries.",
  },
  integration: {
    id: "integration", label: "Integration", layer: "trait", table: null,
    note: "Transfer of insight into daily action. Computed from sessions and goals; no dedicated store.",
  },

  // ── Development ────────────────────────────────────────────────────────
  v_level: {
    id: "v_level", label: "V-Level", layer: "development", table: "v_level_history",
    note: "Vertical development depth. Computed every session, stored nowhere — v_level_history is unreferenced.",
  },
  h_level: {
    id: "h_level", label: "H-Level", layer: "development", table: null,
    note: "Horizontal development breadth across eight domains. Not defined in code; no store.",
  },
  band: {
    id: "band", label: "Band", layer: "development", table: "user_consciousness_profile",
    note: "The 11-band archetype. A floor of V-Level today; should be a posterior.",
  },
  witness: {
    id: "witness", label: "Witness", layer: "development", table: "witness_sessions",
    note: "Observation capacity. One 0–1 quality factor today; ten capabilities planned. witness_sessions is unreferenced.",
  },
  three_brains: {
    id: "three_brains", label: "Three brains", layer: "development", table: "three_brain_inferences",
    note: "Head, heart, gut. An experiential frame, not an anatomical measurement.",
  },
  reactivity: {
    id: "reactivity", label: "Reactivity", layer: "development", table: null,
    note: "Stimulus-to-response latency and override. Inferred from invention; not stored.",
  },
  presence: {
    id: "presence", label: "Presence", layer: "development", table: null,
    note: "Present-moment awareness outside formal practice.",
  },
  bypassing_risk: {
    id: "bypassing_risk", label: "Bypassing risk", layer: "development", table: null,
    note: "Skill running ahead of state. Computed by checkBypassingRisk; not stored.",
  },

  // ── Patterns ───────────────────────────────────────────────────────────
  loops: {
    id: "loops", label: "Loops", layer: "pattern", table: "active_loops",
    note: "Recurring behavioural loops with severity. The loop catalogue is actuarial; the user's set is active.",
  },
  triggers: {
    id: "triggers", label: "Triggers", layer: "pattern", table: "loop_calibrations",
    note: "Situations preceding recurring responses.",
  },
  avoidance: {
    id: "avoidance", label: "Avoidance", layer: "pattern", table: "user_patterns",
    note: "Reported avoidance. Shares the pattern store with behaviour.",
  },
  habits: {
    id: "habits", label: "Habits", layer: "pattern", table: null,
    note: "Habit formation and consistency. No store.",
  },
  purpose: {
    id: "purpose", label: "Purpose", layer: "pattern", table: "user_goals",
    note: "Goals, meaning, direction.",

  },

  // ── Practice & life ───────────────────────────────────────────────────
  practice_level: {
    id: "practice_level", label: "Practice level", layer: "development", table: "user_practice_constellation",
    note: "Per-practice capability 1–7. Live store; practice_history (the deltas) is unreferenced.",
  },
  practice_response: {
    id: "practice_response", label: "Practice response", layer: "development", table: "practice_effectiveness",
    note: "What a practice actually changed.",
  },
  readiness: {
    id: "readiness", label: "Readiness", layer: "development", table: null,
    note: "Suitability for a practice now. Computed heuristically each sitting; not stored as an estimate.",
  },
  regression: {
    id: "regression", label: "Regression", layer: "development", table: "regression_events",
    note: "Decline in a previously developed skill.",
  },
  life_domain: {
    id: "life_domain", label: "Life domain", layer: "pattern", table: "life_domain_scores",
    note: "The 22 domains. Scores are live; the taxonomy table `life_domains` is unreferenced.",
  },
  karma: {
    id: "karma", label: "Karma", layer: "pattern", table: "karma_events",
    note: "Action, intention, commitment, consequence. Not a moral score. karma_events is unreferenced.",
  },

  // ── Memory, knowledge, meta ────────────────────────────────────────────
  episodic_memory: {
    id: "episodic_memory", label: "Episodic memory", layer: "state", table: "journal_entries",
    note: "What happened and when.",
  },
  semantic_memory: {
    id: "semantic_memory", label: "Semantic memory", layer: "trait", table: "user_memory_vectors",
    note: "What the reader has expressed or believes.",
  },
  pattern_memory: {
    id: "pattern_memory", label: "Pattern memory", layer: "pattern", table: "memory_patterns",
    note: "Recurring behaviours and experiences.",
  },
  knowledge: {
    id: "knowledge", label: "Knowledge", layer: "trait", table: "knowledge_nodes",
    note: "The knowledge graph. Must label each node EMPIRICAL, CONSTRUCT or TRADITION.",
  },
  prediction: {
    id: "prediction", label: "Prediction", layer: "meta", table: "predictive_signals",
    note: "Forecast states. Must be scored against what actually happened.",
  },
  experiment: {
    id: "experiment", label: "Experiment", layer: "meta", table: "living_experiments",
    note: "Consented N-of-1 trials: baseline, intervention, outcome, confounders.",
  },
  engine_reliability: {
    id: "engine_reliability", label: "Engine reliability", layer: "meta", table: "engine_logs",
    note: "How trustworthy each engine is, and which construct needs re-assessment. engine_logs is unreferenced.",
  },
};

/**
 * Tables that are computed from an authoritative one. Rebuilding one of these
 * must be possible from its source; if it is not, it is authoritative.
 */
export const DERIVED_TABLES: Record<string, string> = {
  dimension_map_scores: "user_consciousness_profile",
  daily_dimension_summary: "user_consciousness_profile",
  human_map_dimensions: "user_consciousness_profile",
  dimension_scores: "user_consciousness_profile",
  session_states: "sessions",
  session_ingredients: "session_spine",
  user_practice_constellation_history: "user_practice_constellation",
  knowledge_edges: "knowledge_nodes",
  user_knowledge_edges: "knowledge_edges",
  life_graph_edges: "life_graph_nodes",
  journal_entry_themes: "journal_themes",
  pattern_insights: "user_patterns",
};

/**
 * Tables still written for compatibility. Code that reads them for new work
 * should be moved to the authoritative table.
 */
export const DEPRECATED_TABLES: Record<string, string> = {
  session_library: "seeded client-side; the table is never queried — retrieval reads the bundle",
  session_library_steps: "seeded client-side; never queried",
  daily_sessions: "superseded by sessions + session_spine",
  practice_sessions_v: "superseded by sessions + session_outcomes",
  practice_runs: "superseded by practice_history once activated",
  spirituality_dna_confidence: "superseded by spiritual_dna_assessments",
  tasks: "superseded by daily_tasks",
  scheduled_sessions: "superseded by sessions",
  guide_messages: "superseded by session_messages",
  guide_turns: "superseded by session_messages",
  chat_messages: "superseded by session_messages",
  chat_sessions: "superseded by session_messages",
  engine_signals: "superseded by consciousness_signals",
  fused_signals: "superseded by consciousness_signals",
};

export type TableClassification =
  | { status: "AUTHORITATIVE"; concept: ConceptId | null; note: string }
  | { status: "DERIVED"; source: string; note: string }
  | { status: "DEPRECATED"; reason: string }
  | { status: "UNCLASSIFIED" };

const AUTHORITATIVE_NOTES: Record<string, string> = {
  sessions: "Every sitting, its plan and its state.",
  session_spine: "The sitting's shape and its scored outcome.",
  session_outcomes: "What the sitting actually did.",
  user_consciousness_profile: "Current band, V-Level and dimension profile.",
  user_goals: "Stated goals and their history.",
  journal_entries: "Episodic writing.",
  journal_themes: "Themes across entries.",
  journal_thoughts: "Thought observations.",
  journal_emotional_signals: "Emotion observations with evidence.",
  journal_observations: "Somatic and experiential observations.",
  active_loops: "The reader's currently active loops.",
  user_loops: "The reader's known loops.",
  three_brain_inferences: "Head/heart/gut readings.",
  practice_effectiveness: "What changed after a practice.",
  predictive_signals: "Stored forecasts, to be scored later.",
  living_experiments: "Consented N-of-1 trials.",
  regression_events: "Detected regressions.",
  memory_patterns: "Recurring memory patterns.",
  user_memory_vectors: "Semantic memory embeddings.",
  knowledge_nodes: "Knowledge graph nodes.",
  life_domain_scores: "The reader's 22 domain scores.",
  life_graph_nodes: "The reader's life graph.",
  user_patterns: "Detected behavioural patterns.",
  user_practice_constellation: "Per-practice levels.",
  v_level_history: "V-Level over time.",
  witness_sessions: "Witness capability over time.",
  practice_history: "Practice history.",
  practice_level_events: "Level changes for a practice.",
  karma_events: "Action–intention–consequence events.",
  engine_logs: "Per-engine reliability.",
  mood_pulses: "Mood pulses over time.",
  spiritual_dna_assessments: "Assessment results.",
  user_assessment_results: "Assessment item responses.",
  human_model_snapshots: "The 12-layer model, snapshotted.",
  user_state_snapshot: "The reader's state, snapshotted.",
};

/** Classify one table. Pure; used by the registry test and the doc. */
export function classifyTable(table: string): TableClassification {
  const fact = TABLE_FACTS[table];

  if (fact && fact.total === 0 && !fact.declared) {
    return { status: "UNCLASSIFIED" };
  }
  const forConcept = (Object.values(CONCEPTS) as Concept[]).find(
    (concept) => concept.table === table,
  );
  if (forConcept) {
    return {
      status: "AUTHORITATIVE",
      concept: forConcept.id,
      note: AUTHORITATIVE_NOTES[table] ?? forConcept.note,
    };
  }
  for (const [deprecation, source] of Object.entries(DERIVED_TABLES)) {
    if (deprecation === table) {
      return { status: "DERIVED", source, note: `Derived from ${source}.` };
    }
  }
  for (const [deprecation, reason] of Object.entries(DEPRECATED_TABLES)) {
    if (deprecation === table) {
      return { status: "DEPRECATED", reason };
    }
  }

  // A referenced table nobody has claimed. If it is unreferenced it is dormant
  // schema; if it is referenced it is a gap in this registry, which the test
  // reports.
  if (fact && fact.total === 0) {
    return { status: "DEPRECATED", reason: "dormant: declared but never referenced" };
  }
  return { status: "UNCLASSIFIED" };
}

/** Concepts with no authoritative store — the measurable gaps. */
export function unmeasuredConcepts(): Concept[] {
  return (Object.values(CONCEPTS) as Concept[]).filter((concept) => concept.table === null);
}

/** Concepts whose store exists but nothing writes it — the dormant gaps. */
export function dormantConcepts(): Concept[] {
  return (Object.values(CONCEPTS) as Concept[]).filter((concept) => {
    if (!concept.table) return false;
    const fact = TABLE_FACTS[concept.table];
    return Boolean(fact && fact.total === 0);
  });
}

/**
 * Tables that ARE an authoritative store for a concept, and that nothing in
 * the codebase reads or writes.
 *
 * A second, deeper form of "dormant" exists and `scripts/check-schema-drift.mjs`
 * measures it: 104 tables are declared in migrations but absent from the
 * database, so the code that uses them has been failing silently rather than
 * writing nothing. Those are not dormant, they are *missing*. This registry
 * cannot see that on its own — it reads migrations, which claim they applied.
 */
export function dormantAuthoritativeTables(): Array<{ concept: ConceptId; table: string }> {
  const seen = new Set<string>();
  return (Object.values(CONCEPTS) as Concept[])
    .filter((concept) => {
      if (!concept.table) return false;
      const fact = TABLE_FACTS[concept.table];
      return Boolean(fact && fact.total === 0);
    })
    .filter((concept) => {
      // Two concepts can share a store (behaviour and avoidance both use
      // user_patterns); the gap is per table, not per concept.
      const table = concept.table as string;
      if (seen.has(table)) return false;
      seen.add(table);
      return true;
    })
    .map((concept) => ({ concept: concept.id, table: concept.table as string }));
}

export const CONCEPT_IDS = Object.keys(CONCEPTS) as ConceptId[];