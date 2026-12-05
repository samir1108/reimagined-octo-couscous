// ============================================================
// LifeSessionBridge — turns a LIFE discovery into a real session.
// It never invents a new session implementation. It routes to the
// existing ConsciousOS session surfaces:
//   1. the 300+ exploration registry (JournalInnerExplorer) —
//      the primary inner-work session engine;
//   2. Guide modes, when a conversational frame fits better;
//   3. curated Experience routes (observation / self-inquiry /
//      neti-neti / pranayama / wisdom) for classical practices.
// After a session completes, LifeContext is updated through the
// existing journal_explorations + journal_observations rows.
// ============================================================

import type { LifeAnalyst } from "./types";

export type SessionSurface = "explore" | "guide" | "experience";

export interface SessionRecommendation {
  surface: SessionSurface;
  /** Route to navigate to (relative app path). */
  path: string;
  /** Registry method id for explore surface. */
  methodId?: string;
  /** Guide mode id for guide surface. */
  guideMode?: string;
  title: string;
  reason: string;
  analyst: LifeAnalyst;
  family: string;
}

/** Analyst → the concrete session that suits it (deterministic, evidence-led). */
const ANALYST_TO_SESSION: Record<LifeAnalyst, Omit<SessionRecommendation, "reason" | "surface"> & { surface: SessionSurface; path: string }> = {
  emotion: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "observe_emotion",
    title: "Emotional Observation",
    analyst: "emotion",
    family: "observation",
  },
  thought: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "observe_thought",
    title: "Thought Watching",
    analyst: "thought",
    family: "observation",
  },
  behavior: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "observe_reaction",
    title: "Reaction Observation",
    analyst: "behavior",
    family: "observation",
  },
  belief: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "belief_exploration",
    title: "Belief Investigation",
    analyst: "belief",
    family: "cognitive",
  },
  memory: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "revisit_memory",
    title: "Memory Revisit",
    analyst: "memory",
    family: "memory",
  },
  relationship: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "relationship_observation",
    title: "Relationship Mirror",
    analyst: "relationship",
    family: "observation",
  },
  trigger: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "observe_trigger",
    title: "Trigger Observation",
    analyst: "trigger",
    family: "observation",
  },
  decision: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "decision_exploration",
    title: "Decision Exploration",
    analyst: "decision",
    family: "integration",
  },
  identity: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "i_am_not_this_thought",
    title: "Neti Neti",
    analyst: "identity",
    family: "neti_neti",
  },
  shadow: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "shadow_inquiry",
    title: "Shadow Inquiry",
    analyst: "shadow",
    family: "neti_neti",
  },
  growth: {
    surface: "explore",
    path: "/app/journal/explore",
    methodId: "what_did_i_discover",
    title: "What Did I Discover?",
    analyst: "growth",
    family: "integration",
  },
  consciousness: {
    surface: "experience",
    path: "/experience/neti-neti",
    title: "Neti Neti",
    analyst: "consciousness",
    family: "neti_neti",
  },
};

/** Fear patterns get a dedicated fear inquiry, per the spec. */
const FEAR_SESSION: SessionRecommendation = {
  surface: "explore",
  path: "/app/journal/explore",
  methodId: "explore_fear",
  title: "Fear Inquiry",
  analyst: "emotion",
  family: "emotional",
  reason:
    "Fear is not resolved by force. Fear inquiry lets you meet it directly and find out what it is actually protecting.",
};

/**
 * Map a LIFE finding/discovery to the best existing session.
 * `text` lets a fear/biased pattern override the default routing.
 */
