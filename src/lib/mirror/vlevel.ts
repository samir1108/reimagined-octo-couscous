/**
 * vlevel.ts — the Vertical axis of the Mirror.
 *
 * The value itself is never computed here. The existing consciousness engine
 * owns V-Level; this module only reads it, wraps it in honest uncertainty, and
 * describes what the next step of development looks like.
 *
 * The eleven band names are product vocabulary (illustrative developmental
 * orientations), not scientific stages. The existing engine's band number is
 * authoritative.
 */
import { bandPosterior, readVLevelChange } from "@/lib/intelligence/vlevelRecord";
import type { EvidenceRef, MicroLevel, VLevelBandInfo, VLevelReading } from "./types";
import { clamp01 } from "./types";

export const V_BANDS: VLevelBandInfo[] = [
  { band: 0, name: "Unconscious Reactivity", coreState: "I am my reactions.", blurb: "Life happens to you; patterns run unnoticed." },
  { band: 1, name: "Survival", coreState: "I must get through this.", blurb: "Safety and stability take most of the attention." },
  { band: 2, name: "Identification", coreState: "I am my story.", blurb: "Thoughts and roles feel like who you are." },
  { band: 3, name: "Emotional Awareness", coreState: "I notice what I feel.", blurb: "Feelings become visible instead of automatic." },
  { band: 4, name: "Self-Observation", coreState: "I can watch myself.", blurb: "You begin to see the pattern while it runs." },
  { band: 5, name: "Self-Regulation", coreState: "I can choose my response.", blurb: "A pause appears between trigger and action." },
  { band: 6, name: "Inner Inquiry", coreState: "I ask who is reacting.", blurb: "You question the beliefs behind the pattern." },
  { band: 7, name: "Integration", coreState: "All of me is included.", blurb: "The inner work begins to show up in daily life." },
  { band: 8, name: "Compassionate Awareness", coreState: "I hold it all kindly.", blurb: "Understanding softens into compassion." },
  { band: 9, name: "Deep Witnessing", coreState: "I am the seeing itself.", blurb: "Stability in pure observation, beyond reaction." },
  { band: 10, name: "Transpersonal Awareness", coreState: "Awareness is not mine alone.", blurb: "Identity relaxes into something wider." },
];

export function bandInfo(band: number): VLevelBandInfo {
  return V_BANDS[Math.max(0, Math.min(V_BANDS.length - 1, Math.floor(band)))];
}

export function microLevelOf(value: number): MicroLevel {
  const frac = value - Math.floor(value);
  if (frac < 0.34) return "entering";
  if (frac < 0.67) return "deepening";
  return "mastery";
}

export const MICRO_LABEL: Record<MicroLevel, string> = {
  entering: "Entering",
  deepening: "Deepening",
  mastery: "Mastery",
};

/** First real opportunity available from where the reader stands. */
export function nextOpportunity(band: number, micro: MicroLevel): string {
  const info = bandInfo(band);
  if (band >= 10) {
    return "Stay with what you are — let awareness move through daily life without needing to name it.";
  }
  if (micro === "entering") {
    return `${info.name} is just opening. Keep one daily sitting and notice one reaction before you act on it.`;
  }
  if (micro === "deepening") {
    return `You are deepening ${info.name}. Watch for the moment a reaction becomes a choice — that pause is the practice.`;
  }
  return `You have settled into ${info.name}. The next band opens when this becomes ordinary, not extraordinary.`;
}

export interface VLevelInput {
  profile?: any;
  plan?: any;
  history?: Array<{ value: number; band: number; created_at?: string | null }>;
  sessions?: any[];
  journals?: any[];
  now?: Date;
}

export function buildVLevel(input: VLevelInput): VLevelReading {
  const profile = input.profile || {};
  const plan = input.plan || {};
  const history = (input.history || [])
    .filter((h) => Number.isFinite(Number(h.value)))
    .map((h) => ({ value: Number(h.value), band: Number(h.band) || Math.floor(Number(h.value)), created_at: h.created_at || null }));

  const value = Number(
    plan.vLevel ?? profile.v_level_current ?? profile.overall_band ?? 0,
  );
  const band = Math.max(0, Math.min(10, Math.floor(Number(plan.band ?? profile.overall_band ?? value))));
  const micro = microLevelOf(value);
  const info = bandInfo(band);

  const sessions = input.sessions || [];
  const journals = input.journals || [];
  const observations = Math.max(history.length, 0);

  // Confidence: V-Level is built from repeated observations. A single
  // foundation reading is real but not yet a trend.
  const evidenceCount =
    observations || (profile.last_assessed_at ? 1 : 0);
  const confidence = Math.round(
    clamp01(evidenceCount === 0 ? 0 : 0.35 + Math.min(evidenceCount, 6) * 0.1) * 100,
  ) / 100;

  const change = history.length >= 2
    ? readVLevelChange(history.map((h) => ({ value: h.value })))
    : { direction: "flat" as const, delta: 0, observations: 0, noise: 0, meaningful: false };

  const stability = history.length >= 2
    ? Math.round(clamp01(1 - Math.min(1, change.noise * 6)) * 100) / 100
    : Math.round(clamp01(0.3 + sessions.length * 0.02) * 100) / 100;

  const posteriorRaw = bandPosterior(value, Math.max(0.15, change.noise || 0.25));
  const posterior = Object.entries(posteriorRaw)
    .map(([b, p]) => ({ band: Number(b), probability: Number(p) }))
    .filter((p) => p.probability > 0.08)
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 3);

  const supportingEvidence: EvidenceRef[] = [];
  if (profile.last_assessed_at) {
    supportingEvidence.push({
      id: "profile-assessment",
      source: "onboarding",
      label: "Foundation reading",
      at: profile.last_assessed_at,
    });
  }
  for (const h of history.slice(-4)) {
    supportingEvidence.push({
      id: `vlevel-${h.created_at ?? h.value}`,
      source: "vlevel-history",
      label: `V-Level reading ${h.value.toFixed(2)}`,
      at: h.created_at,
    });
  }
  for (const s of sessions.slice(-3)) {
    supportingEvidence.push({
      id: String(s.id ?? s.session_date ?? "session"),
      source: "session",
      label: s.title || s.session_type || "A sitting",
      at: s.session_date || s.created_at || null,
    });
  }
  for (const j of journals.slice(-2)) {
    supportingEvidence.push({
      id: String(j.id ?? j.created_at ?? "journal"),
      source: "journal",
      label: j.title ? `Journal — ${j.title}` : "Journal entry",
      at: j.created_at || null,
    });
  }

  return {
    value,
    band,
    microLevel: micro,
    bandName: info.name,
    bandCoreState: info.coreState,
    bandBlurb: info.blurb,
    confidence,
    observations: Math.max(observations, sessions.length),
    stability,
    change: {
      direction: change.direction,
      delta: change.delta,
      meaningful: change.meaningful,
      observations: change.observations,
    },
    nextOpportunity: nextOpportunity(band, micro),
    posterior,
    supportingEvidence,
    history: history.map((h) => ({
      at: h.created_at || "",
      value: h.value,
      band: h.band,
    })),
  };
}
