/**
 * mirrorDefinitions.ts — the 118 Adaptive Mirrors taxonomy (F10 / ConsciousOS).
 *
 * 12 master dimensions → 118 mirrors; each mirror carries the same seven
 * observation perspectives (identity → transformation). This is a ConsciousOS
 * taxonomy — a structured map of what to observe — not a validated clinical
 * instrument. Evidence stays optional and confidence-tagged; unknown is null.
 */
import type { MasterDimensionId } from "@/lib/human/schema";

export const MIRROR_TAXONOMY_VERSION = "mirrors.v1.0";

export const MIRROR_TAXONOMY_NOTE =
  "ConsciousOS taxonomy — a structured map of observation lenses, not a validated clinical scale.";

export type MirrorLayerId =
  | "identity"
  | "state"
  | "pattern"
  | "mechanism"
  | "development"
  | "integration"
  | "transformation";

export interface MirrorLayerDef {
  id: MirrorLayerId;
  question: string;
}

/** The seven observation perspectives every mirror shares (118 × 7 = 826). */
export const MIRROR_LAYERS: readonly MirrorLayerDef[] = [
  { id: "identity", question: "What is this? (the mirror's own nature)" },
  { id: "state", question: "What is happening now?" },
  { id: "pattern", question: "What repeats?" },
  { id: "mechanism", question: "Why might it happen?" },
  { id: "development", question: "How does it evolve over time?" },
  { id: "integration", question: "How does it connect to the rest of life?" },
  { id: "transformation", question: "What can change?" },
] as const;

export interface MirrorDefinition {
  id: string;
  group: string;
  master: MasterDimensionId;
  label: string;
  what: string;
  /** How this mirror can be observed (provenance types). */
  sources: readonly string[];
}

type Item = readonly [suffix: string, label: string, what: string];

const SOURCE_SETS: Record<string, readonly string[]> = {
  physical: ["self_report", "wearable", "behaviour"],
  biological: ["wearable", "self_report"],
  cognitive: ["assessment", "behaviour", "self_report"],
  emotional: ["self_report", "journal", "behaviour"],
  psychological: ["self_report", "journal"],
  behavioural: ["behaviour", "self_report", "session"],
  awareness: ["self_report", "session"],
  spiritual: ["self_report", "journal", "session"],
  social: ["self_report", "journal"],
  creative: ["self_report", "behaviour"],
  life: ["self_report", "behaviour", "life_event"],
  existential: ["self_report", "journal"],
};

