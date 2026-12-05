// INTENT UNDERSTANDING — step 1 of the Guide intelligence pipeline.
// Deterministic, offline, testable. The AI never has to guess what the user
// needed; this module names the shape of the need before any model call.

import type { ExplorationFamilyId, GuideIntent, GuideIntentType } from "./types";

const FAMILY_KEYWORDS: Record<ExplorationFamilyId, string[]> = {
  observation: [
    "noticed", "notice", "observe", "watching myself", "aware", "sensation", "felt in my body",
    "reaction", "reacted", "impulse", "breath", "habit", "attention", "wandering",
  ],
  self_inquiry: [
    "who am i", "who i am", "my true self", "real me", "identity", "i am the",
    "witness", "who is thinking", "who is experiencing", "sense of self", "the self",
  ],
  emotional: [
    "feel", "feeling", "felt", "emotion", "angry", "anger", "sad", "sadness", "afraid",
    "scared", "fear", "anxious", "anxiety", "lonely", "loneliness", "guilt", "guilty",
    "shame", "ashamed", "jealous", "jealousy", "hurt", "grief", "overwhelmed", "numb",
  ],
  shadow: [
    "always", "every time", "keeps happening", "again and again", "pattern", "recurring",
    "repeat", "why do i", "avoid", "procrastinate", "people pleas", "perfection",
    "control", "sabotage", "rejection", "projection", "assume", "belief", "can't say no",
  ],
  wisdom: [
    "meaning", "purpose", "gita", "upanishad", "buddhi", "buddhist", "stoic", "stoicism",
    "philosophy", "yoga sutra", "wisdom", "perspective", "how should i think", "should i",
  ],
};

/** Emotion tags → family-relevant hints, used for module selection. */
export const EMOTION_TERMS: Record<string, string[]> = {
  anger: ["angry", "anger", "furious", "rage", "irritat", "pissed", "mad at", "resent", "frustrat"],
  fear: ["afraid", "scared", "fear", "fearful", "terrified", "dread", "frightened"],
  anxiety: ["anxious", "anxiety", "worried", "worry", "nervous", "on edge", "restless", "panick"],
  sadness: ["sad", "sadness", "grief", "grieving", "loss", "cry", "crying", "heartbroken", "heavy heart", "down"],
  jealousy: ["jealous", "jealousy", "envy", "envious"],
  guilt: ["guilt", "guilty", "my fault", "shouldn't have", "regret"],
  shame: ["shame", "ashamed", "something wrong with me", "unworthy", "worthless", "disgusting about"],
  loneliness: ["lonely", "loneliness", "alone", "no one", "isolated", "nobody knows"],
  overwhelm: ["overwhelmed", "too much", "can't cope", "drowning", "flooded", "exhausted"],
  confusion: ["confused", "lost", "don't know", "unclear", "torn", "conflicted"],
};

const CRISIS_TERMS = [
  "kill myself", "end my life", "ending my life", "end it all", "suicide", "suicidal",
  "want to die", "want to be dead", "better off dead", "about dying", "thinking about dying",
  "self harm", "hurt myself", "cut myself", "no reason to live",
];

const STOP_WORDS = new Set([
  "about", "after", "again", "against", "always", "another", "because", "been", "being",
  "before", "between", "both", "came", "can", "cant", "come", "could", "did", "does", "doing",
  "done", "down", "each", "even", "ever", "every", "feel", "felt", "find", "first", "from",
  "gave", "gets", "give", "going", "gone", "happen", "happened", "has", "have", "having",
  "here", "him", "his", "how", "into", "isn", "its", "itself", "just", "keep", "kept",
  "kind", "knew", "know", "last", "let", "like", "ll", "look", "made", "make", "many",
  "maybe", "might", "more", "most", "much", "must", "need", "never", "not", "nothing",
  "now", "off", "once", "one", "only", "other", "our", "out", "over", "own", "really",
  "right", "said", "same", "say", "see", "seem", "seen", "she", "should", "since", "some",
  "something", "still", "such", "sure", "take", "than", "that", "the", "their", "them",
  "then", "there", "these", "they", "thing", "things", "think", "this", "those", "through",
  "too", "took", "true", "under", "until", "upon", "very", "want", "was", "way", "well",
  "went", "were", "what", "when", "where", "which", "while", "who", "whom", "whose", "why",
  "will", "with", "within", "without", "won", "would", "you", "your",
]);

