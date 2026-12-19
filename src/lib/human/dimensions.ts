/**
 * dimensions.ts — the 100 Human Dimensions of the Living Human Model.
 *
 * Body → Mind → Energy → Consciousness → Self → Existence → Life → Death,
 * mapped into nine groups. Every dimension has its own developmental level
 * (0–10), and is tracked separately from the others — never collapsed into a
 * single "consciousness score".
 *
 * Each dimension declares the Twin concepts that can inform it (with optional
 * inversion), its evidence type, and optionally its own level-name ladder
 * (Observation and Neti Neti have authored ladders). Dimensions with no live
 * concept mapping stay null rather than pretending to be measured.
 */

export type DimensionGroupId =
  | "consciousness_awareness"
  | "self_inquiry"
  | "attention_cognitive"
  | "mind_psychological"
  | "emotional_intelligence"
  | "body_biological"
  | "energy_yogic"
  | "behaviour_life"
  | "spirituality_existence";

export type DimensionEvidenceType = "self_report" | "behaviour" | "sensor" | "mixed" | "inferred";

export interface DimensionGroup {
  id: DimensionGroupId;
  label: string;
  from: number;
  to: number;
}

export const DIMENSION_GROUPS: DimensionGroup[] = [
  { id: "consciousness_awareness", label: "Consciousness & Awareness", from: 1, to: 15 },
  { id: "self_inquiry", label: "Self-Inquiry & Self-Realization", from: 16, to: 25 },
  { id: "attention_cognitive", label: "Attention & Cognitive Intelligence", from: 26, to: 40 },
  { id: "mind_psychological", label: "Mind & Psychological Intelligence", from: 41, to: 50 },
  { id: "emotional_intelligence", label: "Emotional Intelligence", from: 51, to: 60 },
  { id: "body_biological", label: "Body & Biological Intelligence", from: 61, to: 70 },
  { id: "energy_yogic", label: "Energy & Yogic Intelligence", from: 71, to: 80 },
  { id: "behaviour_life", label: "Behaviour & Life Intelligence", from: 81, to: 90 },
  { id: "spirituality_existence", label: "Spirituality & Existence", from: 91, to: 100 },
];

/** The 11-step level ladder shared by every dimension (0 = unnoted, 10 = advanced). */
export const DEFAULT_LEVEL_NAMES: readonly string[] = [
  "Unnoticed",
  "Reactive",
  "Emerging",
  "Recognizing",
  "Developing",
  "Practicing",
  "Consistent",
  "Deepening",
  "Stable",
  "Integrated",
  "Advanced",
];

/** Observation's authored ladder (O0–O10). */
export const OBSERVATION_LEVEL_NAMES: readonly string[] = DEFAULT_LEVEL_NAMES;

/** Neti Neti's authored ladder (N0–N10). */
export const NETI_NETI_LEVEL_NAMES: readonly string[] = [
  "Unfamiliar",
  "Intellectual Introduction",
  "Initial Inquiry",
  "Body Inquiry",
  "Thought Inquiry",
  "Emotion Inquiry",
  "Identity Inquiry",
  "Sustained Inquiry",
  "Deep Investigation",
  "Integrated Understanding",
  "Advanced Inquiry",
];

export interface DimensionConcept {
  /** Twin concept name (see twin.ts MEASUREMENT_MATRIX). */
  concept: string;
  /** Invert the reading (e.g. stress → stillness). */
  invert?: boolean;
}

export interface HumanDimension {
  /** Stable ordinal 1..100. */
  id: number;
  /** Stable snake_case key (used everywhere). */
  key: string;
  label: string;
  group: DimensionGroupId;
  /** One line: what this dimension tracks. */
  what: string;
  /** What kind of evidence can speak to it. */
  evidence: DimensionEvidenceType;
  /** Twin concepts that inform the dimension; empty = not yet live-wired. */
  concepts: DimensionConcept[];
  /** Authored level ladder when it differs from DEFAULT_LEVEL_NAMES. */
  levelNames?: readonly string[];
}

const D = (d: HumanDimension): HumanDimension => d;

