/**
 * The 1,000-session universe — canonical taxonomy.
 *
 * Twenty-five universes with fixed counts that sum to exactly 1,000. Each
 * session is addressed by a stable id (`OBS-001`), and its step count follows
 * the universe's method rather than the clock.
 *
 * Titles for the first universe are authored; other universes carry a working
 * title until the catalog import fills them. The structure is canonical even
 * while the copy is being authored — an id never moves.
 */

export interface Universe {
  id: string;
  prefix: string;
  label: string;
  count: number;
  methodology: string;
  objective: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  steps: { min: number; max: number };
  minutes: { min: number; max: number };
  engines: string[];
  safety?: string;
  titles?: string[];
}

export const UNIVERSES: Universe[] = [
  {
    id: "observation", prefix: "OBS", label: "Observation", count: 50,
    methodology: "Witnessing", difficulty: 1, steps: { min: 5, max: 12 }, minutes: { min: 6, max: 20 },
    engines: ["observation", "inquiry", "reflection"],
    objective: "Observe experience without changing or following it.",
    titles: [
      "The First Witness", "Watching the Mind", "The Thought Stream", "The Gap Between Thoughts",
      "The Observer and the Observed", "Watching Without Naming", "The Art of Non-Interference",
      "The Silent Witness", "Watching Your Attention", "The Movement of Awareness",
      "The Inner Screen", "The Passing Cloud", "The Unedited Moment", "Watching Restlessness",
      "Observing Stillness", "The Thought Behind the Thought", "Watching Your Reactions",
      "The Space Before Reaction", "Witnessing Emotion", "The Body as Observer's Field",
      "Watching Your Breathing", "Listening Without Interpretation", "Seeing Without Judgment",
      "The Witness in Conversation", "Watching Your Habits", "The Automatic Self",
      "Observing Inner Resistance", "Watching Expectations", "The Movement of Desire",
      "Observing Discomfort", "Watching Your Identity", "The Inner Commentary",
      "The Unoccupied Mind", "Witnessing Loneliness", "Watching Comparison",
      "Observing Impatience", "The Attention Experiment", "Watching Your Energy",
      "The Unfiltered Self", "Witnessing Uncertainty", "The Sound of Silence",
      "Watching Memory Arise", "The Present Observer", "Witnessing Without Ownership",
      "The Observer's Journal", "Watching the Desire to Improve", "The Unchanging Background",
      "The Witnessing Walk", "Twenty Minutes of Pure Observation", "The Beginning of Witness Consciousness",
    ],
  },
  { id: "neti_neti", prefix: "NET", label: "Neti Neti", count: 40, methodology: "Neti Neti", difficulty: 3, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["inquiry", "guided", "reflection"], objective: "Investigate identification without claiming a final conclusion." },
  { id: "self_inquiry", prefix: "INQ", label: "Self-Inquiry", count: 40, methodology: "Self-Inquiry", difficulty: 3, steps: { min: 5, max: 10 }, minutes: { min: 8, max: 22 }, engines: ["inquiry", "reflection", "writing"], objective: "Hold a genuine question open rather than answer it." },
  { id: "thought", prefix: "THT", label: "Thought Intelligence", count: 50, methodology: "Cognitive", difficulty: 1, steps: { min: 6, max: 12 }, minutes: { min: 8, max: 20 }, engines: ["reflection", "writing", "inquiry"], objective: "See thoughts as events rather than facts." },
  { id: "emotion", prefix: "EMO", label: "Emotional Intelligence", count: 50, methodology: "Emotional", difficulty: 2, steps: { min: 6, max: 12 }, minutes: { min: 8, max: 22 }, engines: ["emotion", "body_map", "reflection"], objective: "Name and allow feeling without suppressing it.", safety: "Stop if a feeling becomes overwhelming; open your eyes and ground." },
  { id: "ego", prefix: "EGO", label: "Ego and Identity", count: 40, methodology: "Inquiry", difficulty: 3, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["inquiry", "reflection", "writing"], objective: "Notice the image being protected without attacking it." },
  { id: "shadow", prefix: "SHD", label: "Shadow Exploration", count: 40, methodology: "Shadow", difficulty: 4, steps: { min: 8, max: 14 }, minutes: { min: 12, max: 30 }, engines: ["inquiry", "writing", "reflection"], objective: "Meet a disowned quality with curiosity, not conclusion.", safety: "Not every irritation is a projection. Stop if this becomes destabilising." },
  { id: "memory", prefix: "MEM", label: "Memory and Past", count: 40, methodology: "Narrative", difficulty: 2, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["writing", "reflection", "selection"], objective: "Separate what happened from the meaning added later.", safety: "A memory noticed is not a memory relived. Open your eyes if needed." },
  { id: "body", prefix: "BDY", label: "Body Awareness", count: 40, methodology: "Somatic", difficulty: 1, steps: { min: 5, max: 10 }, minutes: { min: 5, max: 18 }, engines: ["body_map", "observation", "guided"], objective: "Listen to the body without demanding a change." },
  { id: "breath", prefix: "BRT", label: "Breath and Pranayama", count: 40, methodology: "Pranayama", difficulty: 2, steps: { min: 5, max: 10 }, minutes: { min: 5, max: 18 }, engines: ["breath", "observation", "guided"], objective: "Watch or gently pace the breath without strain.", safety: "No breath holds or advanced pranayama unless separately qualified." },
  { id: "raja", prefix: "RAJ", label: "Raja Yoga", count: 40, methodology: "Eight Limbs", difficulty: 3, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["guided", "observation", "reflection"], objective: "Study one limb through direct practice, not description." },
  { id: "jnana", prefix: "JNA", label: "Jnana Yoga", count: 40, methodology: "Knowledge", difficulty: 4, steps: { min: 6, max: 12 }, minutes: { min: 12, max: 30 }, engines: ["inquiry", "reflection", "writing"], objective: "Move from information to direct seeing." },
  { id: "bhakti", prefix: "BHK", label: "Bhakti Yoga", count: 40, methodology: "Devotion", difficulty: 2, steps: { min: 5, max: 10 }, minutes: { min: 6, max: 20 }, engines: ["jap", "guided", "audio"], objective: "Offer attention without bargaining for an outcome." },
  { id: "karma", prefix: "KRM", label: "Karma Yoga", count: 40, methodology: "Action", difficulty: 2, steps: { min: 6, max: 12 }, minutes: { min: 8, max: 22 }, engines: ["intention", "reflection", "writing"], objective: "Act without attaching to the fruit of the action." },
  { id: "relationship", prefix: "REL", label: "Relationship Intelligence", count: 50, methodology: "Relational", difficulty: 3, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 28 }, engines: ["writing", "reflection", "selection"], objective: "See the pattern between two people, including your part.", safety: "Leave any interaction that turns unsafe. This practice is optional." },
  { id: "focus", prefix: "FOC", label: "Focus and Attention", count: 40, methodology: "Attention", difficulty: 1, steps: { min: 4, max: 8 }, minutes: { min: 5, max: 18 }, engines: ["observation", "timer", "writing"], objective: "Return attention without turning it into a score." },
  { id: "fear", prefix: "FER", label: "Fear and Courage", count: 40, methodology: "Exposure-lite", difficulty: 3, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["inquiry", "breath", "writing"], objective: "Separate possibility from probability and choose one safe step.", safety: "No exposure is owed. Stop at the first sign of strain." },
  { id: "desire", prefix: "DES", label: "Desire and Attachment", count: 40, methodology: "Inquiry", difficulty: 2, steps: { min: 6, max: 12 }, minutes: { min: 8, max: 22 }, engines: ["inquiry", "observation", "reflection"], objective: "Notice wanting without obeying or suppressing it." },
  { id: "sleep", prefix: "SLP", label: "Sleep and Circadian", count: 40, methodology: "Rest", difficulty: 1, steps: { min: 3, max: 6 }, minutes: { min: 4, max: 15 }, engines: ["sleep", "body_map", "breath"], objective: "Let rest arrive without pacing or performance.", safety: "No breath holds or pacing. Falling asleep is not failure." },
  { id: "creativity", prefix: "CRT", label: "Creativity and Imagination", count: 40, methodology: "Creative", difficulty: 1, steps: { min: 5, max: 10 }, minutes: { min: 6, max: 20 }, engines: ["writing", "visualization", "selection"], objective: "Make something small without judging it." },
  { id: "life", prefix: "LIF", label: "Life Direction", count: 40, methodology: "Purpose", difficulty: 2, steps: { min: 8, max: 14 }, minutes: { min: 12, max: 30 }, engines: ["intention", "writing", "reflection"], objective: "Clarify direction without demanding certainty." },
  { id: "money", prefix: "MON", label: "Money and Work", count: 40, methodology: "Reflective", difficulty: 2, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["reflection", "writing", "intention"], objective: "See the belief under the number." },
  { id: "gunas", prefix: "GUN", label: "Three Gunas", count: 30, methodology: "Guna", difficulty: 2, steps: { min: 5, max: 10 }, minutes: { min: 6, max: 18 }, engines: ["observation", "reflection", "selection"], objective: "Recognize the quality of the moment without ranking it." },
  { id: "consciousness", prefix: "CON", label: "Consciousness Exploration", count: 30, methodology: "Inquiry", difficulty: 4, steps: { min: 6, max: 12 }, minutes: { min: 10, max: 25 }, engines: ["inquiry", "reflection", "writing"], objective: "Explore experience without claiming a final metaphysics." },
  { id: "integration", prefix: "INT", label: "Integration and Transformation", count: 20, methodology: "Integration", difficulty: 2, steps: { min: 8, max: 20 }, minutes: { min: 12, max: 40 }, engines: ["reflection", "writing", "intention"], objective: "Carry one honest line into the next ordinary day." },
];

