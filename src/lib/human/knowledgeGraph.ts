/**
 * knowledgeGraph.ts — how the 100 Human Dimensions interact.
 *
 * The model is not 100 unrelated numbers. These are the known couplings —
 * observations that feed inquiry, sleep that feeds recovery, emotional
 * regulation that stabilises mood. Edges are directional and typed; the
 * graph is deliberately small and reviewable.
 */

export type DimensionEdgeKind = "feeds" | "supports" | "modulates" | "pairs";

export interface DimensionEdge {
  /** HumanDimension key the influence starts at. */
  from: string;
  /** HumanDimension key it flows to. */
  to: string;
  kind: DimensionEdgeKind;
  note: string;
}

export const KNOWLEDGE_EDGES: DimensionEdge[] = [
  { from: "observation", to: "presence", kind: "supports", note: "Watching experience brings attention back to now." },
  { from: "observation", to: "witness_consciousness", kind: "feeds", note: "Observing, repeated, becomes witnessing." },
  { from: "presence", to: "self_awareness", kind: "supports", note: "Being here makes one's state visible." },
  { from: "awareness", to: "self_awareness", kind: "feeds", note: "General awareness deepens self-awareness." },
  { from: "self_awareness", to: "meta_awareness", kind: "feeds", note: "Seeing one's state leads to noticing awareness itself." },
  { from: "witness_consciousness", to: "disidentification", kind: "feeds", note: "Witnessing creates distance from thought." },
  { from: "witness_consciousness", to: "inner_observer", kind: "pairs", note: "The witness and the inner observer are close skills." },
  { from: "disidentification", to: "detachment", kind: "feeds", note: "Distance from thought becomes healthy non-attachment." },
  { from: "self_inquiry", to: "neti_neti", kind: "feeds", note: "Asking who am I matures into not this, not this." },
  { from: "neti_neti", to: "identity_awareness", kind: "feeds", note: "Neti neti loosens identification and clarifies identity." },
  { from: "identity_awareness", to: "ego_awareness", kind: "supports", note: "Knowing one's identity reveals ego patterns." },
  { from: "conscious_attention", to: "focus", kind: "feeds", note: "Attention is the raw capacity; focus directs it." },
  { from: "focus", to: "concentration", kind: "feeds", note: "Repeated focus becomes concentration." },
  { from: "concentration", to: "meditation_depth", kind: "feeds", note: "Concentration is the first gate of depth." },
  { from: "meditation_depth", to: "witness_consciousness", kind: "feeds", note: "Deep sitting stabilises the witness." },
  { from: "emotional_awareness", to: "emotional_regulation", kind: "feeds", note: "Naming feeling is prerequisite to regulating it." },
  { from: "emotional_regulation", to: "emotional_stability", kind: "feeds", note: "Regulation, repeated, steadies mood." },
  { from: "emotional_stability", to: "emotional_resilience", kind: "feeds", note: "Stability is the base resilience recovers to." },
  { from: "non_reactivity", to: "equanimity", kind: "supports", note: "Pausing reactions builds balance." },
  { from: "equanimity", to: "mental_stability", kind: "supports", note: "Balance steadies the mind." },
  { from: "mental_stability", to: "emotional_stability", kind: "supports", note: "A steady mind steadies feeling." },
  { from: "sleep_quality", to: "recovery", kind: "feeds", note: "Sleep is the main recovery channel." },
  { from: "sleep_rhythm", to: "biological_rhythm", kind: "pairs", note: "Sleep timing is the body's main clock." },
  { from: "recovery", to: "vitality", kind: "feeds", note: "Recovery restores felt vitality." },
  { from: "vitality", to: "physical_energy", kind: "feeds", note: "Vitality shows up as physical energy." },
  { from: "physical_energy", to: "energy_awareness", kind: "feeds", note: "Energy felt is energy noticed." },
  { from: "breath_awareness", to: "breath_regulation", kind: "feeds", note: "Noticing breath enables regulating it." },
  { from: "body_awareness", to: "grounding", kind: "feeds", note: "Feeling the body is the ground." },
  { from: "grounding", to: "nervous_system_regulation", kind: "supports", note: "Grounding settles the nervous system." },
  { from: "body_awareness", to: "prana_awareness", kind: "supports", note: "Subtle energy senses start in body awareness." },
  { from: "prana_awareness", to: "chakra_awareness", kind: "pairs", note: "Both are yogic subtler-body attentions." },
  { from: "inner_balance", to: "equanimity", kind: "feeds", note: "Inner balance matures into equanimity." },
  { from: "purpose", to: "meaning", kind: "feeds", note: "Direction becomes meaning lived." },
  { from: "meaning", to: "life_satisfaction", kind: "feeds", note: "Meaning lifts life satisfaction." },
  { from: "discipline", to: "consistency", kind: "feeds", note: "Discipline is consistency practised." },
  { from: "consistency", to: "self_control", kind: "supports", note: "Kept habits strengthen impulse control." },
  { from: "self_control", to: "non_reactivity", kind: "feeds", note: "Impulse control is non-reactivity in action." },
  { from: "communication", to: "relationships", kind: "feeds", note: "Communication quality shapes relationships." },
  { from: "acceptance", to: "equanimity", kind: "supports", note: "Accepting what is steadies the balance." },
  { from: "surrender", to: "detachment", kind: "supports", note: "Letting go of control is letting go of grip." },
  { from: "impermanence_awareness", to: "detachment", kind: "feeds", note: "Seeing change loosens attachment." },
  { from: "death_awareness", to: "mortality_acceptance", kind: "feeds", note: "Seeing mortality leads to accepting it." },
  { from: "existential_inquiry", to: "existential_freedom", kind: "feeds", note: "Inquiry into existence meets chosen responsibility." },
  { from: "liberation_inquiry", to: "unity_awareness", kind: "supports", note: "Inquiry into liberation widens belonging." },
  { from: "devotion", to: "surrender", kind: "supports", note: "Devotion makes surrender easier." },
];

/** Edges touching a dimension key. */
export function edgesOf(key: string): DimensionEdge[] {
  return KNOWLEDGE_EDGES.filter((e) => e.from === key || e.to === key);
}

/** Direct neighbours of a dimension key (in either direction). */
export function neighborsOf(key: string): string[] {
  const out = new Set<string>();
  for (const edge of KNOWLEDGE_EDGES) {
    if (edge.from === key) out.add(edge.to);
    if (edge.to === key) out.add(edge.from);
  }
  out.delete(key);
  return [...out];
}
