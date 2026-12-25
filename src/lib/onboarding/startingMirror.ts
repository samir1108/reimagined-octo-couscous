/**
 * startingMirror.ts — the reveal that closes onboarding.
 *
 * Turns what the reader gave in onboarding (foundation answers + analysis +
 * the six conditioning answers) into a 5-mirror Starting Mirror:
 *   1. Witness   — V-Level (V1–V21) + Observation + Self-inquiry
 *   2. Capacity  — H-12 capacities + 3 Engines + Psych band
 *   3. Pattern   — Archetype + 7 core loops + Beliefs + Conditioning
 *   4. Life      — 9 Life Domains + Path affinity + first way / sitting
 *   5. Path map  — one summary + honest "what we don't know yet"
 *
 * Every reading carries an honest evidence label (inferred / self-report /
 * observed). Nothing here is a diagnosis or a measurement.
 */

import { ARCHETYPES, type ArchetypeSlug } from "@/data/onboarding/archetypes";
import { LIFE_DOMAINS } from "@/lib/session/universe/lifeDomains";
import { retrieveUniverseSession } from "@/lib/session/universe/expand";
import { pickWay } from "@/lib/session/universe/ways";
import {
  CORE_LOOPS,
  CORE_LOOP_LABELS,
  coreLoopsFromLoopIds,
  type CoreLoopId,
} from "@/lib/framework/loops";
import { H12_CAPACITIES, capacityStage, type CapacityId } from "@/lib/framework/capacities";
import { awarenessLevelFor, assessMetaAwareness } from "@/lib/framework/awareness";
import { observationBand } from "@/lib/framework/observation";
import { vLevelFromValue } from "@/lib/framework/vLevel21";
import { BELIEF_STATEMENTS, beliefKey } from "./beliefStatements";
import {
  OBS_DRIFT_OPTIONS,
  OBS_SENSATION_OPTIONS,
} from "./observationTask";
import { scoreDoshas, type DoshaId, type DoshaResult } from "@/lib/wisdom/systems";

export type MirrorEvidence = "inferred" | "self_report" | "observed";

export interface StartingMirrorInput {
  answers: Record<string, string | number | string[]>;
  analysis: {
    band: number;
    bandLabel: string;
    brain: "head" | "heart" | "gut";
    brainScores: Record<"head" | "heart" | "gut", number>;
    loops: string[];
    loopRoot: string;
    loopRootLabel: string;
    pathAffinity: Record<string, number>;
    suggestedSecondary: string[];
    reThinkTheme: string;
    archetypePrimary: string;
    archetypeShadow: string;
  };
  conditioning?: { avgBand: number; headline: string } | null;
  rhythm?: { wake_time?: string; sleep_time?: string } | null;
  selfInquiryText?: string;
}

export interface MirrorCoreLoop {
  id: CoreLoopId;
  label: string;
  coreFear: string;
  belief: string;
  originHint: string;
}

export interface MirrorCapacity {
  id: CapacityId;
  label: string;
  score: number;
  stage: string;
  stageLabel: string;
}

export interface MirrorPathWeight {
  path: "karma" | "bhakti" | "jnana" | "raja";
  label: string;
  weight: number;
}

