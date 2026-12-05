// Deterministic emotion lexicon.
// Powers the pre-AI signal pass on BOTH client and edge function: the system
// can surface honest "possible emotional signals" from the writing itself,
// with evidence quotes, before any model call. The AI pass refines this; the
// user has final authority over every signal.

export interface EmotionLexiconEntry {
  /** canonical emotion label surfaced to the user */
  emotion: string;
  family: "fear" | "sadness" | "anger" | "joy" | "calm" | "confusion" | "mixed";
  /** word stems / phrases; matched case-insensitively as substrings */
  markers: string[];
  /** intensity 0..1 of a single marker hit (language is soft, so keep low) */
  weight: number;
}

export const EMOTION_LEXICON: EmotionLexiconEntry[] = [
  // fear family
  { emotion: "Anxiety", family: "fear", weight: 0.45, markers: ["anxious", "anxiety", "worried", "worry", "worrying", "nervous", "uneasy", "on edge", "dread", "restless", "panick", "tense"] },
  { emotion: "Fear", family: "fear", weight: 0.5, markers: ["afraid", "scared", "fear", "frightened", "terrified", "fearful"] },
  { emotion: "Insecurity", family: "fear", weight: 0.4, markers: ["insecure", "not enough", "not good enough", "self-doubt", "doubting myself", "imposter"] },
  { emotion: "Overwhelm", family: "fear", weight: 0.45, markers: ["overwhelmed", "overwhelming", "too much", "drowning", "swamped", "can't keep up", "cannot keep up"] },
  // sadness family
  { emotion: "Sadness", family: "sadness", weight: 0.5, markers: ["sad", "sadness", "down", "low", "heavy", "heavy heart", "grief", "grieving", "mourning", "heartbroken"] },
  { emotion: "Loneliness", family: "sadness", weight: 0.45, markers: ["lonely", "loneliness", "alone", "isolated", "no one", "nobody", "disconnected", "left out"] },
  { emotion: "Disappointment", family: "sadness", weight: 0.4, markers: ["disappointed", "disappointing", "let down", "expected more", "fell short"] },
  { emotion: " emptiness", family: "sadness", weight: 0.4, markers: ["empty", "emptiness", "numb", "hollow", "void inside"] },
  { emotion: "Guilt", family: "sadness", weight: 0.4, markers: ["guilty", "guilt", "my fault", "blame myself", "ashamed", "shame"] },
  // anger family
  { emotion: "Anger", family: "anger", weight: 0.5, markers: ["angry", "anger", "furious", "mad", "rage", "irritated", "annoyed", "frustrated", "frustration", "pissed"] },
  { emotion: "Resentment", family: "anger", weight: 0.4, markers: ["resent", "resentful", "bitter", "unfair", "not fair"] },
  // joy family
  { emotion: "Joy", family: "joy", weight: 0.5, markers: ["joy", "joyful", "happy", "happiness", "delight", "delighted", "elated", "glad", "wonderful", "alive"] },
  { emotion: "Excitement", family: "joy", weight: 0.45, markers: ["excited", "exciting", "excitement", "thrilled", "energized", "pumped", "eager", "looking forward"] },
  { emotion: "Gratitude", family: "joy", weight: 0.45, markers: ["grateful", "gratitude", "thankful", "thanks", "appreciate", "blessed"] },
  { emotion: "Love", family: "joy", weight: 0.45, markers: ["love", "loving", "adore", "tender", "warmth toward", "affection"] },
  { emotion: "Pride", family: "joy", weight: 0.4, markers: ["proud", "pride", "accomplished", "achievement"] },
  { emotion: "Hope", family: "joy", weight: 0.4, markers: ["hope", "hopeful", "optimistic", "looking forward to", "possibility", "maybe things"] },
  // calm family
  { emotion: "Peace", family: "calm", weight: 0.45, markers: ["peace", "peaceful", "calm", "still", "stillness", "serene", "settled", "quiet mind", "at ease", "relaxed"] },
  { emotion: "Contentment", family: "calm", weight: 0.4, markers: ["content", "contentment", "satisfied", "fulfilled", "enough"] },
  // confusion family
  { emotion: "Confusion", family: "confusion", weight: 0.45, markers: ["confused", "confusion", "unclear", "don't know", "do not know", "lost", "torn", "uncertain", "unsure", "questioning"] },
  { emotion: "Surprise", family: "confusion", weight: 0.35, markers: ["surprised", "surprise", "unexpected", "didn't expect", "did not expect", "sudden realization", "struck me"] },
  // mixed / relational
  { emotion: "Comparison", family: "mixed", weight: 0.4, markers: ["compared", "comparing", "comparison", "behind", "ahead of me", "falling behind", "everyone else", "keeping up"] },
  { emotion: "Longing", family: "mixed", weight: 0.4, markers: ["longing", "yearn", "yearning", "wish", "wanting", "miss", "craving", "hungry for"] },
  { emotion: "Nostalgia", family: "mixed", weight: 0.35, markers: ["nostalgia", "nostalgic", "used to", "remember when", "the old days", "miss those days"] },
  { emotion: "Envy", family: "mixed", weight: 0.4, markers: ["envious", "envy", "jealous", "jealousy"] },
  { emotion: "Determination", family: "mixed", weight: 0.4, markers: ["determined", "determination", "resolved", "i will", "committed", "refuse to give up", "keep going"] },
];

/** Negation cues that reduce confidence in a signal near a marker. */
const NEGATION_CUES = ["not ", "no ", "never ", "isn't ", "wasn't ", "don't ", "didn't ", "can't ", "couldn't ", "without "];

export interface ExtractedEmotionSignal {
  emotion: string;
  family: string;
  confidence: number;
  evidence: string;
}

/**
 * Deterministic first-pass emotion extraction. Returns signals with the
 * evidence window (original words) so nothing is detached from what was
 * actually written. Confidence stays modest — these are possibilities,
 * not conclusions.
 */
export function extractEmotionSignals(text: string, max = 6): ExtractedEmotionSignal[] {
  if (!text || text.trim().length < 2) return [];
  const lower = ` ${text.toLowerCase()} `;
  const signals: ExtractedEmotionSignal[] = [];

  for (const entry of EMOTION_LEXICON) {
    let score = 0;
    let evidence = "";
    for (const marker of entry.markers) {
      const idx = lower.indexOf(marker.toLowerCase());
      if (idx === -1) continue;
      // Check the 24 chars before the marker for negation cues.
      const before = lower.slice(Math.max(0, idx - 24), idx);
      const negated = NEGATION_CUES.some((cue) => before.endsWith(cue));
      const hitWeight = negated ? entry.weight * 0.25 : entry.weight;
      score += hitWeight;
      if (!evidence || hitWeight > score - hitWeight) {
        const start = Math.max(0, idx - 40);
        const end = Math.min(lower.length, idx + marker.length + 40);
        evidence = lower.slice(start, end).trim();
      }
    }
    if (score > 0) {
      signals.push({
        emotion: entry.emotion.trim(),
        family: entry.family,
        confidence: Math.min(0.85, Math.round(score * 100) / 100),
        evidence: evidence ? `…${evidence}…` : markerEvidenceFallback(text),
      });
    }
  }

  return signals
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, max);
}

function markerEvidenceFallback(text: string): string {
  const trimmed = text.trim();
  return trimmed.length > 90 ? `…${trimmed.slice(0, 90)}…` : trimmed;
}