/**
 * schema.ts — the ConsciousOS ontology root (single source of truth for names).
 *
 * 30 Universes → 12 Master Dimensions → the existing 100 Human Dimensions →
 * the existing 93 Mirror banks. Additive only: no existing id is renamed, and
 * every mirror / dimension resolves to exactly one master dimension.
 *
 * `ONTOLOGY_VERSION` is stamped on observations so old data stays interpretable
 * after the taxonomy evolves.
 */
import { HUMAN_DIMENSIONS, type DimensionGroupId } from "./dimensions";
import { MIRROR_BANKS, CHECKPOINT_SLUGS } from "@/data/mirrors/registry";

export const ONTOLOGY_VERSION = "co.v1.0";

// ── 30 Universes ─────────────────────────────────────────────────────────────

export interface UniverseDef {
  id: string;
  label: string;
  description: string;
  /** Master dimensions this universe feeds. */
  masters: readonly MasterDimensionId[];
}

export const UNIVERSES: readonly UniverseDef[] = [
  { id: "identity", label: "Identity", description: "Self-image, roles, identity", masters: ["psychological", "awareness"] },
  { id: "karma", label: "Karma", description: "Intention, action, consequence", masters: ["behavioural", "life"] },
  { id: "consciousness", label: "Consciousness", description: "Awareness, witnessing, presence", masters: ["awareness"] },
  { id: "mind", label: "Mind", description: "Thoughts, memory, cognition", masters: ["cognitive", "psychological"] },
  { id: "chitta", label: "Chitta", description: "Vritti, smriti, conditioning", masters: ["cognitive", "psychological"] },
  { id: "emotion", label: "Emotion", description: "Fear, anger, joy, regulation", masters: ["emotional"] },
  { id: "body", label: "Body", description: "Physical and biological signals", masters: ["physical"] },
  { id: "energy", label: "Energy", description: "Vitality, fatigue, prana", masters: ["biological"] },
  { id: "intelligence", label: "Intelligence", description: "Cognitive and practical capacities", masters: ["cognitive"] },
  { id: "behaviour", label: "Behaviour", description: "Habits, routines, reactions", masters: ["behavioural"] },
  { id: "beliefs", label: "Beliefs", description: "Core, limiting, empowering beliefs", masters: ["psychological"] },
  { id: "loops", label: "Loops", description: "Repeated behavioural patterns", masters: ["behavioural", "psychological"] },
  { id: "archetypes", label: "Archetypes", description: "Seeker, Sage, Warrior, Creator", masters: ["psychological", "spiritual"] },
  { id: "sanskara", label: "Sanskara", description: "Impressions and conditioning", masters: ["psychological"] },
  { id: "ego", label: "Ego", description: "Identification, self-concept", masters: ["psychological"] },
  { id: "guna", label: "Guna", description: "Sattva, Rajas, Tamas", masters: ["spiritual", "emotional"] },
  { id: "relationships", label: "Relationships", description: "Trust, attachment, communication", masters: ["social", "emotional"] },
  { id: "dharma", label: "Dharma", description: "Values, duties, ethical choices", masters: ["spiritual", "life"] },
  { id: "purpose", label: "Purpose", description: "Meaning, goals, contribution", masters: ["life", "existential"] },
  { id: "spirituality", label: "Spirituality", description: "Yoga, devotion, inquiry", masters: ["spiritual"] },
  { id: "knowledge", label: "Knowledge", description: "Learning and understanding", masters: ["cognitive"] },
  { id: "creativity", label: "Creativity", description: "Imagination, expression, innovation", masters: ["creative"] },
  { id: "environment", label: "Environment", description: "Home, work, surroundings", masters: ["life"] },
  { id: "financial", label: "Financial", description: "Financial behaviour and stability", masters: ["life"] },
  { id: "career", label: "Career", description: "Skills, work, leadership", masters: ["life", "social"] },
  { id: "social", label: "Social", description: "Community, belonging, influence", masters: ["social"] },
  { id: "biological", label: "Biological", description: "Sleep, rhythms, recovery", masters: ["biological", "physical"] },
  { id: "existential", label: "Existential", description: "Mortality, freedom, suffering", masters: ["existential"] },
  { id: "sensory", label: "Sensory", description: "Perception, interoception, senses", masters: ["physical", "awareness"] },
  { id: "integration", label: "Integration", description: "Alignment across all systems", masters: ["spiritual", "life"] },
] as const;

export type UniverseId = (typeof UNIVERSES)[number]["id"];
export const UNIVERSE_BY_ID: ReadonlyMap<string, UniverseDef> = new Map(UNIVERSES.map((u) => [u.id, u]));

// ── 12 Master Dimensions ─────────────────────────────────────────────────────

export type MasterDimensionId =
  | "physical"
  | "biological"
  | "cognitive"
  | "emotional"
  | "psychological"
  | "behavioural"
  | "awareness"
  | "spiritual"
  | "social"
  | "creative"
  | "life"
  | "existential";

export interface MasterDimensionDef {
  id: MasterDimensionId;
  label: string;
  question: string;
}