export interface StartingMirrorProfile {
  generatedAt: string;
  vLevel: {
    level: number | null;
    label: string;
    name: string;
    band: number;
    bandName: string;
    bandTagline: string;
    approx: string;
    strengths: string[];
    growthEdge: string;
    nextStep: string;
    evidence: MirrorEvidence;
  };
  capacities: {
    items: MirrorCapacity[];
    topStrengths: string[];
    growthEdges: string[];
    evidence: MirrorEvidence;
  };
  psychBand: {
    value: number;
    label: string;
    name: string;
    bandName: string;
    bandTagline: string;
    energyLine: string;
    evidence: MirrorEvidence;
  };
  archetype: {
    primary: { slug: string; name: string; oneLine: string; gift: string; shadow: string; shadowTwinName: string };
    shadow: { slug: string; name: string };
    pathAffinity: MirrorPathWeight[];
    evidence: MirrorEvidence;
  };
  loops: {
    core: MirrorCoreLoop[];
    rootLabel: string;
    evidence: MirrorEvidence;
  };
  beliefs: {
    limiting: Array<{ belief: string; loop: string; originHint: string }>;
    strength: string;
    evidence: MirrorEvidence;
  };
  engines: {
    gut: number;
    heart: number;
    head: number;
    dominant: "head" | "heart" | "gut";
    underTrusted: "head" | "heart" | "gut";
    witnessCue: string;
    balancingPractice: string;
    evidence: MirrorEvidence;
  };
  observation: {
    score: number;
    band: string;
    bandLabel: string;
    caught: string;
    strongest: string;
    askingForPractice: string;
    evidence: MirrorEvidence;
  };
  selfInquiry: {
    stage: string;
    stageLabel: string;
    cue: string;
    answer: string | null;
    metaScore: number | null;
    evidence: MirrorEvidence;
  };
  lifeDomains: {
    focus: string;
    domains: Array<{ id: string; label: string; active: boolean; score?: number | null }>;
  };
  preferences: {
    values: string[];
    intention: string | null;
    mode: string | null;
    minutes: number | null;
    tone: string | null;
    whyNow: string | null;
    energyPeak: string | null;
  };
  /** Ayurveda dosha reflection (symbolic) when the 6-question quiz was answered. */
  dosha: {
    dominant: DoshaId;
    secondary: DoshaId;
    label: string;
    balance: string[];
    note: string;
  } | null;
  conditioning: { avgBand: number; headline: string; label: string } | null;
  recommended: {
    sessionId: string | null;
    title: string;
    intent: string;
    yogaPath: string | null;
    way: {
      id: string;
      title: string;
      stream: "shiva" | "foundation";
      family: string;
      practice: string;
      mirrorPrompt: string;
    };
  };
  startingMap: string;
  honesty: string[];
}

const EVIDENCE_LABEL: Record<MirrorEvidence, string> = {
  inferred: "Inferred · starting estimate",
  self_report: "Self-report",
  observed: "Observed · task + self-report",
};

export function mirrorEvidenceLabel(evidence: MirrorEvidence): string {
  return EVIDENCE_LABEL[evidence];
}

const LOOP_BELIEFS: Record<CoreLoopId, { belief: string; origin: string }> = {
  origin: { belief: "Existence is not safe for me.", origin: "the earliest sense of support" },
  worth: { belief: "I am not enough as I am.", origin: "approval was the price of belonging" },
  safety: { belief: "I am not protected; I must stay alert.", origin: "the world felt unpredictable" },
  power: { belief: "I must control everything or it falls apart.", origin: "control kept things from unravelling" },
  connection: { belief: "I am alone — I must please to belong.", origin: "love felt conditional" },
  identity: { belief: "I do not know who I really am.", origin: "roles were safer than a self" },
  compulsion: { belief: "I cannot stop doing this.", origin: "the loop itself became the reward" },
};

const FAMILY_TO_CORE: Record<string, CoreLoopId> = {
  VAL: "worth",
  BLF: "identity",
  CTL: "power",
  AVD: "safety",
  SRV: "origin",
  EMO: "connection",
  MEN: "identity",
  IDN: "identity",
  SOC: "connection",
  REL: "connection",
  HAB: "compulsion",
  BHV: "compulsion",
  BOD: "safety",
  ENR: "compulsion",
  EGO: "identity",
  PUR: "identity",
  SPR: "origin",
  PRD: "compulsion",
  COG: "identity",
  MOT: "compulsion",
};

const LOOP_DOMAIN: Record<CoreLoopId, string> = {
  origin: "integration",
  worth: "identity",
  safety: "regulation",
  power: "regulation",
  connection: "relationship",
  identity: "identity",
  compulsion: "habits",
};

