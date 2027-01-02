import type { PracticeLevel } from "./types";
import { getTaxonomyDomain } from "./taxonomy";

/**
 * Legacy v1 practice domains collapse onto representative master anchors.
 * Old evidence keeps its history by moving to the closest living master.
 */
const PREFIX_TO_MASTER: Record<string, string> = {
  "awareness-consciousness": "buddha",
  "mind-thought": "patanjali",
  "emotion-heart": "rumi",
  "energy-vitality": "swami-rama",
  "self-identity": "ashtavakra",
  cognitive: "carl-jung",
  body: "iyengar",
  "social-relationship": "thich-nhat-hanh",
  "work-purpose": "karma-yogi",
  "wisdom-spiritual": "krishna",
};

const LEGACY_DOMAIN_IDS: readonly string[] = [
  "awareness-consciousness_001",
  "awareness-consciousness_002",
  "awareness-consciousness_003",
  "awareness-consciousness_004",
  "awareness-consciousness_005",
  "awareness-consciousness_006",
  "awareness-consciousness_007",
  "awareness-consciousness_008",
  "awareness-consciousness_009",
  "awareness-consciousness_010",
  "mind-thought_011",
  "mind-thought_012",
  "mind-thought_013",
  "mind-thought_014",
  "mind-thought_015",
  "mind-thought_016",
  "mind-thought_017",
  "mind-thought_018",
  "mind-thought_019",
  "mind-thought_020",
  "emotion-heart_021",
  "emotion-heart_022",
  "emotion-heart_023",
  "emotion-heart_024",
  "emotion-heart_025",
  "emotion-heart_026",
  "emotion-heart_027",
  "emotion-heart_028",
  "emotion-heart_029",
  "emotion-heart_030",
  "energy-vitality_031",
  "energy-vitality_032",
  "energy-vitality_033",
  "energy-vitality_034",
  "energy-vitality_035",
  "energy-vitality_036",
  "energy-vitality_037",
  "energy-vitality_038",
  "energy-vitality_039",
  "energy-vitality_040",
  "self-identity_041",
  "self-identity_042",
  "self-identity_043",
  "self-identity_044",
  "self-identity_045",
  "self-identity_046",
  "self-identity_047",
  "self-identity_048",
  "self-identity_049",
  "self-identity_050",
  "cognitive_051",
  "cognitive_052",
  "cognitive_053",
  "cognitive_054",
  "cognitive_055",
  "cognitive_056",
  "cognitive_057",
  "cognitive_058",
  "cognitive_059",
  "cognitive_060",
  "body_061",
  "body_062",
  "body_063",
  "body_064",
  "body_065",
  "body_066",
  "body_067",
  "body_068",
  "body_069",
  "body_070",
  "social-relationship_071",
  "social-relationship_072",
  "social-relationship_073",
  "social-relationship_074",
  "social-relationship_075",
  "social-relationship_076",
  "social-relationship_077",
  "social-relationship_078",
  "social-relationship_079",
  "social-relationship_080",
  "work-purpose_081",
  "work-purpose_082",
  "work-purpose_083",
  "work-purpose_084",
  "work-purpose_085",
  "work-purpose_086",
  "work-purpose_087",
  "work-purpose_088",
  "work-purpose_089",
  "work-purpose_090",
  "wisdom-spiritual_091",
  "wisdom-spiritual_092",
  "wisdom-spiritual_093",
  "wisdom-spiritual_094",
  "wisdom-spiritual_095",
  "wisdom-spiritual_096",
  "wisdom-spiritual_097",
  "wisdom-spiritual_098",
  "wisdom-spiritual_099",
  "wisdom-spiritual_100",
];

function targetFor(legacyDomainId: string): string | undefined {
  const prefix = legacyDomainId.replace(/_\d+$/, "");
  return PREFIX_TO_MASTER[prefix];
}

export const LEGACY_DOMAIN_TO_TAXONOMY: Record<string, string> = Object.fromEntries(
  LEGACY_DOMAIN_IDS.map((id) => [id, targetFor(id) ?? "ramana"]),
);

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
