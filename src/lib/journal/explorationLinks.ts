// JOURNAL V12 — deterministic linkers from journal analysis elements to the
// existing 300+ exploration registry. The analysis stays an invitation, not a
// diagnosis: every click simply opens a real exploration method from the
// registry with the current entry attached as context.

import { getExplorationMethod } from "@/data/journal/explorationRegistry";
import type { ThoughtKind } from "@/types/journal";

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const EMOTION_ALIASES: Record<string, string> = {
  worry: "explore_anxiety",
  worried: "explore_anxiety",
  anxious: "explore_anxiety",
  stress: "explore_anxiety",
  stressed: "explore_anxiety",
  fear: "explore_fear",
  afraid: "explore_fear",
  sadness: "explore_sadness",
  sad: "explore_sadness",
  loneliness: "explore_loneliness",
  lonely: "explore_loneliness",
  joy: "explore_joy",
  happy: "explore_joy",
  gratitude: "explore_gratitude",
  grateful: "explore_gratitude",
  confusion: "explore_confusion",
  confused: "explore_confusion",
  peace: "explore_peace",
  peaceful: "explore_peace",
  calm: "explore_peace",
  anger: "understand_anger",
  angry: "understand_anger",
};

export function methodForEmotion(emotion: string): string {
  const normalized = slug(emotion);
  if (!normalized) return "explore_emotion";

  const alias = EMOTION_ALIASES[normalized];
  if (alias && getExplorationMethod(alias)) return alias;

  const exploratory = `explore_${normalized}`;
  if (getExplorationMethod(exploratory)) return exploratory;

  const direct = normalized;
  if (getExplorationMethod(direct)) return direct;

  if (/anger|irritat|frustrat|resent/.test(normalized)) return "understand_anger";
  if (/fear|anxi|worry|insecure|threat/.test(normalized)) return "explore_fear";
  if (/sad|grief|lonely|disappoint/.test(normalized)) return "explore_sadness";
  if (/joy|gratitud|peace|content|calm/.test(normalized)) return "explore_gratitude";
  if (/confus|unclear|lost/.test(normalized)) return "explore_confusion";
  return "explore_emotion";
}

const THOUGHT_TO_METHOD: Record<ThoughtKind, string> = {
  repeated: "repeated_thinking",
  assumption: "assumption_mapping",
  internal_conflict: "internal_conflict",
  expectation: "expectations",
  comparison: "comparison_loops",
  self_talk: "inner_critic_dialogue",
  recurring_question: "repeated_thinking",
  narrative: "mental_narratives",
};

export function methodForThoughtKind(kind: ThoughtKind | string): string {
  const base = THOUGHT_TO_METHOD[kind as ThoughtKind] ?? "repeated_thinking";
  return getExplorationMethod(base) ? base : "thought_deconstruction";
}

export function methodForSegment(title: string, summary = "", excerpt = ""): string {
  const haystack = `${title} ${summary} ${excerpt}`.toLowerCase();
  if (/memory|remember|past|childhood|yesterday|years ago/.test(haystack)) return "connect_past_present";
  if (/work|task|attention|focus|project/.test(haystack)) return "attention_patterns";
  if (/conversation|friend|partner|mother|father|people|they/.test(haystack)) return "similar_experiences";
  if (/body|tired|breath|ache|sleep/.test(haystack)) return "observe_body";
  if (/shift|changed|later|realiz|notice/.test(haystack)) return "what_changed";
  return "observe_thought";
}

export const kindLabel: Record<string, string> = {
  repeated: "Repeated thought",
  assumption: "Assumption",
  internal_conflict: "Inner conflict",
  expectation: "Expectation",
  comparison: "Comparison",
  self_talk: "Self-talk",
  recurring_question: "Recurring question",
  narrative: "Mental narrative",
};