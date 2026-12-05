// JOURNAL V12 — analysis schema + validator.
//
// The AI pipeline (edge) produces a structured analysis payload. This module
// validates and normalizes it so the UI can render it reliably, and so tests
// can assert on the shape. Kept pure (no DOM, no Supabase) so it is shared
// between the client and the Deno edge function.

import type {
  JournalAnalysisPayload,
  ExplorationSuggestion,
  ExplorationFamily,
  ThoughtKind,
  ConnectionRelation,
} from "@/types/journal";

const MAX_SEGMENTS = 12;
const MAX_EMOJIS = 8; // "emotional signals" cap — keep small, honest, non-diagnostic
const MAX_THOUGHTS = 8;
const MAX_THEMES = 8;
const MAX_CONNECTIONS = 6;

const VALID_KINDS: readonly ThoughtKind[] = [
  "repeated", "assumption", "internal_conflict", "expectation",
  "comparison", "self_talk", "recurring_question", "narrative",
];

const VALID_RELATIONS: readonly ConnectionRelation[] = [
  "similar_to", "followed_by", "triggered_by", "associated_with",
  "contradicts", "evolved_into", "revisited_in", "explored_through",
];

const VALID_FAMILIES: readonly ExplorationFamily[] = [
  "observation", "self_inquiry", "neti_neti", "emotional",
  "cognitive", "memory", "integration",
];

function clamp(x: number, lo = 0, hi = 1): number {
  if (typeof x !== "number" || Number.isNaN(x)) return lo;
  return Math.max(lo, Math.min(hi, x));
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function safeNum(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? clamp(n) : fallback;
}

/**
 * Coerce the AI's raw JSON into a valid JournalAnalysisPayload. Anything that
 * is missing, malformed, or out of range is dropped rather than surfaced as
 * broken data. The user sees only what the system is confident it derived
 * from what they actually wrote.
 */
export function validateAnalysis(raw: unknown): {
  valid: boolean;
  error?: string;
  payload: JournalAnalysisPayload | null;
} {
  if (!isObj(raw)) return { valid: false, error: "expected object", payload: null };
  const obj = raw as Record<string, unknown>;

  const summary = typeof obj.summary === "string" ? obj.summary.trim() : "";
  if (!summary) return { valid: false, error: "missing summary", payload: null };

  // Segments
  const segments: JournalAnalysisPayload["segments"] = [];
  if (Array.isArray(obj.segments)) {
    for (const s of obj.segments.slice(0, MAX_SEGMENTS)) {
      if (isObj(s) && typeof s.title === "string" && s.title.trim()) {
        segments.push({
          title: s.title.slice(0, 120),
          summary: typeof s.summary === "string" ? s.summary.slice(0, 500) : "",
          excerpt: typeof s.excerpt === "string" ? s.excerpt.slice(0, 800) : "",
          confidence: safeNum(s.confidence),
        });
      }
    }
  }

  // Emotions
  const emotions: JournalAnalysisPayload["emotions"] = [];
  if (Array.isArray(obj.emotions)) {
    for (const e of obj.emotions.slice(0, MAX_EMOJIS)) {
      if (isObj(e) && typeof e.emotion === "string" && e.emotion.trim()) {
        emotions.push({
          emotion: e.emotion.slice(0, 60),
          family: typeof e.family === "string" && e.family ? e.family.slice(0, 40) : null,
          confidence: safeNum(e.confidence),
          evidence: typeof e.evidence === "string" ? e.evidence.slice(0, 500) : "",
          segment_position: typeof e.segment_position === "number" ? Math.trunc(e.segment_position as number) : null,
        });
      }
    }
  }

  // Thoughts
  const thoughts: JournalAnalysisPayload["thoughts"] = [];
  if (Array.isArray(obj.thoughts)) {
    for (const t of obj.thoughts.slice(0, MAX_THOUGHTS)) {
      if (isObj(t) && typeof t.text === "string" && t.text.trim()) {
        const kind = VALID_KINDS.includes(t.kind as ThoughtKind) ? (t.kind as ThoughtKind) : "repeated";
        thoughts.push({
          kind,
          text: t.text.slice(0, 300),
          evidence: typeof t.evidence === "string" ? t.evidence.slice(0, 500) : "",
          confidence: safeNum(t.confidence),
          segment_position: typeof t.segment_position === "number" ? Math.trunc(t.segment_position as number) : null,
        });
      }
    }
  }

  // Concerns / uncertainties
  const asStringArray = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 6).map((item) => item.trim())
      : [];
  const concerns = asStringArray(obj.concerns);
  const uncertainties = asStringArray(obj.uncertainties);

  // Themes
  const themes: JournalAnalysisPayload["themes"] = [];
  if (Array.isArray(obj.themes)) {
    for (const th of obj.themes.slice(0, MAX_THEMES)) {
      if (isObj(th) && typeof th.name === "string" && th.name.trim()) {
        themes.push({
          name: th.name.slice(0, 80),
          description: typeof th.description === "string" ? th.description.slice(0, 500) : "",
          confidence: safeNum(th.confidence),
        });
      }
    }
  }

  // Connections (only to entries that exist — entry_id required)
  const connections: JournalAnalysisPayload["connections"] = [];
  if (Array.isArray(obj.connections)) {
    for (const c of obj.connections.slice(0, MAX_CONNECTIONS)) {
      if (isObj(c) && typeof c.entry_id === "string" && c.entry_id.trim() &&
          VALID_RELATIONS.includes(c.relation as ConnectionRelation)) {
        connections.push({
          entry_id: c.entry_id,
          relation: c.relation as ConnectionRelation,
          explanation: typeof c.explanation === "string" ? c.explanation.slice(0, 500) : "",
          confidence: safeNum(c.confidence),
        });
      }
    }
  }

  // Exploration suggestions
  const exploration_suggestions: ExplorationSuggestion[] = [];
  if (Array.isArray(obj.exploration_suggestions)) {
    for (const s of obj.exploration_suggestions) {
      if (isObj(s) && typeof s.method_id === "string" && s.method_id.trim() &&
          typeof s.reason === "string" && s.reason.trim() &&
          VALID_FAMILIES.includes(s.family as ExplorationFamily)) {
        exploration_suggestions.push({
          method_id: s.method_id.slice(0, 80),
          family: s.family as ExplorationFamily,
          reason: s.reason.slice(0, 400),
        });
      }
    }
  }

  // Insight (optional, only when supported)
  const rawInsight = obj.insight;
  let insight: JournalAnalysisPayload["insight"] = null;
  if (isObj(rawInsight) && rawInsight.supported === true && typeof rawInsight.statement === "string" &&
      typeof rawInsight.explanation === "string") {
    const supporting = Array.isArray(rawInsight.supporting_entry_ids)
      ? rawInsight.supporting_entry_ids.filter((id): id is string => typeof id === "string" && typeof id.trim === "function" && id.trim().length > 0)
      : [];
    insight = {
      supported: true,
      statement: rawInsight.statement.slice(0, 600),
      explanation: rawInsight.explanation.slice(0, 800),
      supporting_entry_ids: supporting.slice(0, 10),
    };
  }

  return {
    valid: true,
    payload: {
      summary,
      segments,
      emotions,
      thoughts,
      concerns,
      uncertainties,
      themes,
      connections,
      exploration_suggestions,
      insight,
    },
  };
}