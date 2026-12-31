/**
 * psyche.ts — the deeper layers of the Mirror.
 *
 * Reads the existing `user_psyche_profile` (beliefs, archetypes, shadow,
 * defences, values, inner voices, cognitive patterns, somatic map, purpose)
 * plus the engine's chakra/dimension readings. Everything here is a *reading of
 * what already exists* — no new scores are invented, and a missing value stays
 * `null` rather than becoming a confident zero.
 */
import type {
  Certainty,
  ChakraReading,
  MindReading,
  PurposeReading,
  ShadowReading,
  SomaticReading,
} from "./types";

/* ── scale helpers ───────────────────────────────────────────────── */

/** 0–1 proportion → 0–100. */
function pct01(raw: unknown): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(Math.max(0, Math.min(1, n)) * 100);
}

/** 0–10 score → 0–100. */
function pct10(raw: unknown): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(Math.max(0, Math.min(10, n)) * 10);
}

function asStrings(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        return String(o.label ?? o.name ?? o.value ?? o.text ?? o.pattern ?? o.need ?? "");
      }
      return "";
    })
    .filter((s) => s.trim().length > 0);
}

/* ── mind ────────────────────────────────────────────────────────── */

export const CHITTA_VRITTI: Record<string, { name: string; description: string }> = {
  kshipta: { name: "Scattered", description: "Restless — the mind jumps from thought to thought." },
  mudha: { name: "Dull", description: "Heavy or foggy — resistant to engagement." },
  vikshipta: { name: "Oscillating", description: "Alternating between clarity and distraction." },
  ekagra: { name: "Focused", description: "Able to hold single-pointed attention with ease." },
  niruddha: { name: "Mastered", description: "Still and transparent — a clear mirror of awareness." },
};

export function buildMindReading(profile: any, psycheData: any, dimensions?: any): MindReading {
  const chittaKey = profile?.chitta_vritti ? String(profile.chitta_vritti) : null;
  const chittaDef = chittaKey ? CHITTA_VRITTI[chittaKey] : undefined;
  const chittaVritti = chittaKey && chittaDef
    ? { key: chittaKey, name: chittaDef.name, description: chittaDef.description, certainty: "observed" as Certainty }
    : null;

  const cognitive = psycheData?.cognitive_patterns || {};
  const voices = psycheData?.inner_voices || {};

  const innerVoices: MindReading["innerVoices"] = [];
  const addVoice = (
    key: string,
    label: string,
    rawStrength: unknown,
    detail: string,
  ) => {
    const s = Number(rawStrength);
    innerVoices.push({
      key,
      label,
      strength: Number.isFinite(s) && s > 0 ? Math.min(10, s) : null,
      detail,
      confidence: Number.isFinite(s) && s > 0 ? 0.5 : 0.2,
    });
  };
  addVoice(
    "inner-critic",
    "Inner Critic",
    voices.inner_critic?.strength,
    voices.inner_critic?.common_messages?.[0]
      ? `"${voices.inner_critic.common_messages[0]}"`
      : "Not yet detected.",
  );
  addVoice(
    "saboteur",
    "Saboteur",
    voices.saboteur?.strength,
    voices.saboteur?.patterns?.[0] || "Patterns still emerging.",
  );
  addVoice(
    "wise-self",
    "Wise Self",
    voices.wise_self?.access_frequency,
    voices.wise_self?.messages?.[0] ? `"${voices.wise_self.messages[0]}"` : "Cultivating connection.",
  );
  addVoice(
    "inner-child",
    "Inner Child",
    voices.inner_child?.state ? 5 : null,
    voices.inner_child?.state
      ? `State: ${voices.inner_child.state}${voices.inner_child.needs?.[0] ? ` · needs: ${voices.inner_child.needs[0]}` : ""}`
      : "Still listening.",
  );

  const dims = dimensions || {};
  const threeBrains = {
    head: pct10(dims.thought),
    heart: pct10(dims.emotion),
    gut: pct10(dims.body),
  };

  const anyData =
    Boolean(chittaVritti) ||
    Boolean(cognitive.dominant_cognitive_style) ||
    asStrings(cognitive.thinking_traps).length > 0 ||
    innerVoices.some((v) => v.strength !== null) ||
    threeBrains.head !== null || threeBrains.heart !== null || threeBrains.gut !== null;

  return {
    chittaVritti,
    cognitiveStyle: cognitive.dominant_cognitive_style ? String(cognitive.dominant_cognitive_style) : null,
    thinkingTraps: asStrings(cognitive.thinking_traps).slice(0, 6),
    flexibility: pct01(cognitive.flexibility_score),
    rumination: pct01(cognitive.rumination_ratio),
    innerVoices,
    threeBrains,
    certainty: anyData ? "inferred" : "unknown",
  };
}

/* ── purpose & values ────────────────────────────────────────────── */