export const MASTER_DIMENSIONS: readonly MasterDimensionDef[] = [
  { id: "physical", label: "Physical Intelligence", question: "How does the body move, rest and sense?" },
  { id: "biological", label: "Biological Intelligence", question: "How do energy, rhythms and recovery behave?" },
  { id: "cognitive", label: "Cognitive Intelligence", question: "How does the mind think, attend and learn?" },
  { id: "emotional", label: "Emotional Intelligence", question: "How are emotions felt, regulated and recovered?" },
  { id: "psychological", label: "Psychological Intelligence", question: "What beliefs, identities and conditionings operate?" },
  { id: "behavioural", label: "Behavioural Intelligence", question: "What do habits, actions and reactions repeat?" },
  { id: "awareness", label: "Awareness Intelligence", question: "How present, observing and self-aware is the reader?" },
  { id: "spiritual", label: "Spiritual Intelligence", question: "How does inquiry, meaning and practice evolve?" },
  { id: "social", label: "Social Intelligence", question: "How are relationships, communication and belonging?" },
  { id: "creative", label: "Creative Intelligence", question: "How does imagination and expression flow?" },
  { id: "life", label: "Life Intelligence", question: "How do career, finance, purpose and decisions align?" },
  { id: "existential", label: "Existential Intelligence", question: "How does the reader meet mortality, freedom and meaning?" },
] as const;

export const MASTER_BY_ID: ReadonlyMap<string, MasterDimensionDef> = new Map(
  MASTER_DIMENSIONS.map((m) => [m.id, m]),
);

// ── 100 Human Dimensions → 12 Master Dimensions ──────────────────────────────

const GROUP_MASTER: Record<DimensionGroupId, MasterDimensionId> = {
  consciousness_awareness: "awareness",
  self_inquiry: "spiritual",
  attention_cognitive: "cognitive",
  mind_psychological: "psychological",
  emotional_intelligence: "emotional",
  body_biological: "physical",
  energy_yogic: "biological",
  behaviour_life: "life",
  spirituality_existence: "spiritual",
};

/** Per-key overrides (a group member that belongs to another master). */
const KEY_MASTER: Record<string, MasterDimensionId> = {
  // creative lives inside cognitive / psychological groups
  creative_intelligence: "creative",
  imagination: "creative",
  // behaviour group splits: habits → behavioural, relationships → social
  discipline: "behavioural",
  consistency: "behavioural",
  self_control: "behavioural",
  adaptability: "behavioural",
  patience: "behavioural",
  relationships: "social",
  communication: "social",
  // existence group splits: mortality/freedom → existential
  death_awareness: "existential",
  mortality_acceptance: "existential",
  existential_freedom: "existential",
  // body-adjacent energy practices
  breath_regulation: "physical",
  grounding: "physical",
  // emotion-adjacent regulation
  non_reactivity: "emotional",
};

export function masterForDimensionKey(key: string): MasterDimensionId | null {
  const dim = HUMAN_DIMENSIONS.find((d) => d.key === key);
  if (!dim) return null;
  return KEY_MASTER[dim.key] ?? GROUP_MASTER[dim.group as DimensionGroupId] ?? null;
}

export interface DimensionMasterLink {
  key: string;
  label: string;
  master: MasterDimensionId;
}

/** Every one of the 100 dimensions with exactly one master dimension. */
export const DIMENSION_MASTER_LINKS: readonly DimensionMasterLink[] = HUMAN_DIMENSIONS.map((d) => ({
  key: d.key,
  label: d.label,
  master: KEY_MASTER[d.key] ?? GROUP_MASTER[d.group as DimensionGroupId],
}));

// ── 93 Mirrors → 12 Master Dimensions ────────────────────────────────────────

const MIRROR_CATEGORY_MASTER: Record<string, MasterDimensionId> = {
  shadow: "psychological",
  witness: "awareness",
  vitality: "biological",
  connection: "social",
  path: "life",
  emotion: "emotional",
  spirit: "spiritual",
  thought: "cognitive",
  attachment: "social",
  action: "behavioural",
  engines: "life",
  practice: "behavioural",
  rhythm: "biological",
  body: "physical",
  attention: "cognitive",
  stage: "existential",
  ethics: "spiritual",
  values: "spiritual",
  constitution: "physical",
};

const BANK_BY_SLUG = new Map(MIRROR_BANKS.map((b) => [b.slug, b]));

export interface MirrorMasterLink {
  slug: string;
  title: string;
  category: string;
  master: MasterDimensionId;
}

/** All 93 mirror checkpoint slugs, each with one master dimension. */
export const MIRROR_MASTER_LINKS: readonly MirrorMasterLink[] = CHECKPOINT_SLUGS.map((slug) => {
  const bank = BANK_BY_SLUG.get(slug);
  const category = bank?.dimensionCategory ?? "life";
  return {
    slug,
    title: bank?.title ?? slug,
    category,
    master: MIRROR_CATEGORY_MASTER[category] ?? "life",
  };
});

// ── Coverage ─────────────────────────────────────────────────────────────────

export interface OntologyCoverage {
  version: string;
  universes: number;
  masterDimensions: number;
  humanDimensions: number;
  dimensionsMapped: number;
  mirrors: number;
  mirrorsMapped: number;
  /** Master dimensions that no dimension or mirror currently covers. */
  uncoveredMasters: string[];
}

export function ontologyCoverage(): OntologyCoverage {
  const covered = new Set<string>();
  for (const link of DIMENSION_MASTER_LINKS) covered.add(link.master);
  for (const link of MIRROR_MASTER_LINKS) covered.add(link.master);
  return {
    version: ONTOLOGY_VERSION,
    universes: UNIVERSES.length,
    masterDimensions: MASTER_DIMENSIONS.length,
    humanDimensions: HUMAN_DIMENSIONS.length,
    dimensionsMapped: DIMENSION_MASTER_LINKS.length,
    mirrors: CHECKPOINT_SLUGS.length,
    mirrorsMapped: MIRROR_MASTER_LINKS.length,
    uncoveredMasters: MASTER_DIMENSIONS.map((m) => m.id).filter((id) => !covered.has(id)),
  };
}
