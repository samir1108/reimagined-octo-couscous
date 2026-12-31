/**
 * salience.ts — top-N priority engine.
 *
 * Given many candidate signals (dimensions, loops, life domains, mirrors), which
 * ones matter now? The score is an explicit weighted sum — transparent, tunable,
 * deterministic — and every ranked item carries the reasons that raised it.
 */

export interface SalienceInput {
  id: string;
  label?: string;
  /** 0..1 how strong the current signal is (e.g. how weak/urgent the reading is). */
  severity?: number;
  /** -1..1; negative means the reading is getting worse. */
  trend?: number;
  /** 0..1 how much evidence supports the reading. */
  confidence?: number;
  /** Days since the last observation (recency). */
  lastObservedDays?: number;
  /** The candidate is tied to an active behavioural loop. */
  loopActive?: boolean;
  /** 0..1 stress in a related life domain. */
  lifeStress?: number;
  /** 0..1 readiness to practise (gentle, safe). */
  practiceReady?: number;
}

export interface SalienceScore {
  id: string;
  label?: string;
  score: number;
  reasons: string[];
}

export const SALIENCE_WEIGHTS = {
  severity: 0.3,
  decline: 0.18,
  uncertainty: 0.14,
  loop: 0.14,
  lifeStress: 0.1,
  recency: 0.06,
  readiness: 0.08,
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const round2 = (v: number) => Math.round(v * 100) / 100;

export function salienceScore(input: SalienceInput): SalienceScore {
  const severity = clamp01(input.severity ?? 0);
  const decline = clamp01(-(input.trend ?? 0));
  const uncertainty = clamp01(1 - (input.confidence ?? 0));
  const loop = input.loopActive ? 1 : 0;
  const lifeStress = clamp01(input.lifeStress ?? 0);
  const recency =
    typeof input.lastObservedDays === "number"
      ? clamp01(1 - input.lastObservedDays / 30)
      : 0;
  const readiness = clamp01(input.practiceReady ?? 0);

  const score =
    SALIENCE_WEIGHTS.severity * severity +
    SALIENCE_WEIGHTS.decline * decline +
    SALIENCE_WEIGHTS.uncertainty * uncertainty +
    SALIENCE_WEIGHTS.loop * loop +
    SALIENCE_WEIGHTS.lifeStress * lifeStress +
    SALIENCE_WEIGHTS.recency * recency +
    SALIENCE_WEIGHTS.readiness * readiness;

  const reasons: string[] = [];
  if (severity >= 0.6) reasons.push("high severity");
  if (decline >= 0.15) reasons.push("declining trend");
  if (uncertainty >= 0.5) reasons.push("low confidence — worth exploring");
  if (loop) reasons.push("active loop");
  if (lifeStress >= 0.5) reasons.push("life-domain stress");
  if (readiness >= 0.5) reasons.push("ready for practice");
  if (reasons.length === 0) reasons.push("weak signal");

  return { id: input.id, label: input.label, score: round2(clamp01(score)), reasons };
}

/** Rank candidates, highest first; ties broken by id for determinism. */
export function rankSalience(inputs: readonly SalienceInput[], limit = 3): SalienceScore[] {
  return inputs
    .map(salienceScore)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, Math.max(0, limit));
}
