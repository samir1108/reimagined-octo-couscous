/**
 * capacities.ts — the twelve horizontal capacities (H-12) of conscious living.
 *
 * The framework names 12 capacities (Awareness, Stillness, Presence, Inquiry,
 * Equanimity, Compassion, Wisdom, Courage, Patience, Humility, Generosity,
 * Dedication), each 0–10, each passing through four stages (Recognition →
 * Development → Stabilization → Mastery). Each capacity is read from the
 * mapped dimensions of the 100-dimension Living Human Model — never invented.
 */

import type { HumanModel as LivingHumanModel } from "@/lib/human/humanModel";

export type CapacityId =
  | "awareness"
  | "stillness"
  | "presence"
  | "inquiry"
  | "equanimity"
  | "compassion"
  | "wisdom"
  | "courage"
  | "patience"
  | "humility"
  | "generosity"
  | "dedication";

export type CapacityStageId = "recognition" | "development" | "stabilization" | "mastery" | "unmeasured";
export type CapacityEvidence = "measured" | "self_report" | "inferred" | "unmeasured";

export interface CapacityDefinition {
  id: CapacityId;
  label: string;
  definition: string;
  developmentSigns: string;
  /** 100-dimension keys that evidence this capacity. */
  dimensionKeys: string[];
}

export const CAPACITY_STAGES: Array<{ id: CapacityStageId; label: string; range: [number, number]; description: string }> = [
  { id: "recognition", label: "Recognition", range: [0, 2.5], description: "Intellectual understanding; occasional fleeting experiences." },
  { id: "development", label: "Development", range: [2.5, 5], description: "Regular in favourable conditions; inconsistent under stress." },
  { id: "stabilization", label: "Stabilization", range: [5, 7.5], description: "Available most of the time; returns quickly after disturbance." },
  { id: "mastery", label: "Mastery", range: [7.5, 10], description: "Spontaneous expression; a natural way of being." },
];

export const H12_CAPACITIES: CapacityDefinition[] = [
  {
    id: "awareness",
    label: "Awareness",
    definition: "Noticing experience without judgment.",
    developmentSigns: "Can observe subtle sensations and patterns.",
    dimensionKeys: ["observation", "awareness", "perceptual_awareness", "automaticity_awareness"],
  },
  {
    id: "stillness",
    label: "Stillness",
    definition: "Resting in presence without needing to change it.",
    developmentSigns: "Decreased mental chatter; comfort with silence.",
    dimensionKeys: ["inner_silence", "meditation_depth", "mental_stability", "thought_control"],
  },
  {
    id: "presence",
    label: "Presence",
    definition: "Being fully here now, embodied in this moment.",
    developmentSigns: "Full engagement in activities without splitting.",
    dimensionKeys: ["presence", "conscious_attention", "body_awareness_sensation", "environmental_awareness"],
  },
  {
    id: "inquiry",
    label: "Inquiry",
    definition: "Questioning assumptions and beliefs honestly.",
    developmentSigns: "'Who am I?' leads to deeper investigation.",
    dimensionKeys: ["self_inquiry", "neti_neti", "existential_inquiry", "belief_awareness"],
  },
  {
    id: "equanimity",
    label: "Equanimity",
    definition: "Balanced response to pleasure and pain, gain and loss.",
    developmentSigns: "Same response to praise and criticism.",
    dimensionKeys: ["equanimity", "emotional_stability", "non_reactivity", "inner_balance"],
  },
  {
    id: "compassion",
    label: "Compassion",
    definition: "Recognising suffering and responding with care.",
    developmentSigns: "Responds to pain with care, not withdrawal.",
    dimensionKeys: ["compassion", "empathy", "emotional_maturity", "unity_awareness"],
  },
  {
    id: "wisdom",
    label: "Wisdom",
    definition: "Seeing clearly what is so — no illusion, no denial.",
    developmentSigns: "Wise discernment in complex situations.",
    dimensionKeys: ["critical_thinking", "decision_making", "pattern_recognition", "mental_clarity"],
  },
  {
    id: "courage",
    label: "Courage",
    definition: "Acting from truth despite fear.",
    developmentSigns: "Speaks truth, takes risks for growth.",
    dimensionKeys: ["conscious_responsiveness", "decision_making", "emotional_resilience", "psychological_flexibility"],
  },
  {
    id: "patience",
    label: "Patience",
    definition: "Tolerance for uncertainty and the unfolding of time.",
    developmentSigns: "No rushing, no forcing; trust in process.",
    dimensionKeys: ["patience", "adaptability", "acceptance", "impermanence_awareness"],
  },
  {
    id: "humility",
    label: "Humility",
    definition: "Accurate self-knowledge — neither inflated nor deflated.",
    developmentSigns: "Neither inflated nor deflated by feedback.",
    dimensionKeys: ["ego_awareness", "identity_awareness", "acceptance", "self_understanding"],
  },
  {
    id: "generosity",
    label: "Generosity",
    definition: "Willingness to give without expectation of return.",
    developmentSigns: "Gives time, attention and care freely.",
    dimensionKeys: ["compassion", "relationships", "purpose", "unity_awareness"],
  },
  {
    id: "dedication",
    label: "Dedication",
    definition: "Sustained commitment to growth.",
    developmentSigns: "Daily practice despite resistance or boredom.",
    dimensionKeys: ["discipline", "consistency", "devotion", "purpose"],
  },
];

