/**
 * stateSpace.ts — the State Space Navigator (six axes).
 *
 * A phenomenological map of where the reader is *right now*: alertness,
 * self-awareness, emotional valence, cognitive clarity, openness and temporal
 * integration. Self-report check-ins only — this is description, not
 * measurement, and never a diagnosis.
 */

export type StateAxisId = "alertness" | "selfAwareness" | "valence" | "clarity" | "openness" | "temporal";

export interface StateAxisDefinition {
  id: StateAxisId;
  label: string;
  lowLabel: string;
  midLabel: string;
  highLabel: string;
  description: string;
}

export const STATE_AXES: StateAxisDefinition[] = [
  { id: "alertness", label: "Alertness", lowLabel: "Drowsy", midLabel: "Alert", highLabel: "Hyperalert", description: "The sleep–wake continuum." },
  { id: "selfAwareness", label: "Self-awareness", lowLabel: "Absent", midLabel: "Aware", highLabel: "Transparent", description: "Awareness of mental processes." },
  { id: "valence", label: "Emotional valence", lowLabel: "Distress", midLabel: "Neutral", highLabel: "Positive", description: "The felt tone of the moment." },
  { id: "clarity", label: "Cognitive clarity", lowLabel: "Clouded", midLabel: "Clear", highLabel: "Radiant", description: "Clarity and focus of mind." },
  { id: "openness", label: "Openness", lowLabel: "Defensive", midLabel: "Open", highLabel: "Receptive", description: "Receptivity to experience." },
  { id: "temporal", label: "Temporal integration", lowLabel: "Contracted", midLabel: "Present", highLabel: "Expanded flow", description: "How time is experienced." },
];

export type StateSpaceReadingInput = Partial<Record<StateAxisId, number>>;

export const DEFAULT_STATE_READING: Record<StateAxisId, number> = {
  alertness: 5,
  selfAwareness: 5,
  valence: 5,
  clarity: 5,
  openness: 5,
  temporal: 5,
};

export interface StateSpacePosition {
  axis: StateAxisId;
  label: string;
  value: number;
  normalized: number;
  descriptor: string;
}

function clampAxis(value: unknown, fallback = 5): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(10, Math.round(n * 2) / 2));
}

export function normalizeStateSpace(reading: StateSpaceReadingInput = {}): StateSpacePosition[] {
  return STATE_AXES.map((axis) => {
    const value = reading[axis.id] === undefined ? DEFAULT_STATE_READING[axis.id] : clampAxis(reading[axis.id]);
    const descriptor = value <= 3.5 ? axis.lowLabel : value >= 6.5 ? axis.highLabel : axis.midLabel;
    return { axis: axis.id, label: axis.label, value, normalized: value / 10, descriptor };
  });
}

export interface StateSpaceSummary {
  position: StateSpacePosition[];
  /** The axis furthest from the midpoint (most pronounced). */
  dominant: StateAxisId;
  dominantDescriptor: string;
  /** How centred the state is: 10 = all midpoints, 0 = all extremes. */
  balance: number;
  /** One-line description of the current state. */
  label: string;
}

export function stateSpaceSummary(reading: StateSpaceReadingInput = {}): StateSpaceSummary {
  const position = normalizeStateSpace(reading);
  const dominant = position.reduce((best, p) => (Math.abs(p.value - 5) > Math.abs(best.value - 5) ? p : best), position[0]);
  const deviation = position.reduce((sum, p) => sum + Math.abs(p.value - 5), 0) / position.length;
  const balance = Math.round((10 - deviation * 2) * 10) / 10;
  const label =
    deviation < 0.75
      ? "Centred and even"
      : `${dominant.label}: ${dominant.descriptor.toLowerCase()}`;
  return {
    position,
    dominant: dominant.axis,
    dominantDescriptor: dominant.descriptor,
    balance: Math.max(0, Math.min(10, balance)),
    label,
  };
}

export function stateReadingFromRow(row: {
  alertness?: number | null;
  self_awareness?: number | null;
  valence?: number | null;
  clarity?: number | null;
  openness?: number | null;
  temporal?: number | null;
}): Record<StateAxisId, number> {
  return {
    alertness: clampAxis(row.alertness),
    selfAwareness: clampAxis(row.self_awareness),
    valence: clampAxis(row.valence),
    clarity: clampAxis(row.clarity),
    openness: clampAxis(row.openness),
    temporal: clampAxis(row.temporal),
  };
}