export const HUMAN_DIMENSIONS: HumanDimension[] = [
  // ── 1. Consciousness & Awareness (1–15) ───────────────────────────────
  D({ id: 1, key: "observation", label: "Observation", group: "consciousness_awareness", what: "Observing thoughts and experience without following them.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "witness" }], levelNames: OBSERVATION_LEVEL_NAMES }),
  D({ id: 2, key: "awareness", label: "Awareness", group: "consciousness_awareness", what: "Awareness of oneself and one's surroundings.", evidence: "self_report", concepts: [{ concept: "awareness" }] }),
  D({ id: 3, key: "witness_consciousness", label: "Witness Consciousness", group: "consciousness_awareness", what: "Capacity to witness experience.", evidence: "self_report", concepts: [{ concept: "witness" }] }),
  D({ id: 4, key: "presence", label: "Presence", group: "consciousness_awareness", what: "Staying in the present moment.", evidence: "mixed", concepts: [{ concept: "awareness" }, { concept: "attention" }] }),
  D({ id: 5, key: "self_awareness", label: "Self-Awareness", group: "consciousness_awareness", what: "Understanding one's own behaviour and internal state.", evidence: "self_report", concepts: [{ concept: "awareness" }] }),
  D({ id: 6, key: "meta_awareness", label: "Meta-Awareness", group: "consciousness_awareness", what: "Noticing one's own awareness.", evidence: "self_report", concepts: [{ concept: "awareness" }] }),
  D({ id: 7, key: "inner_silence", label: "Inner Silence", group: "consciousness_awareness", what: "Distance from mental noise.", evidence: "self_report", concepts: [{ concept: "thought", invert: true }, { concept: "stress", invert: true }] }),
  D({ id: 8, key: "conscious_attention", label: "Conscious Attention", group: "consciousness_awareness", what: "Directing attention consciously.", evidence: "mixed", concepts: [{ concept: "attention" }] }),
  D({ id: 9, key: "perceptual_awareness", label: "Perceptual Awareness", group: "consciousness_awareness", what: "Noticing sensory experience.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "body_awareness" }] }),
  D({ id: 10, key: "thought_awareness", label: "Thought Awareness", group: "consciousness_awareness", what: "Identifying thoughts as they arise.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "awareness" }] }),
  D({ id: 11, key: "emotional_awareness", label: "Emotional Awareness", group: "consciousness_awareness", what: "Identifying emotions as they arise.", evidence: "self_report", concepts: [{ concept: "emotion" }] }),
  D({ id: 12, key: "body_awareness", label: "Body Awareness", group: "consciousness_awareness", what: "Noticing body sensations.", evidence: "self_report", concepts: [{ concept: "body_awareness" }] }),
  D({ id: 13, key: "environmental_awareness", label: "Environmental Awareness", group: "consciousness_awareness", what: "Awareness of one's surroundings.", evidence: "self_report", concepts: [{ concept: "awareness" }] }),
  D({ id: 14, key: "automaticity_awareness", label: "Automaticity Awareness", group: "consciousness_awareness", what: "Identifying automatic behaviours.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "awareness" }] }),
  D({ id: 15, key: "conscious_responsiveness", label: "Conscious Responsiveness", group: "consciousness_awareness", what: "The gap between stimulus and response.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "attention" }] }),

  // ── 2. Self-Inquiry & Self-Realization (16–25) ────────────────────────
  D({ id: 16, key: "self_inquiry", label: "Self-Inquiry", group: "self_inquiry", what: "The investigation: who am I?", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "knowledge" }] }),
  D({ id: 17, key: "neti_neti", label: "Neti Neti", group: "self_inquiry", what: "Inquiry: not this, not this — I am not limited to body or thought.", evidence: "self_report", concepts: [{ concept: "witness" }, { concept: "awareness" }], levelNames: NETI_NETI_LEVEL_NAMES }),
  D({ id: 18, key: "identity_awareness", label: "Identity Awareness", group: "self_inquiry", what: "Seeing one's identity clearly.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "behaviour" }] }),
  D({ id: 19, key: "ego_awareness", label: "Ego Awareness", group: "self_inquiry", what: "Identifying ego-driven patterns.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "avoidance", invert: true }] }),
  D({ id: 20, key: "self_concept", label: "Self-Concept", group: "self_inquiry", what: "Beliefs held about oneself.", evidence: "self_report", concepts: [{ concept: "knowledge" }] }),
  D({ id: 21, key: "identification", label: "Identification", group: "self_inquiry", what: "Attachment to thoughts and emotions.", evidence: "self_report", concepts: [] }),
  D({ id: 22, key: "disidentification", label: "Disidentification", group: "self_inquiry", what: "Psychological distance from thoughts.", evidence: "self_report", concepts: [{ concept: "witness" }, { concept: "avoidance", invert: true }] }),
  D({ id: 23, key: "inner_observer", label: "Inner Observer", group: "self_inquiry", what: "The internal observer perspective.", evidence: "self_report", concepts: [{ concept: "witness" }] }),
  D({ id: 24, key: "existential_inquiry", label: "Existential Inquiry", group: "self_inquiry", what: "Inquiry into existence and reality.", evidence: "self_report", concepts: [{ concept: "purpose" }, { concept: "knowledge" }] }),
  D({ id: 25, key: "self_understanding", label: "Self-Understanding", group: "self_inquiry", what: "Understanding one's deeper patterns.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "knowledge" }] }),

  // ── 3. Attention & Cognitive Intelligence (26–40) ────────────────────
  D({ id: 26, key: "focus", label: "Focus", group: "attention_cognitive", what: "Concentrating on one task.", evidence: "mixed", concepts: [{ concept: "attention" }] }),
  D({ id: 27, key: "attention_span", label: "Attention Span", group: "attention_cognitive", what: "Sustaining attention over time.", evidence: "mixed", concepts: [{ concept: "attention" }] }),
  D({ id: 28, key: "selective_attention", label: "Selective Attention", group: "attention_cognitive", what: "Selecting what matters from what surrounds.", evidence: "mixed", concepts: [{ concept: "attention" }] }),
  D({ id: 29, key: "divided_attention", label: "Divided Attention", group: "attention_cognitive", what: "Handling more than one thing at once.", evidence: "behaviour", concepts: [{ concept: "attention" }] }),
  D({ id: 30, key: "attention_switching", label: "Attention Switching", group: "attention_cognitive", what: "Shifting attention between tasks.", evidence: "behaviour", concepts: [{ concept: "attention" }] }),
  D({ id: 31, key: "concentration", label: "Concentration", group: "attention_cognitive", what: "Mental concentration.", evidence: "mixed", concepts: [{ concept: "attention" }, { concept: "practice_level" }] }),
  D({ id: 32, key: "working_memory", label: "Working Memory", group: "attention_cognitive", what: "Holding information briefly in mind.", evidence: "behaviour", concepts: [{ concept: "knowledge" }] }),
  D({ id: 33, key: "long_term_memory", label: "Long-Term Memory", group: "attention_cognitive", what: "Retaining information over time.", evidence: "behaviour", concepts: [{ concept: "knowledge" }] }),
  D({ id: 34, key: "learning_capacity", label: "Learning Capacity", group: "attention_cognitive", what: "Learning new information.", evidence: "behaviour", concepts: [{ concept: "knowledge" }, { concept: "motivation" }] }),
  D({ id: 35, key: "pattern_recognition", label: "Pattern Recognition", group: "attention_cognitive", what: "Identifying patterns.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "awareness" }] }),
  D({ id: 36, key: "critical_thinking", label: "Critical Thinking", group: "attention_cognitive", what: "Logical evaluation.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "knowledge" }] }),
  D({ id: 37, key: "decision_making", label: "Decision Making", group: "attention_cognitive", what: "Capacity to decide.", evidence: "behaviour", concepts: [{ concept: "purpose" }, { concept: "behaviour" }] }),
  D({ id: 38, key: "mental_clarity", label: "Mental Clarity", group: "attention_cognitive", what: "Clarity of thinking.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "stress", invert: true }] }),
  D({ id: 39, key: "cognitive_flexibility", label: "Cognitive Flexibility", group: "attention_cognitive", what: "Adapting one's thinking.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "thought" }] }),
  D({ id: 40, key: "creative_intelligence", label: "Creative Intelligence", group: "attention_cognitive", what: "Generating new ideas.", evidence: "behaviour", concepts: [{ concept: "purpose" }, { concept: "motivation" }] }),

  // ── 4. Mind & Psychological Intelligence (41–50) ─────────────────────
  D({ id: 41, key: "thought_control", label: "Thought Control", group: "mind_psychological", what: "Redirecting thoughts.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "attention" }] }),
  D({ id: 42, key: "mental_stability", label: "Mental Stability", group: "mind_psychological", what: "Consistency of the mental state.", evidence: "self_report", concepts: [{ concept: "emotion" }, { concept: "stress", invert: true }] }),
  D({ id: 43, key: "overthinking", label: "Overthinking", group: "mind_psychological", what: "Repetitive thinking patterns.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "stress" }] }),
  D({ id: 44, key: "rumination", label: "Rumination", group: "mind_psychological", what: "Past-related repetitive thoughts.", evidence: "self_report", concepts: [{ concept: "thought" }, { concept: "stress" }] }),
  D({ id: 45, key: "mental_noise", label: "Mental Noise", group: "mind_psychological", what: "Unwanted mental activity.", evidence: "self_report", concepts: [{ concept: "thought" }] }),
  D({ id: 46, key: "imagination", label: "Imagination", group: "mind_psychological", what: "Mental imagery.", evidence: "self_report", concepts: [{ concept: "motivation" }] }),
  D({ id: 47, key: "subconscious_patterns", label: "Subconscious Patterns", group: "mind_psychological", what: "Automatic behavioural patterns.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "habits" }] }),
  D({ id: 48, key: "belief_awareness", label: "Belief Awareness", group: "mind_psychological", what: "Identifying belief systems.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "knowledge" }] }),
  D({ id: 49, key: "psychological_flexibility", label: "Psychological Flexibility", group: "mind_psychological", what: "Adapting to difficult thoughts.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "stress", invert: true }] }),
  D({ id: 50, key: "mental_resilience", label: "Mental Resilience", group: "mind_psychological", what: "Recovering from psychological challenge.", evidence: "mixed", concepts: [{ concept: "integration" }, { concept: "stress", invert: true }] }),

  // ── 5. Emotional Intelligence (51–60) ────────────────────────────────
  D({ id: 51, key: "emotion_recognition", label: "Emotional Awareness", group: "emotional_intelligence", what: "Identifying emotions clearly.", evidence: "self_report", concepts: [{ concept: "emotion" }] }),
  D({ id: 52, key: "emotional_regulation", label: "Emotional Regulation", group: "emotional_intelligence", what: "Managing emotional responses.", evidence: "self_report", concepts: [{ concept: "emotion" }, { concept: "stress", invert: true }] }),
  D({ id: 53, key: "emotional_stability", label: "Emotional Stability", group: "emotional_intelligence", what: "Steadiness across emotional fluctuations.", evidence: "self_report", concepts: [{ concept: "emotion" }, { concept: "stress", invert: true }] }),
  D({ id: 54, key: "emotional_resilience", label: "Emotional Resilience", group: "emotional_intelligence", what: "Recovering from emotional difficulty.", evidence: "mixed", concepts: [{ concept: "integration" }, { concept: "stress", invert: true }] }),
  D({ id: 55, key: "empathy", label: "Empathy", group: "emotional_intelligence", what: "Understanding others' feelings.", evidence: "self_report", concepts: [{ concept: "relationship" }] }),
  D({ id: 56, key: "compassion", label: "Compassion", group: "emotional_intelligence", what: "Care and kindness towards self and others.", evidence: "self_report", concepts: [{ concept: "relationship" }, { concept: "purpose" }] }),
  D({ id: 57, key: "anger_awareness", label: "Anger Awareness", group: "emotional_intelligence", what: "Noticing anger patterns.", evidence: "self_report", concepts: [{ concept: "emotion" }] }),
  D({ id: 58, key: "fear_awareness", label: "Fear Awareness", group: "emotional_intelligence", what: "Noticing fear patterns.", evidence: "self_report", concepts: [{ concept: "emotion" }] }),
  D({ id: 59, key: "emotional_expression", label: "Emotional Expression", group: "emotional_intelligence", what: "Communicating emotions.", evidence: "mixed", concepts: [{ concept: "emotion" }, { concept: "relationship" }] }),
  D({ id: 60, key: "emotional_maturity", label: "Emotional Maturity", group: "emotional_intelligence", what: "Responding maturely to emotion.", evidence: "self_report", concepts: [{ concept: "emotion" }, { concept: "integration" }] }),

  // ── 6. Body & Biological Intelligence (61–70) ────────────────────────
  D({ id: 61, key: "sleep_quality", label: "Sleep Quality", group: "body_biological", what: "Quality of sleep.", evidence: "sensor", concepts: [{ concept: "energy" }] }),
  D({ id: 62, key: "sleep_rhythm", label: "Sleep Rhythm", group: "body_biological", what: "Circadian consistency.", evidence: "sensor", concepts: [{ concept: "energy" }] }),
  D({ id: 63, key: "physical_energy", label: "Physical Energy", group: "body_biological", what: "Subjective physical energy.", evidence: "self_report", concepts: [{ concept: "energy" }] }),
  D({ id: 64, key: "vitality", label: "Vitality", group: "body_biological", what: "Subjective sense of vitality.", evidence: "self_report", concepts: [{ concept: "energy" }, { concept: "body_awareness" }] }),
  D({ id: 65, key: "recovery", label: "Recovery", group: "body_biological", what: "Physical recovery.", evidence: "mixed", concepts: [{ concept: "energy" }, { concept: "stress", invert: true }] }),
  D({ id: 66, key: "body_awareness_sensation", label: "Body Awareness", group: "body_biological", what: "Feeling physical sensations.", evidence: "self_report", concepts: [{ concept: "body_awareness" }] }),
  D({ id: 67, key: "breath_awareness", label: "Breath Awareness", group: "body_biological", what: "Noticing breathing patterns.", evidence: "self_report", concepts: [{ concept: "body_awareness" }] }),
  D({ id: 68, key: "physical_activity", label: "Physical Activity", group: "body_biological", what: "Movement and daily activity.", evidence: "sensor", concepts: [{ concept: "behaviour" }, { concept: "energy" }] }),
  D({ id: 69, key: "nervous_system_regulation", label: "Nervous System Regulation", group: "body_biological", what: "Stress and recovery balance.", evidence: "mixed", concepts: [{ concept: "stress", invert: true }, { concept: "body_awareness" }] }),
  D({ id: 70, key: "biological_rhythm", label: "Biological Rhythm", group: "body_biological", what: "Daily biological patterns.", evidence: "sensor", concepts: [{ concept: "energy" }] }),

  // ── 7. Energy & Yogic Intelligence (71–80) ───────────────────────────
  D({ id: 71, key: "prana_awareness", label: "Prana Awareness", group: "energy_yogic", what: "Subjective awareness of pranic sensation.", evidence: "self_report", concepts: [{ concept: "energy" }, { concept: "body_awareness" }] }),
  D({ id: 72, key: "breath_regulation", label: "Breath Regulation", group: "energy_yogic", what: "Conscious breathing ability.", evidence: "behaviour", concepts: [{ concept: "body_awareness" }, { concept: "practice_level" }] }),
  D({ id: 73, key: "energy_awareness", label: "Energy Awareness", group: "energy_yogic", what: "Noticing energy fluctuations.", evidence: "self_report", concepts: [{ concept: "energy" }] }),
  D({ id: 74, key: "energy_stability", label: "Energy Stability", group: "energy_yogic", what: "Subjective energy consistency.", evidence: "self_report", concepts: [{ concept: "energy" }] }),
  D({ id: 75, key: "chakra_awareness", label: "Chakra Awareness", group: "energy_yogic", what: "Chakra-related meditation experience (not a measurement).", evidence: "self_report", concepts: [{ concept: "energy" }, { concept: "awareness" }] }),
  D({ id: 76, key: "grounding", label: "Grounding", group: "energy_yogic", what: "Feeling connected to body and environment.", evidence: "self_report", concepts: [{ concept: "body_awareness" }] }),
  D({ id: 77, key: "inner_balance", label: "Inner Balance", group: "energy_yogic", what: "Subjective internal balance.", evidence: "self_report", concepts: [{ concept: "stress", invert: true }, { concept: "awareness" }] }),
  D({ id: 78, key: "meditation_depth", label: "Meditation Depth", group: "energy_yogic", what: "Characteristics of meditation experience.", evidence: "self_report", concepts: [{ concept: "practice_level" }, { concept: "witness" }] }),
  D({ id: 79, key: "equanimity", label: "Equanimity", group: "energy_yogic", what: "Balance amid pleasant and unpleasant experience.", evidence: "self_report", concepts: [{ concept: "stress", invert: true }, { concept: "witness" }] }),
  D({ id: 80, key: "non_reactivity", label: "Non-Reactivity", group: "energy_yogic", what: "Pausing automatic reactions.", evidence: "behaviour", concepts: [{ concept: "awareness" }, { concept: "stress", invert: true }] }),

  // ── 8. Behaviour & Life Intelligence (81–90) ─────────────────────────
  D({ id: 81, key: "discipline", label: "Discipline", group: "behaviour_life", what: "Consistent action.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "habits" }] }),
  D({ id: 82, key: "consistency", label: "Consistency", group: "behaviour_life", what: "Maintaining habits.", evidence: "behaviour", concepts: [{ concept: "habits" }] }),
  D({ id: 83, key: "self_control", label: "Self-Control", group: "behaviour_life", what: "Managing impulses.", evidence: "behaviour", concepts: [{ concept: "behaviour" }, { concept: "avoidance", invert: true }] }),
  D({ id: 84, key: "adaptability", label: "Adaptability", group: "behaviour_life", what: "Adapting to changing situations.", evidence: "mixed", concepts: [{ concept: "integration" }, { concept: "behaviour" }] }),
  D({ id: 85, key: "patience", label: "Patience", group: "behaviour_life", what: "Tolerating delayed gratification.", evidence: "self_report", concepts: [{ concept: "stress", invert: true }, { concept: "integration" }] }),
  D({ id: 86, key: "relationships", label: "Relationships", group: "behaviour_life", what: "Quality of relationships.", evidence: "self_report", concepts: [{ concept: "relationship" }] }),
  D({ id: 87, key: "communication", label: "Communication", group: "behaviour_life", what: "Ability to communicate.", evidence: "mixed", concepts: [{ concept: "relationship" }, { concept: "behaviour" }] }),
  D({ id: 88, key: "purpose", label: "Purpose", group: "behaviour_life", what: "Clarity of life direction.", evidence: "self_report", concepts: [{ concept: "purpose" }] }),
  D({ id: 89, key: "meaning", label: "Meaning", group: "behaviour_life", what: "Living meaningfully.", evidence: "self_report", concepts: [{ concept: "purpose" }, { concept: "integration" }] }),
  D({ id: 90, key: "life_satisfaction", label: "Life Satisfaction", group: "behaviour_life", what: "Subjective satisfaction with life.", evidence: "self_report", concepts: [{ concept: "integration" }, { concept: "emotion" }] }),

  // ── 9. Spirituality & Existence (91–100) ─────────────────────────────
  D({ id: 91, key: "detachment", label: "Detachment", group: "spirituality_existence", what: "Healthy non-attachment to experience.", evidence: "self_report", concepts: [{ concept: "witness" }] }),
  D({ id: 92, key: "surrender", label: "Surrender", group: "spirituality_existence", what: "Willingness to release control.", evidence: "self_report", concepts: [{ concept: "stress", invert: true }] }),
  D({ id: 93, key: "devotion", label: "Devotion", group: "spirituality_existence", what: "Dedication and bhakti.", evidence: "self_report", concepts: [{ concept: "purpose" }, { concept: "practice_level" }] }),
  D({ id: 94, key: "acceptance", label: "Acceptance", group: "spirituality_existence", what: "Accepting reality as it is.", evidence: "self_report", concepts: [{ concept: "witness" }, { concept: "stress", invert: true }] }),
  D({ id: 95, key: "impermanence_awareness", label: "Impermanence Awareness", group: "spirituality_existence", what: "Understanding that everything changes.", evidence: "self_report", concepts: [{ concept: "awareness" }, { concept: "witness" }] }),
  D({ id: 96, key: "death_awareness", label: "Death Awareness", group: "spirituality_existence", what: "Awareness of mortality and limited lifespan.", evidence: "self_report", concepts: [] }),
  D({ id: 97, key: "mortality_acceptance", label: "Mortality Acceptance", group: "spirituality_existence", what: "Psychologically accepting death's inevitability.", evidence: "self_report", concepts: [] }),
  D({ id: 98, key: "existential_freedom", label: "Existential Freedom", group: "spirituality_existence", what: "Understanding one's choices and responsibilities.", evidence: "self_report", concepts: [{ concept: "purpose" }, { concept: "knowledge" }] }),
  D({ id: 99, key: "unity_awareness", label: "Unity Awareness", group: "spirituality_existence", what: "Subjective experience of interconnectedness.", evidence: "self_report", concepts: [{ concept: "witness" }, { concept: "relationship" }] }),
  D({ id: 100, key: "liberation_inquiry", label: "Liberation Inquiry", group: "spirituality_existence", what: "Philosophical inquiry into moksha and liberation.", evidence: "self_report", concepts: [{ concept: "witness" }, { concept: "knowledge" }, { concept: "purpose" }] }),
];

export const DIMENSION_COUNT = HUMAN_DIMENSIONS.length;

/** Lookup by key or by ordinal id. */
export function getDimension(keyOrId: string | number): HumanDimension | undefined {
  if (typeof keyOrId === "number") return HUMAN_DIMENSIONS.find((d) => d.id === keyOrId);
  return HUMAN_DIMENSIONS.find((d) => d.key === keyOrId);
}

export function getGroup(id: DimensionGroupId): DimensionGroup | undefined {
  return DIMENSION_GROUPS.find((g) => g.id === id);
}

/** Level names for a dimension (its own ladder or the shared default). */
export function levelNamesFor(dim: HumanDimension): readonly string[] {
  return dim.levelNames ?? DEFAULT_LEVEL_NAMES;
}
