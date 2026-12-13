/**
 * frameworkMap.ts — ancient maps × modern signals (HISE Phase 3).
 *
 * Chakras, koshas and gunas are lenses, not second scoring systems. This
 * module reads the SAME Twin beliefs every other surface reads and projects
 * them through each traditional framework, so a reader can see one human
 * state through several descriptions at once.
 *
 * The mapping is conceptual, not a scientific equivalence: no chakra score
 * here is a measurement of anything anatomical or clinical. Each reading
 * carries its `basis` (the measured concepts it derives from) so the
 * interpretation is always auditable, and it is `null` — never a guess —
 * until the underlying belief clears the evidence floor.
 */

import { MIN_EVIDENCE } from "./signals";
import type { Twin } from "./twin";

/** Printed wherever these views are shown. Not decoration — the claim limit. */
export const FRAMEWORK_DISCLAIMER =
  "Interpretive mapping of modern signals onto traditional frameworks — a lens for reflection, not a measurement.";

export interface FrameworkReading {
  id: string;
  label: string;
  /** 0–1 estimate, or null when the evidence floor is not met. */
  score: number | null;
  /** Twin concepts this reading derives from — the audit trail. */
  basis: string[];
  /** One-line interpretive note, honest about what the proxy is. */
  note: string;
}

export interface FrameworkView {
  /** Root → crown order, matching the traditional ascent. */
  chakras: FrameworkReading[];
  /** Outermost → innermost sheath. */
  koshas: FrameworkReading[];
  /** Relative tendencies; non-null scores sum to 1. */
  gunas: FrameworkReading[];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

/** A belief's mean once it has enough evidence to speak, else null. */
function informedMean(twin: Twin, concept: string): number | null {
  const belief = twin.beliefs[concept];
  if (!belief || belief.estimate.observations < MIN_EVIDENCE) return null;
  return clamp01(belief.estimate.mean);
}

function averageOf(twin: Twin, concepts: readonly string[]): number | null {
  const values: number[] = [];
  for (const concept of concepts) {
    const value = informedMean(twin, concept);
    if (value === null) return null;
    values.push(value);
  }
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function reading(
  twin: Twin,
  id: string,
  label: string,
  basis: readonly string[],
  note: string,
): FrameworkReading {
  return { id, label, score: averageOf(twin, basis), basis: [...basis], note };
}

/**
 * Project the Twin through the chakra map. Keys match the existing
 * ChakrasLayer UI (root…crown) so surfaces can consume these directly.
 */
export function chakraView(twin: Twin): FrameworkReading[] {
  return [
    reading(twin, "root", "Root · Mūlādhāra", ["body_awareness", "energy"],
      "Grounding and felt security, proxied by body steadiness and energy."),
    reading(twin, "sacral", "Sacral · Svādhiṣṭhāna", ["emotion"],
      "Emotional aliveness and expressive range, proxied by the emotion belief."),
    reading(twin, "solar", "Solar Plexus · Maṇipūra", ["purpose", "behaviour"],
      "Agency and direction, proxied by purpose clarity and follow-through."),
    reading(twin, "heart", "Heart · Anāhata", ["relationship"],
      "Connection capacity, proxied by the relationship belief."),
    reading(twin, "throat", "Throat · Viśuddha", ["thought"],
      "Expression of inner content. The least direct mapping here — thought is a proxy for articulation, not a measure of it."),
    reading(twin, "third_eye", "Third Eye · Ājñā", ["attention", "awareness"],
      "Sustained attention joined with knowing, proxied by attention and awareness."),
    reading(twin, "crown", "Crown · Sahasrāra", ["witness", "awareness"],
      "Contemplative depth, proxied by witnessing capacity and awareness. Self-reported depths only — never attainment."),
  ];
}

/** Project the Twin through the five-kosha map (outermost → innermost). */
export function koshaView(twin: Twin): FrameworkReading[] {
  return [
    reading(twin, "annamaya", "Annamaya · physical sheath", ["body_awareness"],
      "The lived body, proxied by body-awareness evidence."),
    reading(twin, "pranamaya", "Pranamaya · vitality sheath", ["energy"],
      "Felt energy and aliveness, proxied by the energy belief."),
    reading(twin, "manomaya", "Manomaya · mental sheath", ["thought", "emotion"],
      "Thinking and feeling together, proxied by thought and emotion."),
    reading(twin, "vijnanamaya", "Vijnanamaya · discernment sheath", ["awareness"],
      "Knowing what is happening while it happens, proxied by awareness."),
    reading(twin, "anandamaya", "Anandamaya · bliss sheath", ["witness"],
      "Deep contemplative rest, proxied by witnessing capacity. Reported experience only."),
  ];
}

/**
 * Project the Twin onto the three gunas as RELATIVE tendencies. Sattva rises
 * with awareness and falls with stress; rajas with energized thought; tamas
 * with low energy and drifting attention. Nulls when any input is uninformed.
 */
export function gunaView(twin: Twin): FrameworkReading[] {
  const awareness = informedMean(twin, "awareness");
  const stress = informedMean(twin, "stress");
  const energy = informedMean(twin, "energy");
  const thought = informedMean(twin, "thought");
  const attention = informedMean(twin, "attention");

  const basis = ["awareness", "stress", "energy", "thought", "attention"];
  const incomplete: FrameworkReading[] = [
    { id: "sattva", label: "Sattva · clarity", score: null, basis, note: "Relative tendency, not a quantity." },
    { id: "rajas", label: "Rajas · activation", score: null, basis, note: "Relative tendency, not a quantity." },
    { id: "tamas", label: "Tamas · inertia", score: null, basis, note: "Relative tendency, not a quantity." },
  ];
  if (awareness === null || stress === null || energy === null || thought === null || attention === null) {
    return incomplete;
  }

  const sattva = awareness * (1 - stress);
  const rajas = energy * thought;
  const tamas = (1 - energy) * (1 - attention);
  const total = sattva + rajas + tamas;
  if (total <= 0) return incomplete;

  const share = (raw: number) => clamp01(raw / total);
  return [
    { id: "sattva", label: "Sattva · clarity", score: share(sattva), basis, note: "Awareness without strain — relative tendency in this reading." },
    { id: "rajas", label: "Rajas · activation", score: share(rajas), basis, note: "Energized, striving thought — relative tendency in this reading." },
    { id: "tamas", label: "Tamas · inertia", score: share(tamas), basis, note: "Low energy with drifting attention — relative tendency in this reading." },
  ];
}

/** The full three-framework projection of one Twin. */
export function frameworkView(twin: Twin): FrameworkView {
  return {
    chakras: chakraView(twin),
    koshas: koshaView(twin),
    gunas: gunaView(twin),
  };
}
