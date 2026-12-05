// GUIDE V12 — THE AI INNER GUIDANCE & CONSCIOUSNESS EXPLORATION ENGINE
// ─────────────────────────────────────────────────────────────────────────────
// A deterministic, testable intelligence layer that decides WHAT to explore
// before the AI decides HOW to speak. The model writes the words; this engine
// decides the direction. Philosophy: the goal is not dependence on AI, but the
// gradual growth of the user's own capacity for awareness and discernment.
//
// Architecture (mirrors GUIDE_V12 spec §3):
//   user input → intent understanding → context retrieval → consciousness profile
//     → pattern recognition → exploration strategy selection → question/practice
//     → adaptive next step → insight generation → journal integration
//
// This module is pure TypeScript — no React, no network, no Supabase. The UI
// layer (src/components/guide/v12) and the page (src/pages/Guide.tsx) render
// what this engine decides; existing systems (sessions, guide-chat streaming,
// personalization engine, journal V12 tables) carry the persistence.

/** The five exploration families of Guide V12. */
export type ExplorationFamilyId =
  | "observation"
  | "self_inquiry"
  | "emotional"
  | "shadow"
  | "wisdom";

/** The four classical yoga paths, used as *suggestions*, never as labels. */
export type YogaPath = "raja" | "jnana" | "bhakti" | "karma";

/** Interaction formats Guide can use (spec §6). */
export type InteractionType =
  | "conversation"        // free conversational guidance
  | "one_question"        // one-question-at-a-time exploration
  | "guided_inquiry"      // multi-step guided inquiry
  | "observation"         // interactive observation
  | "thought_map"         // thought mapping
  | "emotion_map"         // emotion mapping
  | "timeline"            // timeline exploration
  | "relationship_map"    // relationship mapping
  | "belief_exploration"  // belief exploration
  | "body_awareness"      // body awareness
  | "breath"              // breathing interaction
  | "reflection"          // reflection exercise
  | "journaling"          // journaling prompt
  | "decision"            // decision exploration
  | "wisdom"              // wisdom contemplation
  | "silence"             // guided silence
  | "choices";            // choice-based exploration

/** One phase of an exploration arc. Phases advance adaptively, never forcefully. */
export interface ArcPhase {
  /** Short internal name — never spoken to the user. */
  phase: string;
  /** What this phase is for (drives the AI directive). */
  goal: string;
  /** Approximate share of a short session this phase may occupy. */
  weight: number;
}

/** A single question probe offered to the AI as a candidate, not a script. */
export interface QuestionProbe {
  /** The question itself. */
  q: string;
  /** When this probe fits (kept internal — the AI adapts wording). */
  when?: string;
}

export interface ModalitySpec {
  id: string;
  family: ExplorationFamilyId;
  name: string;
  sanskrit?: string;
  /** One line: what this exploration is for. Shown in the UI. */
  purpose: string;
  /** Human-readable entry conditions — shown in the framework sheet. */
  entry: string[];
  /** Where this method comes from (spec §11 — wisdom provenance). */
  lineage: string;
  /** Keyword/phrase signals that make this modality relevant. */
  signals: string[];
  /** Yoga path affinities, strongest first. */
  yoga: YogaPath[];
  /** Default interaction format. */
  interaction: InteractionType;
  /** Typical session length target in minutes. */
  minutes: 1 | 3 | 5 | 10 | 20;
  /** The arc this conversation walks (defaults to the family arc). */
  arc?: ArcPhase[];
  /** Question framework — candidate probes the AI may adapt. */
  questions: QuestionProbe[];
  /** How we know this exploration has done its work. */
  completion: string[];
  /** Insight extraction hooks — what to lift from the transcript. */
  insight: {
    observe: string;
    explore: string;
    carry: string;
    next?: string;
  };
  /** Optional wisdom anchors — always framed as interpretation, not fact. */
  wisdom?: Array<{ source: string; concept: string; note: string }>;
}

export interface ExplorationFamily {
  id: ExplorationFamilyId;
  label: string;
  sanskrit?: string;
  blurb: string;
  /** Which journal_v12 method_family row this maps to. */
  journalFamily: "observation" | "self_inquiry" | "neti_neti" | "emotional" | "cognitive" | "integration";
}

/** What the user seems to need right now (spec §3 intent understanding). */
export type GuideIntentType =
  | "express"        // needs to be heard
  | "understand"     // wants to understand an experience
  | "observe"        // wants to notice without changing
  | "inquire"        // existential / self-inquiry
  | "process"        // emotional processing
  | "pattern"        // recurring behaviour / pattern
  | "wisdom"         // seeks perspective / meaning
  | "decide";        // sitting with a decision