export function recommendSession(input: {
  analyst: LifeAnalyst;
  text?: string;
  entryId?: string | null;
  confidence?: number;
}): SessionRecommendation {
  const base = ANALYST_TO_SESSION[input.analyst] ?? ANALYST_TO_SESSION.thought;
  const text = `${input.text ?? ""}`.toLowerCase();

  if (/(fear|afraid|scared|terrified|anxious|anxiety|worry|panic|dread)/.test(text)) {
    return withEntry(FEAR_SESSION, input.entryId);
  }

  if (/(overwhelm|too much|can'?t cope|flooded)/.test(text) && base.surface === "explore") {
    return withEntry(
      {
        ...base,
        path: "/app/journal/explore",
        methodId: "observe_breath",
        title: "Breath Observation",
        family: "observation",
        reason:
          "This looks like overwhelm. Breath observation settles the system first, so later work can actually land.",
      },
      input.entryId,
    );
  }

  const rec: SessionRecommendation = {
    surface: base.surface,
    path: base.path,
    methodId: "methodId" in base ? base.methodId : undefined,
    guideMode: "guideMode" in base ? (base as any).guideMode : undefined,
    title: base.title,
    reason: reasonFor(input.analyst),
    analyst: base.analyst,
    family: base.family,
  };
  return withEntry(rec, input.entryId);
}

function withEntry(rec: SessionRecommendation, entryId?: string | null): SessionRecommendation {
  if (!entryId || rec.surface !== "explore") return rec;
  const separator = rec.path.includes("?") ? "&" : "?";
  return { ...rec, path: `${rec.path}${separator}method=${encodeURIComponent(rec.methodId ?? "")}&entry=${encodeURIComponent(entryId)}` };
}

function reasonFor(analyst: LifeAnalyst): string {
  const reasons: Record<LifeAnalyst, string> = {
    emotion: "This discovery is about an emotional pattern. Observation keeps the emotion workable without fixing it.",
    thought: "This is a repeated thought. Watching it as an object loosens it faster than analysing it.",
    behavior: "This is a behavioural pattern. Observing the reaction before acting creates the pause.",
    belief: "This is a belief hypothesis. Belief investigation tests it against lived evidence.",
    memory: "A memory is doing work here. Revisiting it in the present changes what it can hold.",
    relationship: "This involves another person. The relationship mirror works with the dynamic, not the blame.",
    trigger: "Something appears to precede the shift. Trigger observation finds the sequence.",
    decision: "You are weighing something. Decision exploration separates the options from the fear.",
    identity: "This touches who you take yourself to be. Neti Neti separates the observer from the identified.",
    shadow: "Something is being kept out of view. Shadow inquiry approaches it respectfully.",
    growth: "Something shifts here. Naming it honestly is the integration.",
    consciousness: "This is about awareness itself. Neti Neti turns attention back to its source.",
  };
  return reasons[analyst] ?? reasons.thought;
}

/** The spec's explicit examples, used to seed the Explore hub. */
export const LIFE_EXPLORE_SURFACES: {
  id: string;
  title: string;
  subtitle: string;
  path: string;
}[] = [
  { id: "living-diary", title: "Living Diary", subtitle: "Your entries, read as one continuous life", path: "/app/journal/entries" },
  { id: "calendar", title: "Life Calendar", subtitle: "Write on any day, past or present", path: "/app/journal/calendar" },
  { id: "thought-observatory", title: "Thought Observatory", subtitle: "Watch recurring thoughts", path: "/app/journal/thoughts" },
  { id: "emotion-atlas", title: "Emotion Atlas", subtitle: "The emotional landscape", path: "/app/journal/emotions" },
  { id: "memory-palace", title: "Memory Palace", subtitle: "Memories and how they return", path: "/app/journal/memories" },
  { id: "dream-archive", title: "Dream Archive", subtitle: "Every dream you have written down", path: "/app/journal/entries?kind=dream" },
  { id: "pattern-mirror", title: "Pattern Mirror", subtitle: "Repeated responses, seen clearly", path: "/app/journal/thoughts" },
  { id: "belief-explorer", title: "Belief Explorer", subtitle: "Hypotheses about what you hold", path: "/app/journal/explore?method=belief_exploration" },
  { id: "decision-journal", title: "Decision Journal", subtitle: "What you are weighing", path: "/app/journal/explore?method=decision_exploration" },
  { id: "life-timeline", title: "Life Timeline", subtitle: "Read as one continuous story", path: "/app/journal/timeline" },
  { id: "ask-your-life", title: "Ask Your Life", subtitle: "Question your own record", path: "/app/guide?mode=pattern_finder" },
  { id: "identity-explorer", title: "Identity Explorer", subtitle: "Who is experiencing all of this?", path: "/experience/neti-neti" },
];