const GROUPS: Array<{ group: string; master: MasterDimensionId; items: readonly Item[] }> = [
  {
    group: "physical",
    master: "physical",
    items: [
      ["body_awareness", "Body Awareness", "Noticing body sensations as they arise."],
      ["posture", "Posture", "How the body is held and aligned."],
      ["mobility", "Mobility", "Freedom of movement in the joints."],
      ["flexibility", "Flexibility", "Range of motion and ease in stretch."],
      ["strength", "Strength", "Capacity to exert and support."],
      ["stamina", "Stamina", "Endurance across sustained effort."],
      ["breath_awareness", "Breath Awareness", "Noticing the breath without forcing it."],
      ["sleep_quality", "Sleep Quality", "Depth, continuity and restfulness of sleep."],
      ["physical_energy", "Physical Energy", "Available bodily vitality through the day."],
      ["recovery", "Recovery", "Restoration after exertion and stress."],
    ],
  },
  {
    group: "biological",
    master: "biological",
    items: [
      ["circadian_rhythm", "Circadian Rhythm", "Alignment of daily cycles with day and night."],
      ["sleep_wake_pattern", "Sleep-Wake Pattern", "Consistency of sleep and wake timing."],
      ["energy_fluctuation", "Energy Fluctuation", "Typical ebb and flow of energy."],
      ["fatigue_pattern", "Fatigue Pattern", "When and how tiredness accumulates."],
      ["recovery_pattern", "Recovery Pattern", "How quickly the system bounces back."],
      ["appetite_awareness", "Appetite Awareness", "Awareness of hunger and satiety signals."],
      ["stress_response", "Stress Response", "How the body reacts to pressure."],
      ["biological_consistency", "Biological Consistency", "Stability of biological rhythms."],
    ],
  },
  {
    group: "cognitive",
    master: "cognitive",
    items: [
      ["attention", "Attention", "Capacity to hold focus on one thing."],
      ["concentration", "Concentration", "Sustained depth of focus."],
      ["working_memory", "Working Memory", "Holding and manipulating information."],
      ["long_term_memory", "Long-Term Memory", "Retaining and recalling over time."],
      ["learning_ability", "Learning Ability", "Speed and ease of acquiring skills."],
      ["processing_speed", "Processing Speed", "Rate of taking in and processing input."],
      ["critical_thinking", "Critical Thinking", "Evaluating claims against evidence."],
      ["analytical_thinking", "Analytical Thinking", "Breaking problems into parts."],
      ["pattern_recognition", "Pattern Recognition", "Spotting structure across situations."],
      ["decision_making", "Decision Making", "Choosing with clarity and discernment."],
      ["cognitive_flexibility", "Cognitive Flexibility", "Shifting perspective without rigidity."],
      ["metacognition", "Metacognition", "Thinking about one's own thinking."],
    ],
  },
  {
    group: "emotional",
    master: "emotional",
    items: [
      ["emotional_awareness", "Emotional Awareness", "Noticing emotion as it arises."],
      ["emotional_identification", "Emotional Identification", "Naming what is felt."],
      ["emotional_regulation", "Emotional Regulation", "Staying balanced through strong feeling."],
      ["emotional_reactivity", "Emotional Reactivity", "How quickly emotion takes over."],
      ["emotional_resilience", "Emotional Resilience", "Recovering from emotional difficulty."],
      ["emotional_expression", "Emotional Expression", "Communicating feeling honestly."],
      ["emotional_recovery", "Emotional Recovery", "Time to return to baseline."],
      ["empathy", "Empathy", "Feeling and understanding another's state."],
      ["emotional_triggers", "Emotional Triggers", "Situations that activate strong emotion."],
      ["emotional_patterns", "Emotional Patterns", "Recurring emotional sequences."],
    ],
  },
  {
    group: "psychological",
    master: "psychological",
    items: [
      ["self_identity", "Self-Identity", "Who one takes oneself to be."],
      ["self_esteem", "Self-Esteem", "Worth one grants oneself."],
      ["self_image", "Self-Image", "The mental picture of oneself."],
      ["belief_systems", "Belief Systems", "Organised beliefs about self and world."],
      ["limiting_beliefs", "Limiting Beliefs", "Beliefs that narrow what is possible."],
      ["conditioning", "Conditioning", "Learned patterns absorbed from environment."],
      ["fear_patterns", "Fear Patterns", "Recurring fears and avoidance."],
      ["attachment_patterns", "Attachment Patterns", "How closeness and distance are managed."],
      ["inner_conflicts", "Inner Conflicts", "Competing parts and values."],
      ["psychological_flexibility", "Psychological Flexibility", "Acting from values despite discomfort."],
    ],
  },
  {
    group: "behavioural",
    master: "behavioural",
    items: [
      ["habit_formation", "Habit Formation", "How new habits take root."],
      ["habit_consistency", "Habit Consistency", "Keeping a habit over time."],
      ["procrastination", "Procrastination", "Delaying what matters."],
      ["impulse_control", "Impulse Control", "Pausing between urge and action."],
      ["discipline", "Discipline", "Doing the chosen thing repeatedly."],
      ["action_orientation", "Action Orientation", "Moving from intention to action."],
      ["avoidance_behaviour", "Avoidance Behaviour", "What gets avoided and how."],
      ["behavioural_loops", "Behavioural Loops", "Repeating situation-reaction cycles."],
      ["reaction_patterns", "Reaction Patterns", "Typical automatic reactions."],
      ["behavioural_integration", "Behavioural Integration", "Carrying insight into daily action."],
    ],
  },
  {
    group: "awareness",
    master: "awareness",
    items: [
      ["present_moment_awareness", "Present Moment Awareness", "Noticing the here and now."],
      ["self_observation", "Self-Observation", "Watching oneself without judgement."],
      ["thought_observation", "Thought Observation", "Seeing thoughts without following them."],
      ["emotional_observation", "Emotional Observation", "Observing emotions as events."],
      ["body_observation", "Body Observation", "Watching sensations with curiosity."],
      ["witnessing_capacity", "Witnessing Capacity", "The observing awareness itself."],
      ["attention_stability", "Attention Stability", "Staying on one object without drift."],
      ["identification_awareness", "Identification Awareness", "Noticing where one identifies."],
      ["automaticity_awareness", "Automaticity Awareness", "Noticing automatic behaviour."],
      ["self_inquiry_depth", "Self-Inquiry Depth", "Depth of investigation into the self."],
    ],
  },
  {
    group: "spiritual",
    master: "spiritual",
    items: [
      ["self_inquiry", "Self-Inquiry", "The question: who am I?"],
      ["meditation_depth", "Meditation Depth", "Depth and steadiness in practice."],
      ["inner_silence", "Inner Silence", "Distance from mental noise."],
      ["detachment", "Detachment", "Holding outcomes lightly."],
      ["compassion", "Compassion", "Care for suffering, including one's own."],
      ["devotion", "Devotion", "Warmth and surrender toward the sacred."],
      ["surrender", "Surrender", "Releasing what cannot be controlled."],
      ["equanimity", "Equanimity", "Balance in pleasure and pain."],
      ["wisdom_integration", "Wisdom Integration", "Living what has been understood."],
      ["spiritual_bypassing_risk", "Spiritual Bypassing Risk", "Using practice to avoid what is real."],
    ],
  },
  {
    group: "social",
    master: "social",
    items: [
      ["communication", "Communication", "Clarity and honesty in speech."],
      ["active_listening", "Active Listening", "Receiving another fully."],
      ["empathy_social", "Empathy in Relationship", "Feeling with and understanding others."],
      ["trust", "Trust", "Capacity to trust and be trusted."],
      ["boundaries", "Boundaries", "Healthy limits with others."],
      ["conflict_resolution", "Conflict Resolution", "Working through disagreement."],
      ["relationship_awareness", "Relationship Awareness", "Noticing relational dynamics."],
      ["social_connection", "Social Connection", "Belonging and connection."],
      ["cooperation", "Cooperation", "Working well with others."],
      ["relational_patterns", "Relational Patterns", "Recurring patterns in relationships."],
    ],
  },
  {
    group: "creative",
    master: "creative",
    items: [
      ["imagination", "Imagination", "Generating images and possibilities."],
      ["creative_expression", "Creative Expression", "Bringing inner life into form."],
      ["original_thinking", "Original Thinking", "Producing fresh, non-obvious ideas."],
      ["curiosity", "Curiosity", "Openness to explore and wonder."],
      ["exploration", "Exploration", "Willingness to try and discover."],
      ["innovation", "Innovation", "Turning ideas into new solutions."],
      ["creative_flow", "Creative Flow", "Absorption in creative work."],
      ["creative_consistency", "Creative Consistency", "Returning to the craft regularly."],
    ],
  },
  {
    group: "life",
    master: "life",
    items: [
      ["purpose_clarity", "Purpose Clarity", "Clarity about why and for what."],
      ["career_alignment", "Career Alignment", "Work in line with values and strengths."],
      ["financial_awareness", "Financial Awareness", "Understanding money and habits with it."],
      ["time_management", "Time Management", "Using time deliberately."],
      ["goal_alignment", "Goal Alignment", "Goals matching purpose and values."],
      ["decision_quality", "Decision Quality", "Quality of decisions over time."],
      ["responsibility", "Responsibility", "Owning one's part."],
      ["execution_ability", "Execution Ability", "Turning plans into action."],
      ["life_balance", "Life Balance", "Balance across life domains."],
      ["contribution", "Contribution", "Giving to others and the whole."],
    ],
  },
  {
    group: "existential",
    master: "existential",
    items: [
      ["meaning", "Meaning", "Sense of meaning and significance."],
      ["mortality_awareness", "Mortality Awareness", "Relationship with death and finitude."],
      ["self_transcendence", "Self-Transcendence", "Moving beyond the ego frame."],
      ["interconnectedness", "Interconnectedness", "Sense of being part of a whole."],
      ["existential_inquiry", "Existential Inquiry", "Inquiry into existence and reality."],
      ["values_alignment", "Values Alignment", "Living by what matters most."],
      ["authenticity", "Authenticity", "Being true to oneself."],
      ["inner_freedom", "Inner Freedom", "Freedom from inner compulsion."],
      ["wisdom", "Wisdom", "Applied understanding across life."],
      ["integration", "Integration", "Bringing all parts into coherence."],
    ],
  },
];

