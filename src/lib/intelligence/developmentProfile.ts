/**
 * developmentProfile.ts — the Living Human Model's summary (Phase 2).
 *
 * One human's Twin has many beliefs; the profile turns the informed ones into
 * the three headline coordinates the rest of the system reasons about:
 *
 *   band              — 0..10 (the Band Guidebook scale), from the whole Twin
 *   observationLevel  — 1..7 (the Observation Ladder), from attention/awareness/witness
 *   selfInquiryLevel  — 1..7, from awareness/thought/knowledge
 *
 * Every coordinate is derived from evidence (observations ≥ MIN_EVIDENCE),
 * carries the concepts it came from, and is null until it knows. It says what
 * it is: an estimate from the reader's own evidence, not a clinical measure.
 */

import { MIN_EVIDENCE } from "./signals";
import type { Twin } from "./twin";
import { OBSERVATION_LADDER } from "@/data/observationLadder";
import { BAND_GUIDEBOOK } from "@/data/bandGuidebook";

export const DEVELOPMENT_PROFILE_NOTE =
  "Estimated from your Twin's evidence — a lens for reflection, not a clinical measure.";

export interface LevelReading {
  level: number;
  title: string;
  score: number;
  basis: string[];
}

export interface DevelopmentProfile {
  /** 0..10 Band Guidebook coordinate, or null below the evidence floor. */
  band: { band: number; title: string; score: number; basis: string[] } | null;
  observationLevel: LevelReading | null;
  selfInquiryLevel: LevelReading | null;
  /** 0..1 — how much of the profile the Twin can actually support. */
  confidence: number;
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

function average(twin: Twin, concepts: Array<{ concept: string; invert?: boolean }>): { score: number; basis: string[] } | null {
  const values: number[] = [];
  const basis: string[] = [];
  for (const { concept, invert } of concepts) {
    const value = informedMean(twin, concept);
    if (value === null) continue;
    values.push(invert ? 1 - value : value);
    basis.push(concept);
  }
  if (values.length === 0) return null;
  return { score: values.reduce((sum, v) => sum + v, 0) / values.length, basis };
}

function levelFor(score: number): { level: number; title: string } {
  const size = OBSERVATION_LADDER.length;
  const level = Math.max(1, Math.min(size, Math.ceil(score * size)));
  const entry = OBSERVATION_LADDER[level - 1];
  return { level, title: entry?.title ?? `Level ${level}` };
}

export function developmentProfile(twin: Twin | null | undefined): DevelopmentProfile {
  if (!twin) {
    return {
      band: null,
      observationLevel: null,
      selfInquiryLevel: null,
      confidence: 0,
      note: DEVELOPMENT_PROFILE_NOTE,
    };
  }

  const observation = average(twin, [
    { concept: "attention" },
    { concept: "awareness" },
    { concept: "witness" },
  ]);
  const inquiry = average(twin, [
    { concept: "awareness" },
    { concept: "thought" },
    { concept: "knowledge" },
  ]);
  const band = average(twin, [
    { concept: "awareness" },
    { concept: "witness" },
    { concept: "attention" },
    { concept: "purpose" },
    { concept: "relationship" },
    { concept: "integration" },
    { concept: "emotion" },
    { concept: "stress", invert: true },
  ]);

  const informedConcepts = Object.values(twin.beliefs).filter(
    (b) => b.estimate.observations >= MIN_EVIDENCE,
  ).length;
  const confidence = Math.min(1, informedConcepts / 6);

  let bandReading: DevelopmentProfile["band"] = null;
  if (band && band.basis.length >= 2) {
    const value = Math.max(0, Math.min(10, Math.round(band.score * 10)));
    const guide = BAND_GUIDEBOOK.find((g) => g.band === value);
    bandReading = { band: value, title: guide?.title ?? `Band ${value}`, score: band.score, basis: band.basis };
  }

  const observationLevel: LevelReading | null = observation
    ? { ...levelFor(observation.score), score: observation.score, basis: observation.basis }
    : null;
  const selfInquiryLevel: LevelReading | null = inquiry
    ? { ...levelFor(inquiry.score), score: inquiry.score, basis: inquiry.basis }
    : null;

  return { band: bandReading, observationLevel, selfInquiryLevel, confidence, note: DEVELOPMENT_PROFILE_NOTE };
}

/** One-line rendering for logs / previews. */
export function describeDevelopmentProfile(profile: DevelopmentProfile): string {
  const band = profile.band ? `band ${profile.band.band} (${profile.band.title})` : "band —";
  const obs = profile.observationLevel ? `observation L${profile.observationLevel.level}` : "observation —";
  const inq = profile.selfInquiryLevel ? `self-inquiry L${profile.selfInquiryLevel.level}` : "self-inquiry —";
  return `${band} · ${obs} · ${inq} · confidence ${profile.confidence.toFixed(2)}`;
}