/** Normalise text for matching — lowercase, straighten apostrophes. */
export function normalize(text: string): string {
  return " " + text.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ") + " ";
}

function countHits(text: string, terms: string[]): number {
  return terms.reduce((sum, term) => (text.includes(term) ? sum + 1 : sum), 0);
}

/**
 * Understand what the user is bringing. Never interprets; only classifies the
 * shape of the need so the selector can choose a fitting exploration.
 */
export function understandIntent(text: string): GuideIntent {
  const t = normalize(text);

  const safety: GuideIntent["safety"] = CRISIS_TERMS.some((term) => t.includes(term))
    ? "crisis"
    : "ok";

  const emotions = Object.entries(EMOTION_TERMS)
    .filter(([, terms]) => countHits(t, terms) > 0)
    .map(([tag]) => tag);

  const familyScores: Record<ExplorationFamilyId, number> = {
    observation: 0,
    self_inquiry: 0,
    emotional: 0,
    shadow: 0,
    wisdom: 0,
  };
  for (const family of Object.keys(familyScores) as ExplorationFamilyId[]) {
    familyScores[family] = countHits(t, FAMILY_KEYWORDS[family]);
  }

  // Intention type — what the user is asking FOR, not what they are saying about.
  let type: GuideIntentType = "observe";
  if (/\?$/.test(text.trim()) || t.includes(" why ") || t.includes(" how do i ") || t.includes("what should")) {
    type = "understand";
  }
  if (t.includes("who am i") || t.includes("true self") || t.includes("real me")) type = "inquire";
  if (countHits(t, SHADOW_QUESTION_MARKS) > 0) type = "pattern";
  if (t.includes("should i") || t.includes("which one") || t.includes("decide") || t.includes("decision")) {
    type = "decide";
  }
  if (countHits(t, FAMILY_KEYWORDS.wisdom) >= 2) type = "wisdom";
  // Expressing strong feeling outweighs questions: being heard precedes answers.
  // Only an explicit question keeps the message in "understand".
  if (emotions.length > 0 && !/\?\s*$/.test(text.trim())) {
    type = "process";
  }

  const topics = extractTopics(t);

  // Clarity — length + specificity + presence of concrete anchors (people, events).
  const words = t.trim().split(/\s+/).filter(Boolean).length;
  const hasAnchor = /(yesterday|today|last|my |at work|at home|with my|said|told|meeting|friend|partner|mother|father|boss|colleague|class)/.test(t);
  const clarity = Math.max(0.05, Math.min(1, 0.15 + Math.min(words, 40) / 60 + (hasAnchor ? 0.25 : 0)));

  const asksQuestion = /\?\s*$/.test(text.trim());

  return { type, familyScores, emotions, topics, safety, clarity, asksQuestion };
}

const SHADOW_QUESTION_MARKS = [
  "why do i always", "why do i keep", "why does this always", "same thing", "keeps happening",
  "again and again", "every time i", "i always end up", "why am i like this",
];

export function extractTopics(text: string): string[] {
  const words: string[] = text.toLowerCase().match(/[a-z][a-z'-]{3,}/g) ?? [];
  return [...new Set(words.filter((w) => !STOP_WORDS.has(w) && w.length > 3))].slice(0, 12);
}

/** Best family for an intent — used when no modality signal matched. */
export function intentFamily(intent: GuideIntent): ExplorationFamilyId {
  const best = (Object.entries(intent.familyScores) as Array<[ExplorationFamilyId, number]>)
    .sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) return best[0];
  switch (intent.type) {
    case "process":
      return "emotional";
    case "inquire":
      return "self_inquiry";
    case "pattern":
      return "shadow";
    case "wisdom":
      return "wisdom";
    default:
      return "observation";
  }
}