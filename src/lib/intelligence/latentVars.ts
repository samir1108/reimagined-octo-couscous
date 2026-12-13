/**
 * latentVars.ts — underlying variables beneath the 12 dimensions (HISE Phase 4).
 *
 * The twelve primary dimensions (awareness, attention, emotion…) are what the
 * Twin measures directly. Underneath them sit tendencies a reader experiences
 * but no single belief names: rumination, curiosity, psychological
 * flexibility. This module derives those latent variables from the SAME Twin
 * beliefs — no new evidence, no new scoring system.
 *
 * Two kinds of honesty rules, same as frameworkMap:
 *   1. Direct reads are one belief, composites are plain averages of named
 *      beliefs — the `basis` is always the audit trail.
 *   2. Below the evidence floor the answer is null, never a guess dressed as
 *      a number. A latent variable built on two observations is a rumour.
 *
 * These are working proxies for reflection, derived from self-report and
 * behaviour evidence. They are not clinical constructs and must not be
 * presented as diagnoses.
 */

import { MIN_EVIDENCE } from "./signals";
import type { Twin } from "./twin";

export interface LatentReading {
  id: string;
  label: string;
  /** 0–1 estimate, or null when evidence is insufficient. */
  score: number | null;
  /** Twin concepts this reading derives from. */
  basis: string[];
  /** How to read it, including where the proxy is thin. */
  note: string;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function informedMean(twin: Twin, concept: string): number | null {
  const belief = twin.beliefs[concept];
  if (!belief || belief.estimate.observations < MIN_EVIDENCE) return null;
  return clamp01(belief.estimate.mean);
}

function informedSpread(twin: Twin, concept: string): number | null {
  const belief = twin.beliefs[concept];
  if (!belief || belief.estimate.observations < MIN_EVIDENCE) return null;
  return clamp01(belief.estimate.spread);
}

function direct(twin: Twin, id: string, label: string, concept: string, note: string): LatentReading {
  return { id, label, score: informedMean(twin, concept), basis: [concept], note };
}

function composite(
  twin: Twin,
  id: string,
  label: string,
  parts: Array<{ concept: string; invert?: boolean }>,
  note: string,
): LatentReading {
  const basis = parts.map((p) => p.concept);
  const values: number[] = [];
  for (const part of parts) {
    const value = informedMean(twin, part.concept);
    if (value === null) return { id, label, score: null, basis, note };
    values.push(part.invert ? 1 - value : value);
  }
  return { id, label, score: clamp01(values.reduce((s, v) => s + v, 0) / values.length), basis, note };
}

/**
 * The latent layer, derived from one Twin. Order is thematic, not ranking.
 */
export function latentView(twin: Twin): LatentReading[] {
  const readings: LatentReading[] = [
    direct(twin, "self_awareness", "Self-awareness", "awareness",
      "Noticing one's own experience while it happens — read directly from the awareness belief."),
    direct(twin, "experiential_avoidance", "Experiential avoidance", "avoidance",
      "Tendency to push away uncomfortable inner experience — read directly from the avoidance belief."),
    direct(twin, "subjective_energy", "Subjective energy", "energy",
      "Felt aliveness as reported and observed — the reader's own energy belief, not a physiological measure."),
    direct(twin, "social_connectedness", "Social connectedness", "relationship",
      "Felt quality of connection, proxied by the relationship belief."),
    direct(twin, "habit_consistency", "Habit consistency", "habits",
      "Follow-through over time, proxied by the habits belief (behaviour evidence)."),

    composite(twin, "rumination", "Rumination", [
      { concept: "thought" },
      { concept: "stress" },
    ], "Repetitive, sticky thinking under strain — proxied by thought load together with stress. High here means looping, however insightful it feels."),

    composite(twin, "psychological_flexibility", "Psychological flexibility", [
      { concept: "awareness" },
      { concept: "stress", invert: true },
    ], "Capacity to stay present without being run by the moment — awareness joined with low strain."),

    composite(twin, "cognitive_flexibility", "Cognitive flexibility", [
      { concept: "awareness" },
      { concept: "thought" },
    ], "Holding thoughts lightly while still thinking clearly — awareness alongside thought. A rough proxy; the two beliefs often travel together."),

    composite(twin, "curiosity", "Curiosity", [
      { concept: "awareness" },
      { concept: "practice_level" },
    ], "Orientation toward exploration, proxied by awareness joined with an established practice."),

  ];

  // Value–behaviour alignment is a GAP, not an average: purpose and behaviour
  // both high (or both low) read as aligned; one high and one low reads as
  // drift — which is exactly the signal worth surfacing.
  const purpose = informedMean(twin, "purpose");
  const behaviour = informedMean(twin, "behaviour");
  readings.push({
    id: "value_behaviour_alignment",
    label: "Value–behaviour alignment",
    score: purpose === null || behaviour === null ? null : clamp01(1 - Math.abs(purpose - behaviour)),
    basis: ["purpose", "behaviour"],
    note: "Living by one's stated direction — closeness of purpose clarity and behaviour evidence, not their height.",
  });

  // Recovery: low strain joined with steadiness (low spread) in energy.
  const stress = informedMean(twin, "stress");
  const energySpread = informedSpread(twin, "energy");
  readings.push({
    id: "recovery",
    label: "Recovery pattern",
    score:
      stress === null || energySpread === null
        ? null
        : clamp01(((1 - stress) + (1 - energySpread)) / 2),
    basis: ["stress", "energy"],
    note: "Bouncing back after activation — proxied by low strain joined with steady (low-spread) energy readings.",
  });

  return readings;
}