const capacityById = new Map<CapacityId, CapacityDefinition>(H12_CAPACITIES.map((c) => [c.id, c]));

export function getCapacity(id: CapacityId | string): CapacityDefinition | undefined {
  return capacityById.get(id as CapacityId);
}

export function capacityStage(score: number | null | undefined): { id: CapacityStageId; label: string } {
  if (score === null || score === undefined || !Number.isFinite(score)) {
    return { id: "unmeasured", label: "Not yet measured" };
  }
  const s = Math.max(0, Math.min(10, score));
  const stage = CAPACITY_STAGES.find((candidate) => s >= candidate.range[0] && s < candidate.range[1]) ?? CAPACITY_STAGES[CAPACITY_STAGES.length - 1];
  return { id: stage.id, label: stage.label };
}

export interface CapacityReading {
  id: CapacityId;
  label: string;
  /** 0–10, or null when no mapped dimension has evidence. */
  score: number | null;
  stage: CapacityStageId;
  stageLabel: string;
  evidence: CapacityEvidence;
  confidence: number;
  /** Dimension keys that actually carried evidence. */
  sourceKeys: string[];
}

/**
 * Read the 12 capacities from the Living Human Model's 100 dimensions.
 * Honest by construction: a capacity with no measured dimensions reads null.
 */
export function readCapacities(human: LivingHumanModel | null | undefined): CapacityReading[] {
  const byKey = new Map((human?.readings ?? []).map((r) => [r.key, r]));
  return H12_CAPACITIES.map((capacity) => {
    let sum = 0;
    let count = 0;
    let confidence = 0;
    let measuredCount = 0;
    const sourceKeys: string[] = [];
    for (const key of capacity.dimensionKeys) {
      const reading = byKey.get(key);
      if (!reading) continue;
      const value = reading.state ?? reading.capacity ?? (reading.level !== null ? reading.level / 10 : null);
      if (value === null || value === undefined) continue;
      sum += value;
      count += 1;
      confidence += reading.confidence;
      if (reading.level !== null) measuredCount += 1;
      sourceKeys.push(key);
    }
    if (count === 0) {
      return {
        id: capacity.id,
        label: capacity.label,
        score: null,
        stage: "unmeasured",
        stageLabel: capacityStage(null).label,
        evidence: "unmeasured",
        confidence: 0,
        sourceKeys: [],
      };
    }
    const score = Math.round((sum / count) * 10 * 10) / 10;
    const stage = capacityStage(score);
    const evidence: CapacityEvidence = measuredCount > 0 ? "measured" : "inferred";
    return {
      id: capacity.id,
      label: capacity.label,
      score,
      stage: stage.id,
      stageLabel: stage.label,
      evidence,
      confidence: Math.round((confidence / count) * 100) / 100,
      sourceKeys,
    };
  });
}

/** Mean of measured capacities, or null if none is measured. */
export function capacitiesAverage(readings: CapacityReading[]): number | null {
  const scored = readings.filter((r) => r.score !== null) as Array<CapacityReading & { score: number }>;
  if (scored.length === 0) return null;
  return Math.round((scored.reduce((sum, r) => sum + r.score, 0) / scored.length) * 10) / 10;
}
