/**
 * memory.ts — the four-layer memory architecture.
 *
 * The framework names four memory layers:
 *   session    — high fidelity, rapid decay
 *   short_term — patterns over weeks to months
 *   long_term  — significant insights across years, retained
 *   pattern    — recurring structures, abstract recognition
 */

export type MemoryLayerId = "session" | "short_term" | "long_term" | "pattern";

export interface MemoryLayerDefinition {
  id: MemoryLayerId;
  label: string;
  description: string;
  /** Half-life in days; null means retained (no decay). */
  halfLifeDays: number | null;
  retentionNote: string;
}

export const MEMORY_LAYERS: MemoryLayerDefinition[] = [
  {
    id: "session",
    label: "Session memory",
    description: "High-fidelity memory of the recent sitting; rapid decay.",
    halfLifeDays: 0.5,
    retentionNote: "Half-life about 12 hours",
  },
  {
    id: "short_term",
    label: "Short-term memory",
    description: "Patterns over weeks to months; where recent themes live.",
    halfLifeDays: 30,
    retentionNote: "Half-life about 30 days",
  },
  {
    id: "long_term",
    label: "Long-term memory",
    description: "Significant insights and turning points across years; retained.",
    halfLifeDays: null,
    retentionNote: "Retained — no decay",
  },
  {
    id: "pattern",
    label: "Pattern memory",
    description: "Recurring structures and abstractions across events.",
    halfLifeDays: null,
    retentionNote: "Retained — recurring structures",
  },
];

const layerById = new Map<MemoryLayerId, MemoryLayerDefinition>(MEMORY_LAYERS.map((l) => [l.id, l]));
export function getMemoryLayer(id: MemoryLayerId | string): MemoryLayerDefinition | undefined {
  return layerById.get(id as MemoryLayerId);
}

/** Retention in 0..1 after `ageDays`. Retained layers never decay. */
export function memoryRetention(layer: MemoryLayerId, ageDays: number): number {
  const def = layerById.get(layer);
  if (!def) return 0;
  if (def.halfLifeDays === null) return 1;
  const age = Number.isFinite(Number(ageDays)) ? Math.max(0, Number(ageDays)) : 0;
  return Math.round(Math.pow(0.5, age / def.halfLifeDays) * 1000) / 1000;
}

export type MemoryKind = "sensation" | "event" | "insight" | "pattern" | "reflection";

export interface MemorySignal {
  /** 1–10 felt importance of the moment. */
  salience: number;
  kind?: MemoryKind;
}

/** Which layer a new signal belongs in. Deterministic and explainable. */
export function classifyMemoryLayer(signal: MemorySignal): MemoryLayerId {
  const salience = Math.max(1, Math.min(10, Number(signal.salience) || 1));
  switch (signal.kind) {
    case "pattern":
      return "pattern";
    case "sensation":
      return "session";
    case "insight":
      return salience >= 5 ? "long_term" : salience >= 3 ? "short_term" : "session";
    default:
      break;
  }
  if (salience >= 7) return "long_term";
  if (salience >= 4) return "short_term";
  return "session";
}

export interface MemoryEvent {
  layer: MemoryLayerId;
  ageDays: number;
  salience?: number;
}

export interface MemoryLayerSummary {
  id: MemoryLayerId;
  label: string;
  count: number;
  /** Mean retention across events in this layer (0..1). */
  meanRetention: number;
}

export function memoryArchitectureSummary(events: MemoryEvent[]): MemoryLayerSummary[] {
  return MEMORY_LAYERS.map((layer) => {
    const mine = events.filter((e) => e.layer === layer.id);
    const mean =
      mine.length > 0 ? mine.reduce((sum, e) => sum + memoryRetention(layer.id, e.ageDays), 0) / mine.length : 0;
    return { id: layer.id, label: layer.label, count: mine.length, meanRetention: Math.round(mean * 100) / 100 };
  });
}

export const MEMORY_ARCHITECTURE_NOTE =
  "Layers are a way of organising attention, not a claim about where memories are stored in the brain.";
