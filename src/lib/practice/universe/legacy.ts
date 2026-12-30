import type { PracticeLevel } from "./types";
import { getTaxonomyDomain } from "./taxonomy";

export const LEGACY_DOMAIN_TO_TAXONOMY: Record<string, string> = {
  "awareness-consciousness_001": "meta-awareness",
  "awareness-consciousness_002": "attention-training",
  "awareness-consciousness_003": "observation",
  "awareness-consciousness_004": "witness-consciousness",
  "awareness-consciousness_005": "present-moment-awareness",
  "awareness-consciousness_006": "self-inquiry",
  "awareness-consciousness_007": "meta-awareness",
  "awareness-consciousness_008": "identity-exploration",
  "awareness-consciousness_009": "purpose",
  "awareness-consciousness_010": "meaning-of-life",
  "mind-thought_011": "thought-awareness",
  "mind-thought_012": "focus",
  "mind-thought_013": "critical-thinking",
  "mind-thought_014": "self-inquiry",
  "mind-thought_015": "cognitive-flexibility",
  "mind-thought_016": "mindfulness",
  "mind-thought_017": "thought-awareness",
  "mind-thought_018": "resilience",
  "mind-thought_019": "learning-intelligence",
  "mind-thought_020": "intellectual-humility",
  "emotion-heart_021": "emotional-intelligence",
  "emotion-heart_022": "emotional-regulation",
  "emotion-heart_023": "emotional-intelligence",
  "emotion-heart_024": "resilience",
  "emotion-heart_025": "self-compassion",
  "emotion-heart_026": "gratitude",
  "emotion-heart_027": "grief-processing",
  "emotion-heart_028": "anger-intelligence",
  "emotion-heart_029": "fear-intelligence",
  "emotion-heart_030": "integrity",
  "energy-vitality_031": "pranayama",
  "energy-vitality_032": "energy-management",
  "energy-vitality_033": "energy-management",
  "energy-vitality_034": "purpose",
  "energy-vitality_035": "discipline",
  "energy-vitality_036": "sleep-intelligence",
  "energy-vitality_037": "stress-regulation",
  "energy-vitality_038": "relaxation",
  "energy-vitality_039": "circadian-rhythm",
  "energy-vitality_040": "life-domain-integration",
  "self-identity_041": "confidence",
  "self-identity_042": "confidence",
  "self-identity_043": "integrity",
  "self-identity_044": "shadow-work",
  "self-identity_045": "inner-child-exploration",
  "self-identity_046": "boundaries",
  "self-identity_047": "confidence",
  "self-identity_048": "discipline",
  "self-identity_049": "integrity",
  "self-identity_050": "leadership",
  cognitive_051: "neuroscience",
  cognitive_052: "neuroplasticity",
  cognitive_053: "memory",
  cognitive_054: "focus",
  cognitive_055: "critical-thinking",
  cognitive_056: "creative-thinking",
  cognitive_057: "systems-thinking",
  cognitive_058: "decision-intelligence",
  cognitive_059: "metacognition",
  cognitive_060: "cognitive-flexibility",
  body_061: "health-intelligence",
  body_062: "health-intelligence",
  body_063: "somatic-awareness",
  body_064: "sleep-intelligence",
  body_065: "nutrition-awareness",
  body_066: "movement-intelligence",
  body_067: "posture",
  body_068: "interoception",
  body_069: "sensory-awareness",
  body_070: "energy-management",
  "social-relationship_071": "communication",
  "social-relationship_072": "active-listening",
  "social-relationship_073": "empathy",
  "social-relationship_074": "relationship-intelligence",
  "social-relationship_075": "attachment-awareness",
  "social-relationship_076": "conflict-resolution",
  "social-relationship_077": "boundaries",
  "social-relationship_078": "trust",
  "social-relationship_079": "collaboration",
  "social-relationship_080": "social-awareness",
  "work-purpose_081": "work-intelligence",
  "work-purpose_082": "productivity",
  "work-purpose_083": "career-intelligence",
  "work-purpose_084": "leadership",
  "work-purpose_085": "financial-intelligence",
  "work-purpose_086": "decision-making",
  "work-purpose_087": "creativity-in-life",
  "work-purpose_088": "time-intelligence",
  "work-purpose_089": "purpose",
  "work-purpose_090": "life-domain-integration",
  "wisdom-spiritual_091": "dhyana",
  "wisdom-spiritual_092": "bhakti-yoga",
  "wisdom-spiritual_093": "karma-yoga",
  "wisdom-spiritual_094": "jnana-yoga",
  "wisdom-spiritual_095": "vairagya",
  "wisdom-spiritual_096": "gratitude",
  "wisdom-spiritual_097": "compassion",
  "wisdom-spiritual_098": "forgiveness",
  "wisdom-spiritual_099": "impermanence",
  "wisdom-spiritual_100": "consciousness-integration",
};

export function legacyDomainToTaxonomy(legacyDomainId: string): string | undefined {
  return LEGACY_DOMAIN_TO_TAXONOMY[legacyDomainId];
}

export function taxonomyToLegacyDomains(taxonomyDomainId: string): string[] {
  return Object.entries(LEGACY_DOMAIN_TO_TAXONOMY)
    .filter(([, target]) => target === taxonomyDomainId)
    .map(([legacyId]) => legacyId);
}

export function isMappedTaxonomyDomain(legacyDomainId: string): boolean {
  const target = legacyDomainToTaxonomy(legacyDomainId);
  return Boolean(target && getTaxonomyDomain(target));
}

export interface LegacyPracticeRef {
  legacyPracticeId: string;
  legacyDomainId: string;
  taxonomyDomainId: string | undefined;
  level: PracticeLevel;
  index: number;
}

export function parseLegacyPracticeId(
  legacyPracticeId: string,
): Omit<LegacyPracticeRef, "taxonomyDomainId"> | null {
  const match = /^(.*)_(L[0-5])_(\d+)$/.exec(legacyPracticeId);
  if (!match) return null;
  const [, legacyDomainId, level, rawIndex] = match;
  const index = Number(rawIndex);
  if (!legacyDomainId || index < 1) return null;
  return { legacyPracticeId, legacyDomainId, level: level as PracticeLevel, index };
}

export function mapLegacyPracticeId(legacyPracticeId: string): LegacyPracticeRef | null {
  const parsed = parseLegacyPracticeId(legacyPracticeId);
  if (!parsed) return null;
  return { ...parsed, taxonomyDomainId: legacyDomainToTaxonomy(parsed.legacyDomainId) };
}
