/**
 * multimodal.ts — fusing signals from different inputs, honestly.
 *
 * Adding voice or wearable data does not make the app more certain; it makes it
 * more *complex*, and complexity is where a wellness app starts to look like a
 * medical device it is not. So two rules hold here:
 *
 *   1. A physiological signal is *context*. It never becomes a measure of
 *      awareness or spiritual development.
 *   2. Missingness is a first-class result. If a modality was expected and did
 *      not arrive, the fused estimate says so rather than quietly averaging
 *      over what is left — because absence of a signal correlates with
 *      engagement, and ignoring it biases every number downstream.
 */

export type Modality = "text" | "voice" | "sensor";

export interface ModalObservation {
  modality: Modality;
  /** What is being estimated, e.g. "energy". */
  concept: string;
  value: number;
  at: string;
  /** 0–1, how much this modality is trusted for this concept. */
  weight: number;
}

export interface FusedEstimate {
  concept: string;
  /** Weighted mean of the observed values. */
  value: number;
  /** How much the sources disagree, folded into the uncertainty. */
  spread: number;
  /** Combined uncertainty: spread plus the cost of missing modalities. */
  uncertainty: number;
  /** Modalities that contributed. */
  present: Modality[];
  /** Expected modalities that did not arrive. */
  missing: Modality[];
  /** Number of contributing observations. */
  observations: number;
}

export const EXPECTED_MODALITIES: Modality[] = ["text", "voice", "sensor"];

/**
 * Fuse the observations for one concept.
 *
 * Missing modalities add uncertainty rather than being ignored: a claim built
 * from text alone is a *weaker* claim than one built from text and voice, and
 * the number should say so.
 */
export function fuse(
  observations: ModalObservation[],
  expected: Modality[] = EXPECTED_MODALITIES,
): FusedEstimate | null {
  const usable = observations.filter((o) => Number.isFinite(o.value) && o.weight > 0);
  if (usable.length === 0) return null;

  const totalWeight = usable.reduce((sum, o) => sum + o.weight, 0);
  const value = usable.reduce((sum, o) => sum + o.value * o.weight, 0) / totalWeight;

  const variance = usable.reduce((sum, o) => sum + o.weight * (o.value - value) ** 2, 0) / totalWeight;
  const spread = Math.sqrt(variance);

  const present = [...new Set(usable.map((o) => o.modality))];
  const missing = expected.filter((modality) => !present.includes(modality));
  // Each absent modality adds a fixed uncertainty penalty, because a fusion
  // that hides what is missing reads as more certain than it is.
  const uncertainty = round(clamp01(spread + missing.length * 0.15), 3);

  return {
    concept: usable[0].concept,
    value: round(value, 3),
    spread: round(spread, 3),
    uncertainty,
    present,
    missing,
    observations: usable.length,
  };
}

/**
 * Whether a modality is allowed to speak about a given concept.
 *
 * A sensor may inform energy or stress. It may not inform witnessing or a
 * spiritual band, and this returns false for those so the guard lives in code
 * rather than in a policy document.
 */
export function modalityCanSpeak(modality: Modality, concept: string): boolean {
  const forbiddenForSensor = new Set([
    "awareness", "witness", "spirit", "spirituality", "band", "v_level", "h_level",
  ]);
  if (modality === "sensor" && forbiddenForSensor.has(concept)) return false;
  return true;
}

/** Filter observations down to the ones allowed for their concept. */
export function permitted(observations: ModalObservation[]): ModalObservation[] {
  return observations.filter((o) => modalityCanSpeak(o.modality, o.concept));
}

/** A one-line reading of the fused estimate that names what is missing. */
export function fuseSummary(estimate: FusedEstimate | null): string {
  if (!estimate) return "Nothing has arrived for this yet.";
  const base = `${estimate.concept} reads ${estimate.value} from ${estimate.present.join(" and ")}`;
  const caution = estimate.missing.length > 0
    ? `, without ${estimate.missing.join(" or ")} — so this is a partial picture.`
    : ".";
  return `${base}${caution}`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}