function build(): MirrorDefinition[] {
  const out: MirrorDefinition[] = [];
  for (const g of GROUPS) {
    for (const [suffix, label, what] of g.items) {
      out.push({
        id: `${g.group}.${suffix}`,
        group: g.group,
        master: g.master,
        label,
        what,
        sources: SOURCE_SETS[g.group] ?? ["self_report"],
      });
    }
  }
  return out;
}

export const MIRROR_DEFINITIONS: readonly MirrorDefinition[] = build();
export const MIRROR_COUNT = MIRROR_DEFINITIONS.length;

export function mirrorDefinitionById(id: string): MirrorDefinition | null {
  return MIRROR_DEFINITIONS.find((m) => m.id === id) ?? null;
}

export function mirrorsByMaster(master: MasterDimensionId): readonly MirrorDefinition[] {
  return MIRROR_DEFINITIONS.filter((m) => m.master === master);
}

export interface MirrorTaxonomyIssue {
  kind: "duplicate_id" | "invalid_master" | "empty_what" | "group_mismatch";
  id: string;
  detail: string;
}

const VALID_MASTERS = new Set<string>([
  "physical", "biological", "cognitive", "emotional", "psychological", "behavioural",
  "awareness", "spiritual", "social", "creative", "life", "existential",
]);