export interface GuideIntent {
  type: GuideIntentType;
  /** Family scores, 0..1, higher = stronger signal. */
  familyScores: Record<ExplorationFamilyId, number>;
  /** Detected emotion tags, e.g. ["anger", "anxiety"]. */
  emotions: string[];
  /** Free-form topic words extracted from the message. */
  topics: string[];
  /** True when the text suggests a crisis — UI routes to support. */
  safety: "ok" | "crisis";
  /** 0..1 — how specific and articulated the message is. */
  clarity: number;
  /** True when the user asks a direct question that expects an answer. */
  asksQuestion: boolean;
}

export interface GuideContextBundle {
  /** Overall consciousness band (0..10). */
  band?: number | null;
  bandName?: string | null;
  /** Yoga path affinity from the consciousness profile. */
  yogaAffinity?: YogaPath | null;
  /** Current time-of-day slot. */
  slot?: "morning" | "midday" | "evening" | "night" | "general" | null;
  /** Number of sessions completed (drives depth, never shown raw). */
  totalSessions?: number | null;
  /** Open personalization threads (user-chosen questions). */
  openThreads?: Array<{ id: string; question: string; depthMode: string }>;
  /** User-selected goals. */
  goals?: Array<{ id: string; goal: string; lifeDomain?: string | null }>;
  /** Recently explored modality ids (recency penalty). */
  recentModalityIds?: string[];
  /** Recent discoveries the user agreed to keep. */
  discoveries?: Array<{ id: string; statement: string; createdAt: string }>;
  /** True when the user signalled overwhelm recently. */
  userOverwhelmed?: boolean;
  /** First name, if known. */
  userName?: string | null;
  /** V-level from the consciousness engine (drives depth, never shown raw). */
  vLevel?: number | null;
  /** Current state label reported by the engine (e.g. steady, contracted). */
  awarenessState?: string | null;
  /** Engine-flagged active loops — hypotheses to verify, never facts. */
  activeLoops?: string[];
  /** Life domains currently in focus (0..10 integration). */
  lifeDomains?: Record<string, number>;
  /** Suggested dominant yoga path from the profile. */
  dominantPath?: string | null;
  /** Recent journal snippets in the user's own words. */
  journalNotes?: string[];
}

export type ContextSource =
  | "known"          // engine-known, stable profile facts
  | "user_shared"    // user explicitly shared / chose
  | "ai_inference"   // AI-generated hypothesis — never a fact
  | "unverified"     // interpretation not yet checked by the user
  | "historical";    // older pattern evidence

export interface ContextItem {
  text: string;
  source: ContextSource;
}

export interface ExplorationStrategy {
  modalityId: string;
  family: ExplorationFamilyId;
  interaction: InteractionType;
  yogaPath: YogaPath;
  /** Target session length. */
  minutes: 1 | 3 | 5 | 10 | 20;
  /** arrive → observe → investigate → experiment → integrate (softened, never forced). */
  depth: "arrive" | "observe" | "investigate" | "experiment" | "integrate";
  /** Why this was chosen — plain language, no scores (spec §2). */
  reason: string;
  /** Alternates offered on the entry screen. */
  alternatives: Array<{ modalityId: string; name: string; reason: string }>;
}

export interface SessionStep {
  id: string;
  /** The phase name (internal — never shown to the user). */
  phase: string;
  /** What the AI should try to accomplish this step. */
  goal: string;
  /** Interaction this step prefers. */
  interaction: InteractionType;
  /** Optional steps are skipped when time or readiness is short. */
  optional: boolean;
  /** Candidate probes, adapted by the AI. */
  probes: QuestionProbe[];
}

export interface SessionPlan {
  modalityId: string;
  title: string;
  minutes: number;
  steps: SessionStep[];
  completion: string[];
  /** The micro-practice / "something to observe" line, if any. */
  carry?: string;
}

/** A message in a Guide conversation. */
export interface GuideMessage {
  role: "user" | "assistant" | "system";
  content: string;
  /** Guest speaker (Elder council) when the server emits one. */
  speakerId?: string | null;
  /** Choice chips attached to an assistant message (choice-based exploration). */
  choices?: string[];
  /** Which plan step this message belongs to. */
  stepId?: string;
}

/** Live session state (client-side, adaptive). */
export interface ExplorationSessionState {
  plan: SessionPlan;
  stepIndex: number;
  /** Step ids the user has engaged with. */
  completedSteps: string[];
  messages: GuideMessage[];
  startedAt: number;
  paused: boolean;
}

/** The structured insight a finished exploration can offer to the Journal. */
export interface InsightDraft {
  statement: string;
  explanation: string;
  /** User words that support this insight (evidence — spec §11). */
  evidence: string[];
  /** The "something to observe" micro-practice. */
  carry?: string;
  /** A possible next exploration. */
  nextModalityId?: string;
  status: "draft";
}