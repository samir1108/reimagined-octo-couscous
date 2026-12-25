/**
 * consciousnessMap.ts — the 15-dimension Consciousness Map.
 *
 * The framework defines fifteen dimensions of analysis. Some are modeled in
 * the app today (V-Level, H-Breadth + H-12 capacities, life domains, the
 * three-brained 100-dimension model); others are not yet stateful. This
 * builder returns all fifteen, each with its honest status:
 *
 *   measured     — read from evidence-backed model dimensions
 *   self_report  — what the reader reported
 *   inferred     — a synthesis, never presented as a measurement
 *   not_yet      — the dimension is defined but has no model behind it yet
 */

import { capacitiesAverage, type CapacityReading } from "./capacities";
import type { VLevelReading } from "./vLevel21";

export type MapStatus = "measured" | "self_report" | "inferred" | "not_yet";

export interface ConsciousnessDimensionMeta {
  id: string;
  index: number;
  label: string;
  area: string;
  description: string;
}

export const CONSCIOUSNESS_DIMENSIONS: ConsciousnessDimensionMeta[] = [
  { id: "vertical", index: 1, label: "Vertical (V-21)", area: "Vertical", description: "Depth of consciousness development across 21 stages in 7 bands (preceded by 0.1–0.3)." },
  { id: "horizontal", index: 2, label: "Horizontal (H-12 + breadth)", area: "Horizontal", description: "Twelve capacities for conscious living plus breadth across eight horizontal domains." },
  { id: "life_domains", index: 3, label: "Life Domains (9)", area: "Life", description: "Where consciousness lands: Work, Relationships, Health, Creativity, Finances, Personal Growth, Family, Social, Spiritual." },
  { id: "chakra", index: 4, label: "Chakra (7)", area: "Subtle body", description: "Seven centres and their characteristic themes and dreams." },
  { id: "koshas", index: 5, label: "Koshas (5)", area: "Subtle body", description: "Annamaya, Pranamaya, Manomaya, Vijnanamaya, Anandamaya sheaths." },
  { id: "loops", index: 6, label: "Loops (7 core)", area: "Patterns", description: "Seven core loops with their core fears, plus the loop library." },
  { id: "time", index: 7, label: "Time-based", area: "Temporal", description: "Circadian, lunar and seasonal rhythm." },
  { id: "gunas", index: 8, label: "Gunas (3)", area: "Nature", description: "Sattva, Rajas, Tamas — the qualities of nature." },
  { id: "pranas", index: 9, label: "Pranas (5)", area: "Energy", description: "Five vayus: Prana, Apana, Samana, Udana, Vyana." },
  { id: "samskaras", index: 10, label: "Samskaras", area: "Patterns", description: "Stored imprints and recurring patterns." },
  { id: "timeline", index: 11, label: "Timeline", area: "Temporal", description: "Life stage and development arc." },
  { id: "emotions", index: 12, label: "Emotions", area: "Affect", description: "Emotional spectrum and range." },
  { id: "archetypes", index: 13, label: "Archetypes", area: "Identity", description: "Jungian and tradition archetypes." },
  { id: "frequency", index: 14, label: "Frequency", area: "Energy", description: "Sound/frequency resonance layer." },
  { id: "integration", index: 15, label: "Integration Index", area: "Synthesis", description: "How well all dimensions are integrated into one life." },
];

export interface ConsciousnessMapDimension extends ConsciousnessDimensionMeta {
  value: string | null;
  status: MapStatus;
  note: string;
}

export interface ConsciousnessMapInput {
  vLevel?: VLevelReading | null;
  /** H-Breadth overall 0..1 (from hLevel state). */
  hOverall?: number | null;
  capacities?: CapacityReading[] | null;
  lifeDomains?: Array<{ id: string; label: string; count?: number }> | null;
  chakra?: string | null;
  kosha?: string | null;
  loops?: { active?: number | null; core?: string | null } | null;
  /** Device lane summary (e.g. "Device lane: HRV 60ms · RHR 52bpm"). */
  sensorNote?: string | null;
  time?: string | null;
  gunas?: { sattva: number; rajas: number; tamas: number } | null;
  pranas?: string | null;
  samskaras?: number | null;
  timeline?: string | null;
  emotions?: { dominant?: string | null; range?: number | null } | null;
  archetypes?: string[] | null;
  frequency?: number | null;
  integrationIndex?: number | null;
}

function dim(
  id: string,
  value: string | null,
  status: MapStatus,
  note: string,
): ConsciousnessMapDimension {
  const meta = CONSCIOUSNESS_DIMENSIONS.find((d) => d.id === id)!;
  return { ...meta, value, status, note };
}