const BRAIN_CAPACITY_BOOST: Record<"head" | "heart" | "gut", Partial<Record<CapacityId, number>>> = {
  head: { inquiry: 1.2, wisdom: 1.2, awareness: 0.6, stillness: 0.3 },
  heart: { compassion: 1.4, presence: 0.7, equanimity: 0.4 },
  gut: { courage: 1.3, dedication: 0.8, presence: 0.5 },
};

const ARCHETYPE_CAPACITY_BOOST: Record<ArchetypeSlug, Partial<Record<CapacityId, number>>> = {
  seeker: { inquiry: 0.8 },
  devotee: { compassion: 0.8, dedication: 0.4 },
  warrior: { courage: 0.8, dedication: 0.4 },
  sage: { wisdom: 0.8, humility: 0.4 },
  mystic: { presence: 0.8, awareness: 0.4 },
  healer: { compassion: 0.6, patience: 0.4 },
  lover: { presence: 0.6, compassion: 0.4 },
  creator: { dedication: 0.6, wisdom: 0.3 },
  ruler: { wisdom: 0.5, patience: 0.5 },
  rebel: { courage: 0.8 },
  hermit: { stillness: 0.8 },
  servant: { generosity: 0.9, humility: 0.3 },
};

const RETHINK_LIFE_DOMAINS: Record<string, string[]> = {
  belief: ["inner_growth"],
  relationship: ["relationships", "family"],
  work: ["work", "money"],
  body: ["health"],
  emotion: ["inner_growth", "relationships"],
  identity: ["inner_growth", "spirituality"],
  future: ["work", "spirituality"],
};

const RETHINK_DOMAIN: Record<string, string> = {
  belief: "self_inquiry",
  relationship: "relationship",
  work: "focus",
  body: "body",
  emotion: "emotion",
  identity: "identity",
  future: "purpose",
};

const PRACTICE_OBSERVATION: Record<string, number> = {
  brand_new: 4.2,
  tried_on_off: 5.2,
  practice_regularly: 6.4,
  steady_part: 7.6,
};

const BALANCING: Record<"head" | "heart" | "gut", string> = {
  head: "Head-dominant: a 2-minute body scan with a long exhale, noticing sensation before naming it.",
  heart: "Heart-dominant: a 2-minute boundary pause — notice the feeling, then name one clear need.",
  gut: "Gut-dominant: a 2-minute slow exhale and a single reflection question before acting.",
};

function normalizePathAffinity(raw: Record<string, number>): MirrorPathWeight[] {
  const weights: Record<"karma" | "bhakti" | "jnana" | "raja", number> = {
    karma: Number(raw.karma ?? 0),
    bhakti: Number(raw.bhakti ?? 0) + 0,
    jnana: Number(raw.jnana ?? 0),
    raja: Number(raw.dhyana ?? 0) + Number(raw.kriya ?? 0) + Number(raw.tantra ?? 0) + 0.01,
  };
  const total = weights.karma + weights.bhakti + weights.jnana + weights.raja || 1;
  const labels: Record<"karma" | "bhakti" | "jnana" | "raja", string> = {
    karma: "Karma Yoga",
    bhakti: "Bhakti Yoga",
    jnana: "Jnana Yoga",
    raja: "Raja Yoga",
  };
  return (Object.keys(weights) as Array<"karma" | "bhakti" | "jnana" | "raja">)
    .map((path) => ({ path, label: labels[path], weight: Math.round((weights[path] / total) * 100) }))
    .sort((a, b) => b.weight - a.weight);
}

function coreLoopsForAnalysis(analysis: StartingMirrorInput["analysis"]): CoreLoopId[] {
  const fromIds = new Set<CoreLoopId>(coreLoopsFromLoopIds(analysis.loops));
  for (const id of analysis.loops) {
    const core = FAMILY_TO_CORE[id.slice(0, 3).toUpperCase()];
    if (core) fromIds.add(core);
  }
  const rootCore = FAMILY_TO_CORE[analysis.loopRoot];
  if (rootCore) fromIds.add(rootCore);
  return CORE_LOOPS.map((l) => l.id).filter((id) => fromIds.has(id));
}