export function buildPurposeReading(psycheData: any): PurposeReading {
  const v = psycheData?.values_profile || {};
  const p = psycheData?.purpose || {};
  const detected = asStrings(v.detected_values);
  const stated = asStrings(v.stated_values);
  const ik = p.ikigai || {};

  const anyData =
    detected.length > 0 ||
    stated.length > 0 ||
    pct01(v.alignment_score) !== null ||
    asStrings(v.value_conflicts).length > 0 ||
    Boolean(p.life_direction) ||
    pct01(p.clarity_score) !== null;

  return {
    detectedValues: detected.slice(0, 8),
    statedValues: stated.slice(0, 8),
    alignment: pct01(v.alignment_score),
    valueConflicts: asStrings(v.value_conflicts).slice(0, 4),
    clarity: pct01(p.clarity_score),
    lifeDirection: p.life_direction ? String(p.life_direction) : null,
    ikigai: {
      love: asStrings(ik.love).slice(0, 4),
      goodAt: asStrings(ik.good_at).slice(0, 4),
      worldNeeds: asStrings(ik.world_needs).slice(0, 4),
      paidFor: asStrings(ik.paid_for).slice(0, 4),
    },
    certainty: anyData ? "inferred" : "unknown",
  };
}

/* ── shadow & defences ───────────────────────────────────────────── */

const DEFENSE_LABELS: Record<string, string> = {
  projection: "Projection",
  denial: "Denial",
  intellectualization: "Intellectualisation",
  spiritual_bypassing: "Spiritual bypassing",
  suppression: "Suppression",
  rationalization: "Rationalisation",
  displacement: "Displacement",
  sublimation: "Sublimation",
  regression: "Regression",
  humor: "Humour",
};

export function defenseLabel(key: string): string {
  return DEFENSE_LABELS[key] || key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildShadowReading(psycheData: any): ShadowReading {
  const shadow = psycheData?.shadow || {};
  const defenses = psycheData?.defenses || {};
  const activeDefenses = asStrings(defenses.active_defenses).map(defenseLabel);
  const disowned = asStrings(shadow.disowned_parts);
  const projections = asStrings(shadow.projection_patterns);
  const integration = pct01(shadow.integration_progress);
  const awareness = pct01(defenses.defense_awareness);

  const anyData =
    Boolean(defenses.primary_defense) ||
    activeDefenses.length > 0 ||
    awareness !== null ||
    disowned.length > 0 ||
    projections.length > 0 ||
    integration !== null;

  return {
    primaryDefense: defenses.primary_defense ? defenseLabel(String(defenses.primary_defense)) : null,
    activeDefenses,
    defenseAwareness: awareness,
    disownedParts: disowned.slice(0, 5),
    projectionPatterns: projections.slice(0, 5),
    integration,
    certainty: anyData ? "inferred" : "unknown",
  };
}

/* ── somatic map ─────────────────────────────────────────────────── */

export function buildSomaticReading(psycheData: any): SomaticReading {
  const somatic = psycheData?.somatic_map || {};
  const awareness = pct10(somatic.body_awareness_score);
  const tension = asStrings(somatic.tension_areas);
  const chronic = asStrings(somatic.chronic_patterns);
  const anyData = awareness !== null || tension.length > 0 || chronic.length > 0;
  return {
    bodyAwareness: awareness,
    tensionAreas: tension.slice(0, 6),
    chronicPatterns: chronic.slice(0, 4),
    certainty: anyData ? "observed" : "unknown",
  };
}

/* ── chakras ─────────────────────────────────────────────────────── */

export const CHAKRA_DEFS: Array<{ key: string; label: string; sanskrit: string; area: string }> = [
  { key: "root", label: "Root", sanskrit: "Muladhara", area: "safety & ground" },
  { key: "sacral", label: "Sacral", sanskrit: "Svadhisthana", area: "creativity & feeling" },
  { key: "solar", label: "Solar Plexus", sanskrit: "Manipura", area: "will & confidence" },
  { key: "heart", label: "Heart", sanskrit: "Anahata", area: "love & connection" },
  { key: "throat", label: "Throat", sanskrit: "Vishuddha", area: "expression & truth" },
  { key: "third_eye", label: "Third Eye", sanskrit: "Ajna", area: "insight & intuition" },
  { key: "crown", label: "Crown", sanskrit: "Sahasrara", area: "awareness & meaning" },
];

/**
 * Chakras are a reflective framework, not a measurement. Scores come from the
 * engine's own reading when present; otherwise the row stays unknown.
 */
export function buildChakras(profile: any, plan?: any): ChakraReading[] {
  const scores = (profile?.chakras || plan?.chakras || {}) as Record<string, number>;
  return CHAKRA_DEFS.map((c) => {
    const raw = Number(scores[c.key]);
    const known = Number.isFinite(raw) && raw > 0;
    return {
      key: c.key,
      label: c.label,
      score: known ? Math.max(0, Math.min(10, raw)) : null,
      note: `${c.sanskrit} · ${c.area}`,
    };
  });
}