export function buildConsciousnessMap(input: ConsciousnessMapInput = {}): ConsciousnessMapDimension[] {
  const capacities = input.capacities ?? null;
  const capAvg = capacities ? capacitiesAverage(capacities) : null;
  const measuredCaps = capacities ? capacities.filter((c) => c.score !== null).length : 0;
  const hBreadth = typeof input.hOverall === "number" ? Math.round(input.hOverall * 100) : null;

  return [
    dim(
      "vertical",
      input.vLevel ? `${input.vLevel.label} · ${input.vLevel.name}` : null,
      input.vLevel ? "inferred" : "not_yet",
      input.vLevel
        ? `${input.vLevel.bandName} — ${input.vLevel.bandTagline}. Synthesis of evidence, not a measurement.`
        : "No V-Level reading yet — a few sittings give the Twin evidence to place you on the 21-stage scale.",
    ),
    dim(
      "horizontal",
      capAvg !== null || hBreadth !== null
        ? [
            hBreadth !== null ? `Breadth ${hBreadth}%` : null,
            capAvg !== null ? `Capacities ${capAvg}/10 (${measuredCaps}/12 measured)` : null,
          ]
            .filter(Boolean)
            .join(" · ")
        : null,
      capAvg !== null ? "measured" : hBreadth !== null ? "inferred" : "not_yet",
      "H-12 capacities are read from mapped dimensions of the 100-dimension Living Human Model; breadth counts the eight horizontal domains in practice." +
        (input.sensorNote ? ` ${input.sensorNote}` : ""),
    ),
    dim(
      "life_domains",
      input.lifeDomains && input.lifeDomains.length > 0
        ? `${input.lifeDomains.length} life domains in play`
        : "9 domains available",
      input.lifeDomains && input.lifeDomains.length > 0 ? "self_report" : "not_yet",
      "Work, Relationships, Health, Creativity, Finances, Personal Growth, Family, Social, Spiritual — filterable in the Session Universe.",
    ),
    dim(
      "chakra",
      input.chakra ?? null,
      input.chakra ? "self_report" : "not_yet",
      input.chakra
        ? "Reader-reported chakra focus."
        : "Seven-chakra model is defined in the framework; per-user chakra state is not yet recorded (loops carry a related_chakra).",
    ),
    dim(
      "koshas",
      input.kosha ?? null,
      input.kosha ? "self_report" : "not_yet",
      input.kosha ? "Reader-reported kosha." : "Five koshas are defined; the Kosha Scanner exists as an assessment, not yet a per-user state.",
    ),
    dim(
      "loops",
      input.loops && (input.loops.active ?? null) !== null
        ? `${input.loops.active} active${input.loops.core ? ` · ${input.loops.core}` : ""}`
        : null,
      input.loops && (input.loops.active ?? null) !== null ? "inferred" : "not_yet",
      input.loops && (input.loops.active ?? null) !== null
        ? "Core loops inferred from the loop tags on your sittings."
        : "Seven core loops (Origin, Worth, Safety, Power, Connection, Identity, Compulsion) are defined; per-user loop state is not yet persisted.",
    ),
    dim(
      "time",
      input.time ?? null,
      input.time ? "self_report" : "not_yet",
      input.time ? "Current temporal context." : "Circadian gate is live in session timing; lunar/seasonal layers are defined, not yet tracked.",
    ),
    dim(
      "gunas",
      input.gunas
        ? `Sattva ${Math.round(input.gunas.sattva * 100)}% · Rajas ${Math.round(input.gunas.rajas * 100)}% · Tamas ${Math.round(input.gunas.tamas * 100)}%`
        : null,
      input.gunas ? "self_report" : "not_yet",
      input.gunas ? "Reader-reported guna balance." : "Three gunas are defined in the framework; no guna model is wired yet.",
    ),
    dim(
      "pranas",
      input.pranas ?? null,
      input.pranas ? "self_report" : "not_yet",
      input.pranas ? "Reader-reported prana pattern." : "Five vayus are defined; prana is coached in programs, not yet tracked as a dimension.",
    ),
    dim(
      "samskaras",
      typeof input.samskaras === "number" ? `${input.samskaras} recurring imprints` : null,
      typeof input.samskaras === "number" ? "inferred" : "not_yet",
      "Stored imprints are approximated by the loop library and journal patterns; a first-class samskara model is not built yet.",
    ),
    dim(
      "timeline",
      input.timeline ?? null,
      input.timeline ? "self_report" : "not_yet",
      input.timeline ? "Reader life stage." : "Life timeline exists in the journal (/app/journal/timeline); stage summarisation is not yet part of the model.",
    ),
    dim(
      "emotions",
      input.emotions && (input.emotions.dominant || input.emotions.range != null)
        ? [input.emotions.dominant, input.emotions.range != null ? `range ${input.emotions.range}/10` : null]
            .filter(Boolean)
            .join(" · ")
        : null,
      input.emotions ? "self_report" : "not_yet",
      "Emotion spectrum is captured in sittings and the Journal emotional landscape; not yet a single model reading.",
    ),
    dim(
      "archetypes",
      input.archetypes && input.archetypes.length > 0 ? input.archetypes.join(", ") : null,
      input.archetypes && input.archetypes.length > 0 ? "self_report" : "not_yet",
      "Archetype data exists in onboarding; it is not yet wired into the Living Human Model.",
    ),
    dim(
      "frequency",
      typeof input.frequency === "number" ? `${input.frequency} Hz` : null,
      typeof input.frequency === "number" ? "self_report" : "not_yet",
      "Sound/frequency is used in contemplation practices; a personal frequency layer is not built.",
    ),
    dim(
      "integration",
      typeof input.integrationIndex === "number" ? `${input.integrationIndex}/10` : null,
      typeof input.integrationIndex === "number" ? "inferred" : "not_yet",
      "Integration Index is a synthesis across V, H, life domains and outcomes; not yet computed into one number.",
    ),
  ];
}

export function mapStatusCounts(map: ConsciousnessMapDimension[]): Record<MapStatus, number> {
  const counts: Record<MapStatus, number> = { measured: 0, self_report: 0, inferred: 0, not_yet: 0 };
  for (const d of map) counts[d.status] += 1;
  return counts;
}

export const MAP_STATUS_LABEL: Record<MapStatus, string> = {
  measured: "Measured",
  self_report: "Self-report",
  inferred: "Inferred",
  not_yet: "Not yet modelled",
};
