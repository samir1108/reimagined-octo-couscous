/**
 * dreams.ts — the Dream Consciousness layer.
 *
 * Dreams are treated as meaningful experiences to explore, never as random
 * noise and never as diagnosis. A dream entry is analysed symbolically:
 * category (physical / astral / psychological / spiritual / karmic), chakra
 * theme, recurring symbols, and waking-life loop hints. Deterministic and
 * offline; the reader's own reflection is the point.
 */

export type DreamCategoryId = "physical" | "astral" | "psychological" | "spiritual" | "karmic";

export interface DreamCategory {
  id: DreamCategoryId;
  label: string;
  description: string;
  keywords: string[];
  reflection: string;
}

export const DREAM_CATEGORIES: DreamCategory[] = [
  {
    id: "physical",
    label: "Physical",
    description: "Processes bodily states and physical concerns.",
    keywords: ["falling", "fall", "running", "chased", "chase", "pain", "body", "sick", "food", "hungry", "teeth", "naked", "stairs", "door", "house", "road", "tired"],
    reflection: "What did the body ask for in this dream?",
  },
  {
    id: "astral",
    label: "Astral",
    description: "Travel, flight, other places and other-plane meetings.",
    keywords: ["flying", "float", "floating", "tunnel", "planet", "space", "sky", "stars", "travel", "distant", "guide", "guides", "lights", "other place"],
    reflection: "What felt familiar in the unfamiliar place?",
  },
  {
    id: "psychological",
    label: "Psychological",
    description: "Processes emotions, relationships and inner patterns.",
    keywords: ["family", "mother", "father", "friend", "partner", "argument", "fight", "fear", "anger", "sad", "work", "exam", "office", "boss", "school", "child", "relationship", "worry", "shame", "guilt", "anxiety"],
    reflection: "Which waking relationship or worry is wearing this costume?",
  },
  {
    id: "spiritual",
    label: "Spiritual",
    description: "Light, deities, masters, unity and guidance.",
    keywords: ["light", "deity", "deities", "temple", "prayer", "guru", "master", "blessing", "peace", "unity", "god", "divine", "meditation", "chant", "mantra", "cosmic", "truth", "grace"],
    reflection: "What did this dream ask you to trust or release?",
  },
  {
    id: "karmic",
    label: "Karmic",
    description: "Recurring dreams, past-life scenes and soul themes.",
    keywords: ["repeated", "recurring", "again and again", "past", "ancient", "village", "birth", "death", "old house", "lineage", "ancestor", "ancestors", "forgotten", "lifetime", "forest", "river", "memory"],
    reflection: "What pattern keeps returning across dreams — and waking life?",
  },
];

export type ChakraId =
  | "muladhara"
  | "svadhishthana"
  | "manipura"
  | "anahata"
  | "vishuddha"
  | "ajna"
  | "sahasrara";

export interface ChakraDreamTheme {
  id: ChakraId;
  label: string;
  theme: string;
  keywords: string[];
}

export const CHAKRA_DREAMS: ChakraDreamTheme[] = [
  { id: "muladhara", label: "Muladhara", theme: "Security, survival, animals, earth, family", keywords: ["animal", "animals", "earth", "ground", "family", "home", "survival", "safe", "danger", "snake", "root"] },
  { id: "svadhishthana", label: "Svadhisthana", theme: "Water, creativity, sexuality, emotions", keywords: ["water", "sea", "ocean", "river", "rain", "creativ", "sex", "emotion", "feeling", "desire"] },
  { id: "manipura", label: "Manipura", theme: "Fire, power, achievement, will", keywords: ["fire", "flame", "burning", "power", "win", "achiev", "will", "control", "fight", "sun"] },
  { id: "anahata", label: "Anahata", theme: "Air, love, relationships, compassion", keywords: ["love", "heart", "compassion", "partner", "friend", "forgive", "air", "wind", "reunion"] },
  { id: "vishuddha", label: "Vishuddha", theme: "Sound, communication, truth, learning", keywords: ["sound", "voice", "speak", "sing", "song", "truth", "teach", "learn", "class", "message"] },
  { id: "ajna", label: "Ajna", theme: "Light, vision, intuition, wisdom", keywords: ["light", "vision", "eye", "eyes", "see", "seeing", "intuition", "wisdom", "insight", "mirror", "star"] },
  { id: "sahasrara", label: "Sahasrara", theme: "Pure light, unity, transcendence, cosmic awareness", keywords: ["cosmic", "universe", "oneness", "unity", "transcend", "infinite", "beyond", "consciousness", "bliss"] },
];

