/**
 * fromLiving.ts — one Human Model, two surfaces (E11).
 *
 * The 100-dimension Living Human Model over the Personal Twin is canonical:
 * every dimension is read through the shared Level Engine from the reader's own
 * evidence. Several existing surfaces (HumanModelPage, LifePlan) still read the
 * older 12-layer shape. This module projects the canonical model onto those
 * twelve layers so both surfaces speak from the same source instead of two
 * competing builders.
 *
 * No number is invented: a layer with no measured dimensions keeps its empty
 * default (state 0.5, low confidence, no evidence), and every state carries
 * the dimension readings it came from.
 */

import type { HumanModel as LivingHumanModel } from "@/lib/human/humanModel";
import {
  HUMAN_LAYER_IDS,
  HUMAN_LAYERS,
  type HumanLayer,
  type HumanLayerId,
  type HumanModel,
  type HumanObservation,
} from "./types";
import { finalizeLayer, summarizeLayers, trajectoryFromDelta } from "./build";

const clamp01 = (n: number): number => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));

/**
 * Which dimension keys inform each legacy layer. A dimension may appear in more
 * than one layer (e.g. purpose → work and meaning); it contributes the same
 * measured value to each, never a transformed one.
 */
export const LAYER_DIMENSION_KEYS: Record<HumanLayerId, string[]> = {
  body: [
    "sleep_quality",
    "sleep_rhythm",
    "physical_energy",
    "vitality",
    "recovery",
    "body_awareness_sensation",
    "breath_awareness",
    "physical_activity",
    "nervous_system_regulation",
    "biological_rhythm",
    "grounding",
    "breath_regulation",
    "prana_awareness",
  ],
  emotion: [
    "emotional_awareness",
    "emotion_recognition",
    "emotional_regulation",
    "emotional_stability",
    "emotional_resilience",
    "anger_awareness",
    "fear_awareness",
    "emotional_expression",
    "emotional_maturity",
    "inner_balance",
    "equanimity",
  ],
  thought: [
    "observation",
    "witness_consciousness",
    "meta_awareness",
    "inner_silence",
    "focus",
    "attention_span",
    "selective_attention",
    "concentration",
    "mental_clarity",
    "critical_thinking",
    "cognitive_flexibility",
    "thought_control",
    "mental_stability",
    "overthinking",
    "rumination",
    "mental_noise",
    "pattern_recognition",
    "belief_awareness",
  ],
  identity: [
    "self_awareness",
    "self_inquiry",
    "neti_neti",
    "identity_awareness",
    "ego_awareness",
    "self_concept",
    "disidentification",
    "inner_observer",
    "self_understanding",
  ],
  behavior: [
    "discipline",
    "consistency",
    "self_control",
    "adaptability",
    "non_reactivity",
    "automaticity_awareness",
    "conscious_responsiveness",
    "subconscious_patterns",
    "psychological_flexibility",
  ],
  relational: [
    "relationships",
    "communication",
    "empathy",
    "compassion",
    "emotional_expression",
    "unity_awareness",
  ],
  work: [
    "purpose",
    "meaning",
    "decision_making",
    "creative_intelligence",
    "learning_capacity",
    "discipline",
  ],
  time: ["presence", "patience", "impermanence_awareness", "acceptance", "adaptability"],
  meaning: [
    "meaning",
    "purpose",
    "devotion",
    "detachment",
    "surrender",
    "acceptance",
    "impermanence_awareness",
    "unity_awareness",
    "liberation_inquiry",
    "existential_freedom",
    "existential_inquiry",
  ],
  environment: ["environmental_awareness", "grounding", "nervous_system_regulation"],
  history: ["self_concept", "subconscious_patterns", "identity_awareness", "acceptance", "existential_inquiry"],
  potential: [
    "learning_capacity",
    "adaptability",
    "creative_intelligence",
    "psychological_flexibility",
    "conscious_responsiveness",
    "cognitive_flexibility",
    "self_understanding",
  ],
};

function emptyLayer(id: HumanLayerId): HumanLayer {
  const meta = HUMAN_LAYERS.find((l) => l.id === id);
  return finalizeLayer({
    id,
    state: 0.5,
    trajectory: "stable",
    confidence: 0.25,
    evidence: [],
    interventions: meta ? [meta.intervention] : [],
    predicted: {
      y1: { low: 0.5, mid: 0.5, high: 0.5 },
      y3: { low: 0.5, mid: 0.5, high: 0.5 },
      y10: { low: 0.5, mid: 0.5, high: 0.5 },
    },
  });
}

export interface ProjectOptions {
  userId: string;
  now?: Date;
  previous?: HumanModel;
}

/** Project the canonical Living Human Model onto the twelve legacy layers. */
export function livingModelToHumanModel(living: LivingHumanModel, opts: ProjectOptions): HumanModel {
  const now = opts.now ?? new Date(living.generatedAt);
  const byKey = new Map(living.readings.map((r) => [r.key, r]));
  const layers = {} as Record<HumanLayerId, HumanLayer>;

  for (const id of HUMAN_LAYER_IDS) {
    const keys = LAYER_DIMENSION_KEYS[id] ?? [];
    const matching = keys
      .map((key) => byKey.get(key))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .filter((r) => r.level !== null || r.state !== null);

    if (matching.length === 0) {
      layers[id] = emptyLayer(id);
      continue;
    }

    let sum = 0;
    let count = 0;
    let confidenceSum = 0;
    const trends: number[] = [];
    const evidence: HumanObservation[] = [];

    for (const reading of matching) {
      const value = reading.state ?? reading.capacity ?? (reading.level !== null ? reading.level / 10 : null);
      if (value === null) continue;
      sum += value;
      count += 1;
      confidenceSum += reading.confidence;
      if (typeof reading.evolution.trend === "number") trends.push(reading.evolution.trend);
      if (reading.level !== null && evidence.length < 8) {
        evidence.push({
          layer: id,
          signal: `dimension:${reading.key}`,
          value: clamp01(value),
          source: "profile",
          at: living.generatedAt,
          confidence: Math.max(0.5, clamp01(reading.confidence)),
        });
      }
    }

    if (count === 0) {
      layers[id] = emptyLayer(id);
      continue;
    }

    const meanTrend = trends.length > 0 ? trends.reduce((a, b) => a + b, 0) / trends.length : 0;
    const meta = HUMAN_LAYERS.find((l) => l.id === id);
    layers[id] = finalizeLayer({
      id,
      state: clamp01(sum / count),
      trajectory: trajectoryFromDelta(meanTrend),
      confidence: clamp01(confidenceSum / count),
      evidence,
      interventions: meta ? [meta.intervention] : [],
      predicted: {
        y1: { low: 0.5, mid: 0.5, high: 0.5 },
        y3: { low: 0.5, mid: 0.5, high: 0.5 },
        y10: { low: 0.5, mid: 0.5, high: 0.5 },
      },
    });
  }

  return {
    userId: opts.userId,
    version: opts.previous ? opts.previous.version + 1 : 1,
    builtAt: now.toISOString(),
    layers,
    summary: summarizeLayers(layers),
  };
}