export interface LibrarySession {
  id: string;
  universe: string;
  title: string;
  methodology: string;
  objective: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  steps: number;
  minutes: number;
  engines: string[];
  safety?: string;
  status: "seed" | "authored" | "validated";
}

/** Deterministic 1,000-session seed. Same output on every machine. */
export function buildLibrarySeed(): LibrarySession[] {
  const sessions: LibrarySession[] = [];
  for (const universe of UNIVERSES) {
    for (let index = 0; index < universe.count; index += 1) {
      const id = `${universe.prefix}-${String(index + 1).padStart(3, "0")}`;
      const authoredTitle = universe.titles?.[index];
      const steps = Math.round((universe.steps.min + universe.steps.max) / 2);
      const minutes = Math.max(universe.minutes.min, Math.min(universe.minutes.max, steps * 2));
      sessions.push({
        id,
        universe: universe.id,
        title: authoredTitle ?? `${universe.label} · Practice ${index + 1}`,
        methodology: universe.methodology,
        objective: universe.objective,
        difficulty: universe.difficulty,
        steps,
        minutes,
        engines: universe.engines,
        safety: universe.safety,
        status: authoredTitle ? "authored" : "seed",
      });
    }
  }
  return sessions;
}

export function universeTotal(): number {
  return UNIVERSES.reduce((sum, universe) => sum + universe.count, 0);
}