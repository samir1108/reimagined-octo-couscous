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

/**
 * The original 11-band V-Level architecture (Band 0–10), shared with the
 * consciousness engine and the Band Guidebook. Bands 0–6 are the human
 * journey the product coaches; bands 7–10 are acknowledged, not trained.
 */
export const V_BANDS: VLevelBandInfo[] = [
  { band: 0, name: "The Sleeper", coreState: "I AM my thoughts.", blurb: "Reactive, victim mindset — life happens to you; patterns run unnoticed." },
  { band: 1, name: "The Questioner", coreState: "Maybe I'm NOT my thoughts.", blurb: "Frustration loop — something is seen, but it does not yet hold." },
  { band: 2, name: "The Observer", coreState: "I CAN be the observer.", blurb: "Sustainability — you can watch a reaction without being it." },
  { band: 3, name: "The Alchemist", coreState: "Pain is a teacher.", blurb: "Purge phase — old material comes up to be metabolised." },
  { band: 4, name: "The Navigator", coreState: "I can choose.", blurb: "Fear of freedom — the pause between trigger and action becomes a real choice." },
  { band: 5, name: "The Architect", coreState: "I create my reality.", blurb: "Final control struggle — the shift from controlling to co-creating." },
  { band: 6, name: "The Channel", coreState: "Life lives ME.", blurb: "Flow state maintenance — less doing, more allowing." },
  { band: 7, name: "The Rishi", coreState: "Turiya — 24/7 awareness.", blurb: "Pure being — peer-level presence, not teaching." },
  { band: 8, name: "The Jagadguru", coreState: "Universal compassion.", blurb: "Compassion without a centre; silent presence." },
  { band: 9, name: "The Avatar", coreState: "Cosmic consciousness.", blurb: "Acknowledged — beyond app scope." },
  { band: 10, name: "The Absolute", coreState: "Shunya — Only ONE exists.", blurb: "Acknowledged — beyond app scope." },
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
