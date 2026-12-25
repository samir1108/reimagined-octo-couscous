/**
 * vLevel21.ts — the canonical V-Level scale.
 *
 * The framework document describes 21 vertical stages (V1–V21) across seven
 * bands, preceded by three pre-awakening stages (0.1–0.3). The app's stored
 * scale is 11 bands (0–10) × 3 micro-levels. This module is the one bridge
 * between them: the stored band value maps deterministically onto V1–V21,
 * and every surface can show both without changing stored data.
 *
 *   stored 0       → 0.1 / 0.2 / 0.3  (Human Survival Mode)
 *   stored 1..10   → V1 .. V21        (7 bands of 3)
 */

export interface VBand21 {
  band: number;
  name: string;
  tagline: string;
  range: [number, number];
}

export interface VLevel21Stage {
  level: number;
  name: string;
  band: number;
  bandName: string;
  bandTagline: string;
}

export interface PreAwakeningStage {
  index: 1 | 2 | 3;
  label: string;
  name: string;
  tagline: string;
}

export const PRE_AWAKENING: PreAwakeningStage[] = [
  { index: 1, label: "0.1", name: "Reactive Living", tagline: "Life is happening to me" },
  { index: 2, label: "0.2", name: "Stabilizing Life", tagline: "Something needs to change" },
  { index: 3, label: "0.3", name: "Self-Improvement Identity", tagline: "Becoming a better me" },
];

export const V_BANDS_21: VBand21[] = [
  { band: 1, name: "The Awakening", tagline: "There is something more to me", range: [1, 3] },
  { band: 2, name: "The Witness", tagline: "I am not my mind", range: [4, 6] },
  { band: 3, name: "The Mirror", tagline: "My life reflects my conditioning", range: [7, 9] },
  { band: 4, name: "The Gap", tagline: "Experience is arising in awareness", range: [10, 12] },
  { band: 5, name: "The Dissolution", tagline: "No solid self is found", range: [13, 15] },
  { band: 6, name: "Embodied Unity", tagline: "The human becomes a vehicle", range: [16, 18] },
  { band: 7, name: "Living Realization", tagline: "Nothing to attain, life lives itself", range: [19, 21] },
];

const STAGE_NAMES: Record<number, string> = {
  1: "Sleeper Awakening",
  2: "Witness Emerging",
  3: "Witness Stabilizing",
  4: "Witness Deepening",
  5: "Witness in Daily Life",
  6: "Witness Integration",
  7: "Pattern Recognition",
  8: "Inquiry Deepening",
  9: "Mirror of Relationships",
  10: "Dissolution Beginnings",
  11: "Gap Expansion",
  12: "Gap Integration",
  13: "Form Dissolution",
  14: "Process Recognition",
  15: "Selfless Functioning",
  16: "Form Re-Engagement",
  17: "Embodied Wisdom",
  18: "Human Divinity",
  19: "Continuous Recognition",
  20: "Integrated Liberation",
  21: "Post-Path Naturalness",
};

export const V_LEVELS_21: VLevel21Stage[] = Array.from({ length: 21 }, (_, i) => {
  const level = i + 1;
  const band = V_BANDS_21.find((b) => level >= b.range[0] && level <= b.range[1]) ?? V_BANDS_21[0];
  return {
    level,
    name: STAGE_NAMES[level] ?? `V${level}`,
    band: band.band,
    bandName: band.name,
    bandTagline: band.tagline,
  };
});

export function getVLevel21(level: number): VLevel21Stage | undefined {
  return V_LEVELS_21.find((stage) => stage.level === level);
}

export function getVBand21(band: number): VBand21 | undefined {
  return V_BANDS_21.find((b) => b.band === band);
}

export interface VLevelReading {
  /** null while in pre-awakening (0.1–0.3). */
  level: number | null;
  label: string;
  name: string;
  band: number;
  bandName: string;
  bandTagline: string;
  preAwakening?: PreAwakeningStage;
}

const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));

/**
 * Map the stored band value (0–10, fractional micro-level allowed) onto the
 * 21-stage scale. Deterministic and lossless in the sense that no reading is
 * rounded to a band it is not on.
 */
export function vLevelFromValue(value: number): VLevelReading {
  const v = Number.isFinite(value) ? clamp(value, 0, 10) : 0;
  if (v < 1) {
    const pre = v < 0.4 ? PRE_AWAKENING[0] : v < 0.75 ? PRE_AWAKENING[1] : PRE_AWAKENING[2];
    return {
      level: null,
      label: pre.label,
      name: pre.name,
      band: 0,
      bandName: "Human Survival Mode",
      bandTagline: "Life is happening to me",
      preAwakening: pre,
    };
  }
  const level = clamp(Math.round(1 + ((v - 1) / 9) * 20), 1, 21);
  const stage = getVLevel21(level)!;
  return {
    level,
    label: `V${level}`,
    name: stage.name,
    band: stage.band,
    bandName: stage.bandName,
    bandTagline: stage.bandTagline,
  };
}

/** The seven vertical sub-dimensions and five contexts of the V assessment. */
export const V_SUBDIMENSIONS = [
  { id: "thoughtAwareness", label: "Thought awareness" },
  { id: "emotionalPresence", label: "Emotional presence" },
  { id: "bodyAwareness", label: "Body awareness" },
  { id: "relationalClarity", label: "Relational clarity" },
  { id: "situationalResponse", label: "Response to situations" },
  { id: "selfInquiryDepth", label: "Self-inquiry depth" },
  { id: "formIdentification", label: "Identification with form" },
] as const;

export const V_CONTEXTS = [
  { id: "duringMeditation", label: "During meditation" },
  { id: "inDailyLife", label: "In daily life" },
  { id: "underStress", label: "Under stress" },
  { id: "inRelationship", label: "In relationship" },
  { id: "creativeFlow", label: "In creative flow" },
] as const;

export type VSubdimensionId = (typeof V_SUBDIMENSIONS)[number]["id"];
export type VContextId = (typeof V_CONTEXTS)[number]["id"];

export interface VLevelAssessment {
  /** Mean of the seven sub-dimensions, 0–10 (stored-band scale). */
  overall: number;
  dimensions: Record<VSubdimensionId, number>;
  context: Partial<Record<VContextId, number>>;
  confidence: number;
}

/** Build a V assessment from sub-dimension scores (0–10). */
export function buildVLevelAssessment(input: {
  dimensions: Partial<Record<VSubdimensionId, number>>;
  context?: Partial<Record<VContextId, number>>;
  confidence?: number;
}): VLevelAssessment {
  const dimensions = {} as Record<VSubdimensionId, number>;
  let sum = 0;
  let count = 0;
  for (const dim of V_SUBDIMENSIONS) {
    const raw = Number(input.dimensions[dim.id]);
    const value = Number.isFinite(raw) ? clamp(raw, 0, 10) : 0;
    dimensions[dim.id] = Math.round(value * 10) / 10;
    if (Number.isFinite(raw)) {
      sum += value;
      count += 1;
    }
  }
  return {
    overall: count > 0 ? sum / count : 0,
    dimensions,
    context: input.context ?? {},
    confidence: clamp(Number(input.confidence) || 0, 0, 1),
  };
}