const LOOP_HINT_KEYWORDS: Array<{ loop: string; label: string; keywords: string[] }> = [
  { loop: "validation", label: "Validation", keywords: ["approval", "praise", "critic", "perfect", "embarrass", "shame", "judged", "enough"] },
  { loop: "control", label: "Control", keywords: ["control", "plan", "boss", "order", "late", "wrong", "must", "rule"] },
  { loop: "avoidance", label: "Avoidance", keywords: ["avoid", "hide", "escape", "run", "procrastinat", "delay", "leave"] },
  { loop: "attachment", label: "Attachment", keywords: ["cling", "need", "lose", "losing", "jealous", "greed", "hold"] },
  { loop: "comparison", label: "Comparison", keywords: ["compare", "better", "worse", "success", "failure", "exam", "test"] },
  { loop: "narrative", label: "Narrative", keywords: ["story", "past", "memory", "identity", "label", "who i am", "old house"] },
  { loop: "survival", label: "Survival", keywords: ["danger", "death", "kill", "chase", "fall", "safe", "threat"] },
];

export interface DreamInput {
  title?: string;
  narrative: string;
  lucidity?: number;
  vividness?: number;
  emotions?: string[];
  at?: string;
}

export interface DreamAnalysis {
  category: DreamCategoryId;
  categoryLabel: string;
  chakra: ChakraId | null;
  chakraLabel: string | null;
  chakraTheme: string | null;
  symbols: string[];
  loopHints: Array<{ loop: string; label: string }>;
  lucidity: number;
  vividness: number;
  reflectionPrompt: string;
  note: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
}

/** Analyse a dream narrative symbolically. Never diagnostic, never predictive. */
export function analyzeDream(input: DreamInput): DreamAnalysis {
  const text = `${input.title ?? ""} ${input.narrative ?? ""}`.toLowerCase();

  // Score categories; on a tie the psychological reading wins (the default).
  const categoryScores = new Map<DreamCategoryId, number>();
  const symbols: string[] = [];
  for (const category of DREAM_CATEGORIES) {
    let score = 0;
    for (const kw of category.keywords) {
      if (text.includes(kw)) {
        score += 1;
        symbols.push(kw);
      }
    }
    categoryScores.set(category.id, score);
  }
  const topScore = Math.max(...categoryScores.values(), 0);
  const bestCategory =
    topScore === 0
      ? DREAM_CATEGORIES.find((c) => c.id === "psychological")!
      : (categoryScores.get("psychological") === topScore
          ? DREAM_CATEGORIES.find((c) => c.id === "psychological")!
          : DREAM_CATEGORIES.find((c) => categoryScores.get(c.id) === topScore)!) ?? DREAM_CATEGORIES[2];

  let bestChakra: ChakraDreamTheme | null = null;
  let bestChakraScore = 0;
  for (const chakra of CHAKRA_DREAMS) {
    let score = 0;
    for (const kw of chakra.keywords) {
      if (text.includes(kw)) {
        score += 1;
        symbols.push(kw);
      }
    }
    if (score > bestChakraScore) {
      bestChakraScore = score;
      bestChakra = chakra;
    }
  }

  const loopHints: Array<{ loop: string; label: string }> = [];
  for (const hint of LOOP_HINT_KEYWORDS) {
    if (hint.keywords.some((kw) => text.includes(kw))) loopHints.push({ loop: hint.loop, label: hint.label });
  }

  const uniqueSymbols = Array.from(new Set(symbols)).slice(0, 8);
  const lucidity = Math.round(clamp(Number(input.lucidity ?? 0), 0, 5));
  const vividness = Math.round(clamp(Number(input.vividness ?? 3), 1, 5));
  const reflectionPrompt = bestChakra
    ? `${bestCategory.reflection} The dream carried ${bestChakra.label} themes (${bestChakra.theme.toLowerCase()}).`
    : bestCategory.reflection;

  return {
    category: bestCategory.id,
    categoryLabel: bestCategory.label,
    chakra: bestChakra?.id ?? null,
    chakraLabel: bestChakra?.label ?? null,
    chakraTheme: bestChakra?.theme ?? null,
    symbols: uniqueSymbols,
    loopHints,
    lucidity,
    vividness,
    reflectionPrompt,
    note: "Symbolic reflection only — dreams are not diagnostic and not predictions.",
  };
}