/** Structural validation for CI/tests. */
export function validateMirrorTaxonomy(
  defs: readonly MirrorDefinition[] = MIRROR_DEFINITIONS,
): MirrorTaxonomyIssue[] {
  const issues: MirrorTaxonomyIssue[] = [];
  const seen = new Set<string>();
  for (const d of defs) {
    if (seen.has(d.id)) issues.push({ kind: "duplicate_id", id: d.id, detail: "duplicate mirror id" });
    seen.add(d.id);
    if (!VALID_MASTERS.has(d.master)) {
      issues.push({ kind: "invalid_master", id: d.id, detail: `unknown master ${d.master}` });
    }
    if (!d.what || d.what.trim().length < 8) {
      issues.push({ kind: "empty_what", id: d.id, detail: "missing definition" });
    }
  }
  return issues;
}

export interface MirrorTaxonomyStats {
  total: number;
  layers: number;
  perspectives: number;
  byMaster: Record<string, number>;
  version: string;
  note: string;
}

export function mirrorTaxonomyStats(): MirrorTaxonomyStats {
  const byMaster: Record<string, number> = {};
  for (const d of MIRROR_DEFINITIONS) byMaster[d.master] = (byMaster[d.master] ?? 0) + 1;
  return {
    total: MIRROR_DEFINITIONS.length,
    layers: MIRROR_LAYERS.length,
    perspectives: MIRROR_DEFINITIONS.length * MIRROR_LAYERS.length,
    byMaster,
    version: MIRROR_TAXONOMY_VERSION,
    note: MIRROR_TAXONOMY_NOTE,
  };
}
