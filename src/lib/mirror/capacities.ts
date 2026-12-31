/**
 * capacities.ts — the Horizontal axis (H-Level).
 *
 * The twelve capacities are the product's developmental vocabulary. They are
 * NOT invented here: each one reads from an existing measured construct
 * (`h_capacities` written by the consciousness engine, or a psyche construct).
 * Where no construct exists, the capacity is returned as `unknown` — we would
 * rather say "not enough evidence" than draw a confident zero.
 */
import type { CapacityReading } from "./types";

interface CapacityDef {
  key: string;
  label: string;
  sourceKeys: string[];
  /** Optional psyche path fallback, read only when h_capacities is empty. */
  psychePath?: string[];
  blurb: string;
  relatedTab: string;
}

export const CAPACITY_DEFS: CapacityDef[] = [
  { key: "presence", label: "Presence", sourceKeys: ["presence"], blurb: "How fully you are here, right now.", relatedTab: "witness" },
  { key: "observation", label: "Observation", sourceKeys: ["awareness"], blurb: "Watching yourself without losing yourself.", relatedTab: "witness" },
  { key: "attention", label: "Attention", sourceKeys: ["stillness"], blurb: "Where your mind rests when it is not pulled.", relatedTab: "witness" },
  { key: "emotional-mastery", label: "Emotional Mastery", sourceKeys: ["equanimity"], blurb: "Feeling fully without being carried away.", relatedTab: "emotional" },
  { key: "self-inquiry", label: "Self-Inquiry", sourceKeys: ["inquiry"], blurb: "Asking 'who am I?' honestly.", relatedTab: "psyche" },
  { key: "release", label: "Release Capacity", sourceKeys: ["humility"], blurb: "Letting go of what you are holding.", relatedTab: "chakras" },
  { key: "connection", label: "Connection", sourceKeys: ["compassion", "generosity"], blurb: "Being with others — and with life — openly.", relatedTab: "domains" },
  { key: "purpose", label: "Purpose Alignment", sourceKeys: ["dedication"], blurb: "Living from what matters to you.", relatedTab: "domains" },
  { key: "embodiment", label: "Embodiment", sourceKeys: [], psychePath: ["somatic_map", "body_awareness_score"], blurb: "Feeling at home in the body.", relatedTab: "somatic" },
  { key: "resilience", label: "Resilience", sourceKeys: ["courage", "patience"], blurb: "Returning to centre after a knock.", relatedTab: "patterns" },
  { key: "compassion", label: "Compassion", sourceKeys: ["compassion"], blurb: "The softness that remains when you see clearly.", relatedTab: "archetypes" },
  { key: "wisdom", label: "Wisdom", sourceKeys: ["wisdom"], blurb: "Knowing what is most true here.", relatedTab: "insights" },
];

function readPath(source: any, path: string[]): unknown {
  return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), source);
}

function toScore(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  // Existing h_capacities live on 0–10. A value above 10 is treated as 0–100.
  const normalized = n > 10 ? n : n * 10;
  return Math.max(0, Math.min(100, Math.round(normalized)));
}

function stateOf(score: number | null): CapacityReading["state"] {
  if (score === null) return "unknown";
  if (score >= 70) return "strong";
  if (score >= 45) return "steady";
  return "developing";
}

export function buildCapacities(input: { profile?: any; psycheData?: any; sessions?: any[]; journals?: any[] }): CapacityReading[] {
  const hCaps = (input.profile?.h_capacities || {}) as Record<string, unknown>;
  const observationCount = (input.sessions?.length || 0) + (input.journals?.length || 0);

  return CAPACITY_DEFS.map((def) => {
    const direct = def.sourceKeys
      .map((key) => toScore(hCaps[key]))
      .filter((v): v is number => v !== null);

    let score: number | null = direct.length
      ? Math.round(direct.reduce((a, b) => a + b, 0) / direct.length)
      : null;

    if (score === null && def.psychePath) {
      score = toScore(readPath(input.psycheData, def.psychePath));
    }

    const found = score !== null ? Math.max(1, direct.length) : 0;
    const confidence = score === null
      ? 0
      : Math.round(Math.min(0.9, 0.45 + Math.min(observationCount, 6) * 0.05) * 100) / 100;

    return {
      key: def.key,
      label: def.label,
      score,
      state: stateOf(score),
      confidence,
      evidenceCount: found,
      sourceKeys: def.sourceKeys,
      blurb: def.blurb,
      relatedTab: def.relatedTab,
      trend: "unknown",
    };
  });
}

export function extremes(capacities: CapacityReading[]): {
  top: CapacityReading | null;
  weakest: CapacityReading | null;
} {
  const known = capacities.filter((c) => c.score !== null);
  if (known.length === 0) return { top: null, weakest: null };
  const sorted = [...known].sort((a, b) => (b.score as number) - (a.score as number));
  return { top: sorted[0], weakest: sorted[sorted.length - 1] };
}