export interface DreamEntry extends DreamAnalysis {
  id: string;
  at: string;
  title: string;
  narrative: string;
  emotions: string[];
  createdAt?: string;
}

// ── Lucid dreaming training (the doc's methods) ──────────────────────────────

export interface LucidTechnique {
  id: string;
  name: string;
  description: string;
  caution?: string;
}

export const LUCID_TECHNIQUES: LucidTechnique[] = [
  {
    id: "reality_testing",
    name: "Reality Testing",
    description: "Throughout the day ask: 'Am I dreaming?' Check your hands; read text twice; look away and back.",
  },
  {
    id: "wbtb",
    name: "WBTB — Wake Back to Bed",
    description: "Wake after 5–6 hours, stay up briefly with a clear intention, return to sleep.",
    caution: "Only if your sleep is stable. Never trade sleep for lucidity.",
  },
  {
    id: "mild",
    name: "MILD — Mnemonic Induction",
    description: "As you fall asleep, repeat: 'Next time I am dreaming, I will recognise I am dreaming.' Visualise a recent dream and its sign.",
  },
  {
    id: "wild",
    name: "WILD — Wake-Initiated",
    description: "Transition from waking to dreaming while keeping gentle awareness of the hypnagogic images.",
    caution: "Stop if it leaves you anxious or sleepless.",
  },
  {
    id: "ssild",
    name: "SSILD — Senses-Initiated",
    description: "Cycle attention: sight, sound, body sensation — brief cycles, then let go and sleep.",
  },
];

export const LUCID_SAFETY_NOTE =
  "Lucid practice is optional and gentle: falling asleep is success. Skip WBTB/WILD if sleep is fragile or you feel anxious.";

export interface LucidTrainingDay {
  day: number;
  title: string;
  techniqueId: string;
  practice: string;
  minutes: number;
}

/** A gentle 7-day lucid-training path built around dream recall first. */
export function lucidTrainingDays(): LucidTrainingDay[] {
  return [
    { day: 1, title: "Remember the dream", techniqueId: "reality_testing", practice: "Keep pen and paper by the bed; write anything you remember before moving.", minutes: 3 },
    { day: 2, title: "Reality testing through the day", techniqueId: "reality_testing", practice: "Five reality checks at ordinary moments: hands, text, breath.", minutes: 2 },
    { day: 3, title: "Spot your dream signs", techniqueId: "mild", practice: "Read your dream log; circle two objects or people that recur.", minutes: 5 },
    { day: 4, title: "Intend to recognise", techniqueId: "mild", practice: "As you fall asleep, repeat the intention and imagine recognising the sign.", minutes: 3 },
    { day: 5, title: "Gentle wake-back-to-bed", techniqueId: "wbtb", practice: "Wake after 5–6 hours, sit up briefly with the intention, return to sleep.", minutes: 10 },
    { day: 6, title: "Senses-Initiated cycle", techniqueId: "ssild", practice: "In bed: brief attention on sight, sound, body — a few cycles, then sleep.", minutes: 5 },
    { day: 7, title: "Review and integrate", techniqueId: "reality_testing", practice: "Read the week's log. Note what changed in recall and in the waking day.", minutes: 5 },
  ];
}