function strengthBelief(answers: Record<string, string | number | string[]>): string {
  const beliefState = String(answers.belief_state ?? "");
  const map: Record<string, string> = {
    life_happens_to_me: "I am beginning to see that choice exists.",
    i_have_some_choice: "I have some choice in how I respond.",
    awareness_shapes_reality: "Awareness shapes my reality.",
    only_awareness: "There is only awareness.",
  };
  if (map[beliefState]) return map[beliefState];
  const practice = String(answers.practice_history ?? "");
  if (practice === "practice_regularly" || practice === "steady_part") return "I show up for practice.";
  return "I am willing to look honestly.";
}

function enginePercentages(analysis: StartingMirrorInput["analysis"]): { head: number; heart: number; gut: number } {
  const scores = analysis.brainScores;
  const raw = {
    head: 1 + (scores.head ?? 0) * 2 + (analysis.brain === "head" ? 2 : 0),
    heart: 1 + (scores.heart ?? 0) * 2 + (analysis.brain === "heart" ? 2 : 0),
    gut: 1 + (scores.gut ?? 0) * 2 + (analysis.brain === "gut" ? 2 : 0),
  };
  const total = raw.head + raw.heart + raw.gut;
  let head = Math.round((raw.head / total) * 100);
  let heart = Math.round((raw.heart / total) * 100);
  let gut = 100 - head - heart;
  if (gut < 0) {
    const diff = -gut;
    gut = 0;
    if (head >= heart) head -= diff;
    else heart -= diff;
  }
  return { head, heart, gut };
}

function estimateCapacities(input: StartingMirrorInput): MirrorCapacity[] {
  const { analysis, answers } = input;
  const base = 4.5;
  const practice = String(answers.practice_history ?? "");
  const reThink = String(answers.re_think ?? "");
  const scores = new Map<CapacityId, number>();
  for (const cap of H12_CAPACITIES) scores.set(cap.id, base);

  const add = (id: CapacityId, delta: number) => scores.set(id, (scores.get(id) ?? base) + delta);

  const brainBoost = BRAIN_CAPACITY_BOOST[analysis.brain];
  for (const [id, delta] of Object.entries(brainBoost) as Array<[CapacityId, number]>) add(id, delta);

  const archBoost = ARCHETYPE_CAPACITY_BOOST[analysis.archetypePrimary as ArchetypeSlug];
  if (archBoost) for (const [id, delta] of Object.entries(archBoost) as Array<[CapacityId, number]>) add(id, delta);

  const practiceBoost = practice === "steady_part" ? 0.9 : practice === "practice_regularly" ? 0.6 : practice === "tried_on_off" ? 0.3 : 0;
  if (practiceBoost > 0) {
    add("awareness", practiceBoost);
    add("dedication", practiceBoost * 0.7);
    if (practice === "steady_part") add("inquiry", 0.4);
  }

  if (reThink === "belief" || reThink === "identity") add("inquiry", 0.5);
  if (reThink === "relationship") add("compassion", 0.4);
  if (reThink === "emotion") add("equanimity", 0.3);
  if (reThink === "work") add("dedication", 0.4);
  if (reThink === "body") add("presence", 0.4);

  return H12_CAPACITIES.map((cap) => {
    const raw = Math.max(2, Math.min(9, scores.get(cap.id) ?? base));
    const score = Math.round(raw * 2) / 2;
    const stage = capacityStage(score);
    return { id: cap.id, label: cap.label, score, stage: stage.id, stageLabel: stage.label };
  });
}

