// Deterministic thought-pattern lexicon for the pre-AI thought-mapping pass.
// Detects the *shape* of thinking — comparisons, expectations, self-talk,
// recurring questions — from the writing itself, with evidence. The AI pass
// refines; the user remains the authority on what is true for them.

import type { ThoughtKind } from "@/types/journal";

export interface ThoughtPatternDef {
  kind: ThoughtKind;
  /** user-facing label for the thought kind */
  label: string;
  /** short, plain-language description used in the UI */
  description: string;
  weight: number;
  /** word stems / phrases */
  markers: string[];
}

export const THOUGHT_PATTERNS: ThoughtPatternDef[] = [
  {
    kind: "comparison",
    label: "Comparison",
    description: "Measuring yourself against someone else's path, pace, or progress.",
    weight: 0.45,
    markers: [
      "compared", "comparing", "comparison", "ahead of me", "falling behind", "behind everyone",
      "everyone else", "everyone seems", "keeping up with", "better than me", "worse than me",
      "why can they", "they have their", "i should be", "should be further", "should be further along",
      "by now i", "at my age", "their timeline", "social media",
    ],
  },
  {
    kind: "expectation",
    label: "Expectation",
    description: "An unspoken 'should' about how life, or you, ought to be.",
    weight: 0.45,
    markers: [
      "should", "shouldn't", "ought to", "supposed to", "expected to", "i expected",
      "i was expecting", "was supposed", "had to", "have to", "must ", "if only i",
      "i need to", "i'm supposed",
    ],
  },
  {
    kind: "self_talk",
    label: "Self-talk",
    description: "The inner voice speaking — how you talk to yourself about yourself.",
    weight: 0.4,
    markers: [
      "i'm not", "i am not", "i'm such", "i am so", "i always", "i never", "i can't",
      "i cannot", "i keep", "i always end up", "why do i", "what is wrong with me",
      "i'm too", "i am too", "i'm a failure", "i failed", "i mess up", "i screwed up",
      "i don't deserve", "i do not deserve",
    ],
  },
  {
    kind: "assumption",
    label: "Assumption",
    description: "Something treated as fact without direct evidence.",
    weight: 0.4,
    markers: [
      "they think", "they probably", "they must", "he thinks", "she thinks",
      "they don't", "they do not", "everyone thinks", "people think", "assume",
      "i bet they", "they must be", "it must be", "obviously they", "they don't care",
      "they don't understand",
    ],
  },
  {
    kind: "internal_conflict",
    label: "Internal conflict",
    description: "Two parts of you pulling in different directions.",
    weight: 0.4,
    markers: [
      "part of me", "on one hand", "on the other hand", "but then", "but another",
      "i want to but", "i know i should but", "although", "torn between", "conflicted",
      "but somehow", "yet i", "two voices",
    ],
  },
  {
    kind: "recurring_question",
    label: "Recurring question",
    description: "A question that keeps returning without an answer.",
    weight: 0.4,
    markers: [
      "why do i", "why am i", "why did i", "why does", "what is wrong", "what's wrong",
      "what am i", "who am i", "what do i", "when will i", "how do i", "how come",
      "i wonder", "i keep asking", "i don't understand why", "i do not understand why",
    ],
  },
  {
    kind: "repeated",
    label: "Repeated thought",
    description: "The same thought appearing again — the mind replaying something.",
    weight: 0.35,
    markers: [
      "again", "kept thinking", "keep thinking", "kept coming back", "keeps coming back",
      "over and over", "again and again", "same thought", "on my mind", "couldn't stop thinking",
      "could not stop thinking", "replaying", "played it back", "all i could think",
      "dwelt on", "circling",
    ],
  },
  {
    kind: "narrative",
    label: "Mental narrative",
    description: "A story you tell about yourself or your life.",
    weight: 0.35,
    markers: [
      "the story", "my story", "i tell myself", "i've always", "i have always",
      "that's just who i am", "that's how i am", "i'm the kind of", "i am the kind of",
      "i'm someone who", "i am someone who", "everyone knows", "it's always been",
      "my whole life",
    ],
  },
];

const NEGATION_CUES = ["not ", "no ", "never ", "isn't ", "wasn't ", "don't ", "didn't ", "can't ", "couldn't ", "without "];

export interface ExtractedThought {
  kind: ThoughtKind;
  text: string;
  evidence: string;
  confidence: number;
}

/**
 * Deterministic first-pass thought mapping. Returns gently-phrased thoughts
 * with the evidence window. The phrasing is deliberately non-diagnostic.
 */
export function extractThoughtPatterns(text: string, max = 5): ExtractedThought[] {
  if (!text || text.trim().length < 4) return [];
  const lower = ` ${text.toLowerCase()} `;
  const results: ExtractedThought[] = [];

  for (const def of THOUGHT_PATTERNS) {
    let score = 0;
    let evidence = "";
    for (const marker of def.markers) {
      const idx = lower.indexOf(marker.toLowerCase());
      if (idx === -1) continue;
      const before = lower.slice(Math.max(0, idx - 24), idx);
      const negated = NEGATION_CUES.some((cue) => before.endsWith(cue));
      const hitWeight = negated ? def.weight * 0.25 : def.weight;
      score += hitWeight;
      const start = Math.max(0, idx - 45);
      const end = Math.min(lower.length, idx + marker.length + 45);
      const window = lower.slice(start, end).trim();
      if (!evidence || window.length < evidence.length) evidence = window;
    }
    if (score > 0) {
      results.push({
        kind: def.kind,
        text: def.label + " appears here — " + def.description.charAt(0).toLowerCase() + def.description.slice(1) + ".",
        evidence: evidence ? `…${evidence}…` : def.description,
        confidence: Math.min(0.7, Math.round(score * 100) / 100),
      });
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence).slice(0, max);
}

export const THOUGHT_KIND_LABEL: Record<ThoughtKind, string> = THOUGHT_PATTERNS.reduce(
  (acc, def) => {
    acc[def.kind] = def.label;
    return acc;
  },
  {} as Record<ThoughtKind, string>,
);