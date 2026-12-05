// JOURNAL V12 — entity types for the Living Journal subsystem.
// Mirrors supabase/migrations/20261202000000_journal_v12.sql.
// These are private, user-owned rows. Nothing here is shared across users.

export type AnalysisStatus = "pending" | "complete" | "failed";
export type ReviewState = "unreviewed" | "confirmed" | "corrected" | "dismissed";
export type Provenance = "ai" | "user" | "deterministic";

export interface JournalDraft {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

export interface JournalAnalysis {
  id: string;
  entry_id: string;
  user_id: string;
  status: AnalysisStatus;
  version: number;
  content_hash: string | null;
  summary: string | null;
  concerns: unknown[];
  uncertainties: unknown[];
  exploration_suggestions: ExplorationSuggestion[];
  model: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface JournalSegment {
  id: string;
  entry_id: string;
  user_id: string;
  position: number;
  title: string;
  summary: string | null;
  excerpt: string | null;
  confidence: number;
  created_at: string;
}

export interface JournalEmotionalSignal {
  id: string;
  entry_id: string;
  user_id: string;
  segment_id: string | null;
  emotion: string;
  family: string | null;
  confidence: number;
  evidence: string | null;
  source: "ai" | "user";
  user_state: ReviewState;
  user_correction: string | null;
  created_at: string;
}

export type ThoughtKind =
  | "repeated"
  | "assumption"
  | "internal_conflict"
  | "expectation"
  | "comparison"
  | "self_talk"
  | "recurring_question"
  | "narrative";

export interface JournalThought {
  id: string;
  entry_id: string;
  user_id: string;
  segment_id: string | null;
  kind: ThoughtKind;
  text: string;
  evidence: string | null;
  confidence: number;
  source: "ai" | "user";
  user_state: ReviewState;
  user_correction: string | null;
  created_at: string;
}

export interface JournalTheme {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description: string | null;
  entry_count: number;
  first_seen_at: string;
  last_seen_at: string;
  confidence: number;
  user_state: "unreviewed" | "confirmed" | "dismissed";
  created_at: string;
  updated_at: string;
}

export type ConnectionEntityType =
  | "entry" | "segment" | "emotion" | "thought" | "theme" | "memory"
  | "question" | "observation" | "insight" | "exploration" | "practice";

export type ConnectionRelation =
  | "similar_to" | "followed_by" | "triggered_by" | "associated_with"
  | "contradicts" | "evolved_into" | "revisited_in" | "explored_through";

export interface JournalConnection {
  id: string;
  user_id: string;
  from_type: ConnectionEntityType;
  from_id: string;
  to_type: ConnectionEntityType;
  to_id: string;
  relation: ConnectionRelation;
  confidence: number;
  explanation: string | null;
  provenance: Provenance;
  user_state: ReviewState;
  created_at: string;
}

export type ExplorationFamily =
  | "observation" | "self_inquiry" | "neti_neti" | "emotional"
  | "cognitive" | "memory" | "integration";

export interface JournalExploration {
  id: string;
  user_id: string;
  entry_id: string | null;
  theme_id: string | null;
  method_id: string;
  method_family: ExplorationFamily;
  title: string;
  status: "active" | "complete" | "abandoned";
  summary: string | null;
  source: "entry" | "insight" | "free";
  created_at: string;
  updated_at: string;
  /** The lineage voice that held this exploration (Guide V12). */
  master_id?: string | null;
  /** Adaptive plan + strategy snapshot, so a paused exploration can resume. */
  metadata?: Record<string, unknown>;
}

export interface JournalExplorationMessage {
  id: string;
  exploration_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface JournalInsight {
  id: string;
  user_id: string;
  theme_id: string | null;
  statement: string;
  explanation: string;
  supporting_entry_ids: string[];
  entry_count: number;
  status: "active" | "confirmed" | "dismissed";
  created_at: string;
  updated_at: string;
}

export interface JournalObservation {
  id: string;
  user_id: string;
  entry_id: string | null;
  exploration_id: string | null;
  method_id: string | null;
  text: string;
  created_at: string;
}

export type FeedbackTargetType =
  | "emotional_signal" | "thought" | "theme" | "connection"
  | "insight" | "analysis" | "exploration";

export interface JournalUserFeedback {
  id: string;
  user_id: string;
  target_type: FeedbackTargetType;
  target_id: string;
  feedback: "confirm" | "correct" | "dismiss";
  note: string | null;
  created_at: string;
}

/** An AI suggestion of a worthwhile exploration method (stored on the analysis). */
export interface ExplorationSuggestion {
  method_id: string;
  family: ExplorationFamily;
  reason: string;
  /** Optional target this suggestion points at (segment id, thought id, ...). */
  target_type?: ConnectionEntityType | "thought" | "emotion" | "segment";
  target_id?: string;
}

/** Full analysis payload as produced by the AI pipeline (validated shape). */
export interface JournalAnalysisPayload {
  summary: string;
  segments: Array<{
    title: string;
    summary: string;
    excerpt: string;
    confidence: number;
  }>;
  emotions: Array<{
    emotion: string;
    family: string | null;
    confidence: number;
    evidence: string;
    segment_position: number | null;
  }>;
  thoughts: Array<{
    kind: ThoughtKind;
    text: string;
    evidence: string;
    confidence: number;
    segment_position: number | null;
  }>;
  concerns: string[];
  uncertainties: string[];
  themes: Array<{ name: string; description: string; confidence: number }>;
  connections: Array<{
    entry_id: string;
    relation: ConnectionRelation;
    explanation: string;
    confidence: number;
  }>;
  exploration_suggestions: ExplorationSuggestion[];
  insight: {
    supported: boolean;
    statement: string;
    explanation: string;
    supporting_entry_ids: string[];
  } | null;
}