/** Build the full Starting Mirror profile from onboarding answers. Deterministic. */
export function buildStartingMirror(input: StartingMirrorInput): StartingMirrorProfile {
  const { analysis, answers } = input;
  const capacities = estimateCapacities(input);
  const sortedCaps = [...capacities].sort((a, b) => b.score - a.score);
  const topStrengths = sortedCaps.slice(0, 3).map((c) => c.label);
  const growthEdges = sortedCaps.slice(-2).reverse().map((c) => c.label);

  const vRead = vLevelFromValue(analysis.band);
  const approx = vRead.level !== null ? `${vRead.label} · approx V${vRead.level} / 21` : vRead.label;
  const growthEdge = growthEdges[0] ?? "Awareness";
  const nextStep =
    analysis.band < 2
      ? "Bring the witness into one ordinary moment a day — notice one sound or one reaction."
      : analysis.band < 4
        ? "Observe one reaction a day before it becomes an action."
        : analysis.band < 6
          ? "Stay with one difficult feeling without fixing it."
          : "Carry the witness into work and relationships; let action arise from stillness.";

  // Psych band = today's state. From the State check when answered; otherwise
  // inferred from the Light Six average (or the band as a fallback).
  const num = (key: string, fallback: number): number => {
    const n = Number(answers[key]);
    return Number.isFinite(n) ? n : fallback;
  };
  const hasState =
    answers.state_energy !== undefined ||
    answers.state_stress !== undefined ||
    answers.state_sleep !== undefined ||
    answers.state_mood !== undefined;
  let psychValue: number;
  if (hasState) {
    const energy = num("state_energy", 3);
    const stress = num("state_stress", 3);
    const sleep = num("state_sleep", 3);
    const mood = num("state_mood", 3);
    const hours = String(answers.state_sleep_hours ?? "");
    const hoursDelta = hours === "<5" ? -0.5 : hours === "8+" ? 0.2 : hours === "7-8" ? 0.4 : hours === "6-7" ? 0.2 : 0;
    const base = ((energy + sleep + mood + (6 - stress)) / 4 - 1) / 4; // 0..1
    psychValue = Math.max(0, Math.min(10, Number((base * 10 + hoursDelta).toFixed(2))));
  } else {
    const psychValueRaw = input.conditioning?.avgBand ?? Math.max(0, analysis.band - 0.5);
    psychValue = Math.max(0, Math.min(10, Number((psychValueRaw / 10).toFixed(2))));
  }
  const psych = vLevelFromValue(psychValue);
  const energyLine =
    psychValue < 3
      ? "Gentle, short sittings will fit today — rest is part of the work."
      : psychValue < 6
        ? "A steady 5–10 minute sitting fits today."
        : "A longer sitting is available — depth is open today.";

  // Archetype (a disliked pick, if given, is the shadow the reader named)
  const shadowPick = typeof answers.archetype_shadow_pick === "string" ? answers.archetype_shadow_pick : "";
  const primary = ARCHETYPES.find((a) => a.slug === analysis.archetypePrimary) ?? ARCHETYPES[0];
  const shadow =
    ARCHETYPES.find((a) => a.slug === shadowPick) ??
    ARCHETYPES.find((a) => a.slug === analysis.archetypeShadow) ??
    ARCHETYPES.find((a) => a.slug === primary.shadowTwin) ??
    ARCHETYPES[0];
  const shadowTwinName = ARCHETYPES.find((a) => a.slug === primary.shadowTwin)?.name ?? shadow.name;
  const pathAffinity = normalizePathAffinity(analysis.pathAffinity ?? {});

  // Loops + beliefs
  const coreLoopIds = coreLoopsForAnalysis(analysis);
  const coreLoops: MirrorCoreLoop[] = coreLoopIds.map((id) => {
    const def = CORE_LOOPS.find((l) => l.id === id)!;
    const belief = LOOP_BELIEFS[id];
    return {
      id,
      label: def.label,
      coreFear: def.coreFear,
      belief: belief.belief,
      originHint: belief.origin,
    };
  });
  // Beliefs: from the 10 Likert statements when answered; else derived from loops.
  const scoredBeliefs = BELIEF_STATEMENTS.map((s) => ({ ...s, score: Number(answers[beliefKey(s.id)]) }))
    .filter((b) => Number.isFinite(b.score))
    .sort((a, b) => b.score - a.score);
  const strongBeliefs = scoredBeliefs.filter((b) => b.score >= 3);
  const limiting =
    strongBeliefs.length > 0
      ? strongBeliefs.slice(0, 3).map((b) => ({ belief: b.text, loop: CORE_LOOP_LABELS[b.loop], originHint: b.originHint }))
      : coreLoops.slice(0, 3).map((l) => ({ belief: l.belief, loop: l.label, originHint: l.originHint }));

  // Engines
  const pct = enginePercentages(analysis);
  const enginesArr: Array<["head" | "heart" | "gut", number]> = [
    ["head", pct.head],
    ["heart", pct.heart],
    ["gut", pct.gut],
  ];
  const dominant = [...enginesArr].sort((a, b) => b[1] - a[1])[0][0];
  const underTrusted = [...enginesArr].sort((a, b) => a[1] - b[1])[0][0];
  const practiceHistory = String(answers.practice_history ?? "");
  const witnessCue =
    practiceHistory === "steady_part"
      ? "The witness is an established seat for you."
      : practiceHistory === "practice_regularly"
        ? "The witness is becoming steady."
        : practiceHistory === "tried_on_off"
          ? "The witness already flashes through — sitting will make it steady."
          : "The witness is a new idea — start with 2-minute noticing.";

  // Observation: from the 30-second tap task when present; else practice-based.
  const hasObs = answers.obs_taps !== undefined && typeof answers.obs_drift === "string" && answers.obs_drift !== "";
  let obsScore: number;
  let obsCaught: string;
  let askingForPractice: string;
  let strongest: string;
  if (hasObs) {
    const taps = Math.max(0, num("obs_taps", 0));
    const driftOpt = OBS_DRIFT_OPTIONS.find((o) => o.id === String(answers.obs_drift));
    const sensOpt = OBS_SENSATION_OPTIONS.find((o) => o.id === String(answers.obs_sensation));
    const thought = String(answers.obs_thought ?? "");
    const emotion = String(answers.obs_emotion ?? "");
    const raw =
      3.6 +
      Math.min(taps, 8) * 0.35 +
      (driftOpt?.score ?? 0) +
      (sensOpt?.score ?? 0) +
      (thought && thought !== "blank" ? 0.4 : 0.2) +
      (emotion && emotion !== "none" ? 0.4 : 0);
    obsScore = Math.max(1, Math.min(10, Math.round(raw * 10) / 10));
    obsCaught = `Tap task: ${taps} noticing${taps === 1 ? "" : "s"} in 30s · attention wandered ${driftOpt?.label.toLowerCase() ?? "—"} · sensation: ${sensOpt?.label.toLowerCase() ?? "—"}`;
    strongest = thought && thought !== "blank" ? "Noticing thoughts as they arrive" : "Resting in quiet noticing";
    askingForPractice =
      sensOpt?.id === "no" ? "Body-sensation noticing" : driftOpt?.id === "7+" ? "Attention return" : "Emotion naming";
  } else {
    const obsRaw = (PRACTICE_OBSERVATION[practiceHistory] ?? 4.5) + (coreLoopIds.length > 0 ? 0.3 : 0);
    obsScore = Math.max(0, Math.min(10, Math.round(obsRaw * 10) / 10));
    obsCaught = `${coreLoopIds.length} pattern${coreLoopIds.length === 1 ? "" : "s"} named · practice history: ${practiceHistory.replace(/_/g, " ") || "new"}`;
    strongest = "Naming your patterns";
    askingForPractice =
      dominant === "head" ? "Sensation & emotion noticing" : dominant === "heart" ? "Thought noticing" : "Stillness & reflection";
  }
  const obsBand = observationBand(obsScore);

  // Self-inquiry
  const inquiryText = (input.selfInquiryText ?? "").trim();
  const meta = inquiryText.length >= 2 ? assessMetaAwareness(inquiryText) : null;
  const reThink = String(answers.re_think ?? "");
  const baseStage =
    reThink === "identity" || reThink === "belief"
      ? "Questioner → Observer"
      : practiceHistory === "practice_regularly" || practiceHistory === "steady_part"
        ? "Observer"
        : "Noticing";
  const stageLabel = meta ? awarenessLevelFor(meta.metaScore).label : baseStage;
  const selfInquiryCue =
    "Ask once, slowly, and wait: who am I, before name, role and story?";
  const selfInquiryAnswer = inquiryText.length >= 2 ? inquiryText : null;

  // Life domains: from the Life screen when answered; else from reThink theme.
  const pickedDomains = Array.isArray(answers.life_domains) ? (answers.life_domains as string[]) : [];
  const domainScores: Record<string, number> = {};
  for (const k of Object.keys(answers)) {
    if (k.startsWith("domain_score_")) domainScores[k.slice("domain_score_".length)] = Number(answers[k]) || 0;
  }
  let activeIds: Set<string>;
  let focusLabel: string;
  if (pickedDomains.length > 0) {
    activeIds = new Set(pickedDomains);
    const best = [...pickedDomains].sort((a, b) => (domainScores[b] ?? 0) - (domainScores[a] ?? 0))[0];
    focusLabel = LIFE_DOMAINS.find((d) => d.id === best)?.label ?? "Personal Growth";
  } else {
    activeIds = new Set(RETHINK_LIFE_DOMAINS[reThink] ?? ["inner_growth"]);
    focusLabel = LIFE_DOMAINS.find((d) => activeIds.has(d.id))?.label ?? "Personal Growth";
  }
  const lifeDomains = {
    focus: focusLabel,
    domains: LIFE_DOMAINS.map((d) => ({
      id: d.id,
      label: d.label,
      active: activeIds.has(d.id),
      score: activeIds.has(d.id) ? (domainScores[d.id] ?? null) : null,
    })),
  };

  const preferences = {
    values: Array.isArray(answers.values) ? (answers.values as string[]) : [],
    intention: typeof answers.intention_30d === "string" && answers.intention_30d.trim() ? answers.intention_30d.trim() : null,
    mode: typeof answers.preferred_mode === "string" ? answers.preferred_mode : null,
    minutes: typeof answers.daily_minutes === "number" ? answers.daily_minutes : Number(answers.daily_minutes) || null,
    tone: typeof answers.tone === "string" ? answers.tone : null,
    whyNow: Array.isArray(answers.why_now)
      ? (answers.why_now as string[]).join(", ") || null
      : typeof answers.why_now === "string" && answers.why_now.trim()
        ? answers.why_now
        : null,
    energyPeak: typeof answers.energy_peak === "string" ? answers.energy_peak : null,
  };

  const doshaAnswers = Object.keys(answers)
    .filter((k) => k.startsWith("dosha_"))
    .map((k) => String(answers[k]))
    .filter((v): v is DoshaId => v === "vata" || v === "pitta" || v === "kapha");
  const doshaRaw: DoshaResult | null = doshaAnswers.length > 0 ? scoreDoshas(doshaAnswers) : null;
  const dosha = doshaRaw
    ? {
        dominant: doshaRaw.dominant,
        secondary: doshaRaw.secondary,
        label: doshaRaw.label,
        balance: doshaRaw.balance,
        note: doshaRaw.note,
      }
    : null;

  // Conditioning
  const conditioning = input.conditioning
    ? {
        avgBand: input.conditioning.avgBand,
        headline: input.conditioning.headline,
        label:
          input.conditioning.avgBand < 2.5
            ? "Conditioning: strong — honest about it"
            : input.conditioning.avgBand < 4.5
              ? "Conditioning: oscillating"
              : "Conditioning: watching itself",
      }
    : null;

  // First sitting recommendation: 10% observation + one way from the path/domain.
  const topLoop = coreLoopIds[0] ?? null;
  const preferDomain = topLoop ? LOOP_DOMAIN[topLoop] : RETHINK_DOMAIN[reThink] ?? "observation";
  const topPath = pathAffinity[0]?.path ?? "raja";
  const intent = `${analysis.reThinkTheme ?? "Begin"} — ${analysis.loopRootLabel ?? "foundation"}`;
  const pick = retrieveUniverseSession({
    intent,
    minutes: 8,
    gate: "any",
    energy: analysis.band < 3 ? "low" : analysis.band > 6 ? "high" : "medium",
    preferDomains: [preferDomain as never],
    yogaPath: topPath,
    level: analysis.band,
  });
  const way = pickWay({
    domain: (pick.session?.classification.domain ?? preferDomain) as never,
    yogaPath: topPath,
    seed: pick.session?.id ?? intent,
  });
  const recommended = {
    sessionId: pick.session?.id ?? null,
    title: pick.session?.title ?? "A short observation sit",
    intent,
    yogaPath: topPath,
    way: {
      id: way.id,
      title: way.title,
      stream: way.stream,
      family: way.familyLabel,
      practice: way.practice,
      mirrorPrompt: way.mirrorPrompt,
    },
  };

  const startingMap = [
    `V ${vRead.label} (${vRead.bandName})`,
    `H: ${topStrengths.join(", ")}`,
    `Archetype: ${primary.name}`,
    `Engine: ${dominant.charAt(0).toUpperCase() + dominant.slice(1)}-dominant`,
    topLoop ? `Loop: ${CORE_LOOP_LABELS[topLoop]}` : null,
    `Observation: ${obsBand.label}`,
    `Self-inquiry: ${stageLabel}`,
    `Path: ${pathAffinity[0]?.label ?? "Raja Yoga"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  const honesty = [
    "Chakra state, koshas state, gunas, pranas, samskaras, archetype depth, frequency and the integration index are not modelled yet — sittings will bring evidence for them.",
    "Every card here is a starting estimate from your answers. It is not a diagnosis, not a measurement, and not fixed.",
  ];

  return {
    generatedAt: new Date().toISOString(),
    vLevel: {
      level: vRead.level,
      label: vRead.label,
      name: vRead.name,
      band: vRead.band,
      bandName: vRead.bandName,
      bandTagline: vRead.bandTagline,
      approx,
      strengths: topStrengths.slice(0, 2),
      growthEdge,
      nextStep,
      evidence: "inferred",
    },
    capacities: { items: capacities, topStrengths, growthEdges, evidence: "self_report" },
    psychBand: {
      value: psychValue,
      label: psych.label,
      name: psych.name,
      bandName: psych.bandName,
      bandTagline: psych.bandTagline,
      energyLine,
      evidence: "self_report",
    },
    archetype: {
      primary: {
        slug: primary.slug,
        name: primary.name,
        oneLine: primary.oneLine,
        gift: primary.gift,
        shadow: primary.shadow,
        shadowTwinName,
      },
      shadow: { slug: shadow.slug, name: shadow.name },
      pathAffinity,
      evidence: "self_report",
    },
    loops: { core: coreLoops, rootLabel: analysis.loopRootLabel || "Mixed patterns", evidence: "self_report" },
    beliefs: { limiting, strength: strengthBelief(answers), evidence: "self_report" },
    engines: {
      gut: pct.gut,
      heart: pct.heart,
      head: pct.head,
      dominant,
      underTrusted,
      witnessCue,
      balancingPractice: BALANCING[dominant],
      evidence: "self_report",
    },
    observation: {
      score: obsScore,
      band: obsBand.id,
      bandLabel: obsBand.label,
      caught: obsCaught,
      strongest,
      askingForPractice,
      evidence: "observed",
    },
    selfInquiry: {
      stage: baseStage,
      stageLabel,
      cue: selfInquiryCue,
      answer: selfInquiryAnswer,
      metaScore: meta?.metaScore ?? null,
      evidence: "inferred",
    },
    lifeDomains,
    preferences,
    dosha,
    conditioning,
    recommended,
    startingMap,
    honesty,
  };
}
