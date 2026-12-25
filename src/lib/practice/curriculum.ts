/**
 * Practice Curriculum — the complete 18-domain practice library.
 *
 * Shape (per domain):
 *   118 levels x 10 sub-levels x 10 practices = 11,800 practices
 *   18 domains                                 = 212,400 practices
 *
 * Every practice is addressable as `domain.level.sub.practice`, carries
 * instructions, a duration, a difficulty, the real catalog widget it runs,
 * a completion criterion, the metrics it moves (with evidence kind), its
 * prerequisites and the progression rule that follows it.
 *
 * Nothing here invents measurement: each metric declares whether it is
 * self-report or observed, and the widget that produces it is a real entry
 * from the step-widget catalog.
 *
 * Sessions are combinations: six steps assembled from the curriculum for the
 * reader's V-Level and Living Human Model, so a sitting always lands on
 * practices that already exist rather than a new screen.
 */

import { ALL_PRACTICES, type PracticeDef, type PracticeId, type PracticeLayer } from "@/types/practices";
import { getStepWidget, STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import type { WidgetFamily, StepWidgetDefinition } from "@/lib/session-shell/widgets/types";

export const LEVELS_PER_DOMAIN = 118;
export const SUB_LEVELS_PER_LEVEL = 10;
export const PRACTICES_PER_SUB_LEVEL = 10;
export const PRACTICES_PER_LEVEL = SUB_LEVELS_PER_LEVEL * PRACTICES_PER_SUB_LEVEL;
export const PRACTICES_PER_DOMAIN = LEVELS_PER_DOMAIN * PRACTICES_PER_LEVEL;

export type CurriculumEvidence = "self_report" | "observed";

export interface CurriculumStage {
  index: number;
  name: string;
  /** What the reader does that they did not do at the previous sub-level. */
  cue: string;
  /** How the practice seals. */
  completion: string;
}

/** The ten sub-levels shared by every level: the ladder of deepening. */
export const DEEPENING_STAGES: CurriculumStage[] = [
  {
    index: 1,
    name: "Meet",
    cue: "Meet the raw material exactly as it is, with nothing added.",
    completion: "Seal once you can describe what you met in one plain sentence.",
  },
  {
    index: 2,
    name: "Locate",
    cue: "Locate where it lives — in the body, in time of day, in whose company.",
    completion: "Seal once you have named one place it reliably shows up.",
  },
  {
    index: 3,
    name: "Name",
    cue: "Name it in your own words, without borrowing anyone's vocabulary.",
    completion: "Seal once a name of your own has been written down.",
  },
  {
    index: 4,
    name: "Hold",
    cue: "Hold it without fixing, arguing, or explaining it away.",
    completion: "Seal once you have stayed with it for the whole duration.",
  },
  {
    index: 5,
    name: "Release",
    cue: "Release the grip — not the object. Let the hold soften.",
    completion: "Seal once the effort has visibly dropped.",
  },
  {
    index: 6,
    name: "Repeat",
    cue: "Repeat the same movement a second time and notice what changed.",
    completion: "Seal once you can name one difference from the first pass.",
  },
  {
    index: 7,
    name: "Extend",
    cue: "Extend it past the sitting — into one ordinary moment later today.",
    completion: "Seal once a real moment has been chosen.",
  },
  {
    index: 8,
    name: "Stabilize",
    cue: "Stabilize by doing less: the same practice, with half the effort.",
    completion: "Seal once the practice ran without pushing.",
  },
  {
    index: 9,
    name: "Embody",
    cue: "Embody it until there is no one left performing it.",
    completion: "Seal once the practice happened without narration.",
  },
  {
    index: 10,
    name: "Transmit",
    cue: "Transmit it: teach or give away what you just learned.",
    completion: "Seal once someone else has received one sentence of it.",
  },
];

/** The arcs a level climbs through; 118 levels are 10 levels per arc plus the tail. */
export const LEVEL_ARCS: { name: string; blurb: string }[] = [
  { name: "Encounter", blurb: "First contact with the domain, without theory." },
  { name: "Recognition", blurb: "You start to see the pattern before it acts." },
  { name: "Practice", blurb: "Skill is built by repetition, not insight." },
  { name: "Resistance", blurb: "The material pushes back and is met anyway." },
  { name: "Deepening", blurb: "The same practice turns inward one notch." },
  { name: "Stabilization", blurb: "It works under ordinary pressure." },
  { name: "Transmission", blurb: "It survives being explained to another." },
  { name: "Integration", blurb: "It moves from the mat into the day." },
  { name: "Emptiness", blurb: "The technique thins out; only the quality remains." },
  { name: "Return", blurb: "Ordinary life, done with the new quality." },
  { name: "Service", blurb: "It becomes useful to others." },
  { name: "Embodiment", blurb: "Nothing to practice, nothing missing." },
];

export interface CurriculumDomain {
  id: PracticeId;
  label: string;
  layer: PracticeLayer;
  icon: string;
  families: WidgetFamily[];
  /** The life domain this practice mostly serves. */
  lifeDomain: string;
  /** Living Human Model dimension keys this domain moves. */
  dimensions: string[];
}

const DOMAIN_FAMILIES: Record<PracticeId, WidgetFamily[]> = {
  observation: ["stillness", "focus"],
  "self-inquiry": ["mind", "shadow"],
  breath: ["breath"],
  witnessing: ["stillness", "mind"],
  body: ["body", "movement"],
  bhakti: ["devotion", "heart"],
  karma: ["movement", "integration"],
  jnana: ["mind", "stillness"],
  raja: ["stillness", "energy"],
  kriya: ["energy", "breath"],
  tantra: ["energy", "body"],
  neuroscience: ["focus", "integration"],
  relationship: ["relational", "heart"],
  "work-career": ["focus", "integration"],
  finance: ["mind", "shadow"],
  health: ["body", "sleep"],
  "emotional-healing": ["heart", "shadow"],
  "loop-dissolution": ["shadow", "mind"],
};

const DOMAIN_LIFE: Record<PracticeId, string> = {
  observation: "inner_growth",
  "self-inquiry": "inner_growth",
  breath: "health",
  witnessing: "inner_growth",
  body: "health",
  bhakti: "spirituality",
  karma: "work",
  jnana: "inner_growth",
  raja: "spirituality",
  kriya: "health",
  tantra: "relationships",
  neuroscience: "inner_growth",
  relationship: "relationships",
  "work-career": "work",
  finance: "money",
  health: "health",
  "emotional-healing": "inner_growth",
  "loop-dissolution": "inner_growth",
};

const DOMAIN_DIMENSIONS: Record<PracticeId, string[]> = {
  observation: ["attention_continuity", "sensory_clarity", "meta_awareness"],
  "self-inquiry": ["inquiry_depth", "self_model_honesty", "belief_fluidity"],
  breath: ["autonomic_regulation", "breath_awareness", "calm_baseline"],
  witnessing: ["witness_stability", "reactivity_latency", "defusion"],
  body: ["somatic_clarity", "interoception", "embodiment"],
  bhakti: ["devotional_openness", "gratitude", "heart_softness"],
  karma: ["action_without_attachment", "service_hours", "role_flexibility"],
  jnana: ["discernment", "conceptual_transparency", "self_inquiry_depth"],
  raja: ["concentration", "equanimity", "inner_stillness"],
  kriya: ["energy_awareness", "prana_balance", "vitality"],
  tantra: ["embodied_presence", "intimacy_safety", "non_duality_glimpses"],
  neuroscience: ["interoception", "attention_control", "recovery_quality"],
  relationship: ["relational_clarity", "repair_speed", "attunement"],
  "work-career": ["purpose_alignment", "flow_frequency", "boundary_integrity"],
  finance: ["scarcity_load", "sufficiency_sense", "generosity_rate"],
  health: ["sleep_regularity", "body_listening", "habit_consistency"],
  "emotional-healing": ["emotion_granularity", "self_compassion", "grief_fluency"],
  "loop-dissolution": ["pattern_recognition", "compulsion_delay", "identity_slack"],
};

export const CURRICULUM_DOMAINS: CurriculumDomain[] = ALL_PRACTICES.map((definition: PracticeDef) => ({
  id: definition.id,
  label: definition.label,
  layer: definition.layer,
  icon: definition.icon,
  families: DOMAIN_FAMILIES[definition.id] ?? ["stillness"],
  lifeDomain: DOMAIN_LIFE[definition.id] ?? "inner_growth",
  dimensions: DOMAIN_DIMENSIONS[definition.id] ?? ["attention_continuity"],
}));

const DOMAIN_BY_ID = new Map<PracticeId, CurriculumDomain>(CURRICULUM_DOMAINS.map((domain) => [domain.id, domain]));
const PRACTICE_DEF_BY_ID = new Map<PracticeId, PracticeDef>(ALL_PRACTICES.map((definition) => [definition.id, definition]));

export function curriculumDomain(id: PracticeId): CurriculumDomain | undefined {
  return DOMAIN_BY_ID.get(id);
}

/* ── Deterministic helpers ─────────────────────────────────────────────── */

function hash(value: string): number {
  let h = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    h ^= value.charCodeAt(index);
    h = Math.imul(h, 0x01000193);
  }
  return Math.abs(h);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function widgetPool(families: WidgetFamily[], maxIntensity: number): StepWidgetDefinition[] {
  const candidates = STEP_WIDGETS.filter(
    (widget) => families.includes(widget.family) && widget.intensity <= maxIntensity,
  );
  return candidates.length ? candidates : STEP_WIDGETS;
}

export function pickCurriculumWidget(domainId: PracticeId, level: number, subLevel: number, index: number): StepWidgetDefinition {
  const domain = DOMAIN_BY_ID.get(domainId);
  const families = domain?.families ?? ["stillness"];
  const maxIntensity = clamp(Math.ceil((level / LEVELS_PER_DOMAIN) * 5), 1, 5);
  const pool = widgetPool(families, maxIntensity);
  return pool[hash(`${domainId}:${level}:${subLevel}:${index}`) % pool.length];
}

/* ── Levels and sub-levels ─────────────────────────────────────────────── */

export interface CurriculumLevel {
  domainId: PracticeId;
  level: number;
  name: string;
  arc: { name: string; blurb: string };
  /** The authored focus this level is working inside. */
  focus: { name: string; description: string };
  vLevelMin: number;
  vLevelMax: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  subLevels: number;
  practicesPerSubLevel: number;
}

function authoredLevels(domainId: PracticeId): { name: string; description: string }[] {
  const definition = PRACTICE_DEF_BY_ID.get(domainId);
  const levels = definition?.levels ?? [];
  if (levels.length === 0) return [{ name: "Foundation", description: "Begin at the beginning." }];
  return levels.map((entry) => ({ name: entry.name, description: entry.description }));
}

/** Maps a curriculum level onto the canonical V1–V21 scale. */
export function vLevelForCurriculumLevel(level: number): number {
  const bounded = clamp(Math.round(level), 1, LEVELS_PER_DOMAIN);
  const t = (bounded - 1) / (LEVELS_PER_DOMAIN - 1);
  return clamp(Math.round(1 + t * 20), 1, 21);
}

/**
 * Inverse: the curriculum level a V-Level should be practising at.
 * Accepts the stored band scale (0–10) or the canonical scale (1–21).
 */
export function curriculumLevelForVLevel(vLevel: number): number {
  if (vLevel > 10) {
    const canonical = clamp(Math.round(vLevel), 1, 21);
    return clamp(Math.round(((canonical - 1) / 20) * (LEVELS_PER_DOMAIN - 1)) + 1, 1, LEVELS_PER_DOMAIN);
  }
  const stored = clamp(Math.round(vLevel), 0, 10);
  return clamp(Math.round((stored / 10) * (LEVELS_PER_DOMAIN - 1)) + 1, 1, LEVELS_PER_DOMAIN);
}

export function curriculumLevel(domainId: PracticeId, level: number): CurriculumLevel {
  const domain = DOMAIN_BY_ID.get(domainId);
  if (!domain) throw new Error(`Unknown curriculum domain: ${domainId}`);
  const bounded = clamp(Math.round(level), 1, LEVELS_PER_DOMAIN);
  const authored = authoredLevels(domainId);
  const focus = authored[(bounded - 1) % authored.length];
  const arc = LEVEL_ARCS[clamp(Math.floor((bounded - 1) / 10), 0, LEVEL_ARCS.length - 1)];
  const vLevelMin = Math.max(1, vLevelForCurriculumLevel(bounded) - 1);
  const vLevelMax = Math.min(21, vLevelForCurriculumLevel(bounded) + 1);
  return {
    domainId,
    level: bounded,
    name: `${arc.name} · ${focus.name}`,
    arc,
    focus,
    vLevelMin,
    vLevelMax,
    difficulty: clamp(Math.ceil((bounded / LEVELS_PER_DOMAIN) * 5), 1, 5) as 1 | 2 | 3 | 4 | 5,
    subLevels: SUB_LEVELS_PER_LEVEL,
    practicesPerSubLevel: PRACTICES_PER_SUB_LEVEL,
  };
}

/* ── Practices ─────────────────────────────────────────────────────────── */

export interface CurriculumMetric {
  id: string;
  dimensionKey: string;
  evidence: CurriculumEvidence;
}

export interface CurriculumPractice {
  /** `${domainId}.${level}.${subLevel}.${index}` */
  id: string;
  domainId: PracticeId;
  domainLabel: string;
  level: number;
  levelName: string;
  subLevel: number;
  stage: CurriculumStage;
  index: number;
  title: string;
  instructions: string[];
  durationMinutes: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** A real step-widget id from the shared catalog. */
  widgetId: string;
  widgetLabel: string;
  completionCriteria: string;
  metrics: CurriculumMetric[];
  prerequisites: string[];
  progression: string[];
  vLevelRange: [number, number];
}

export function curriculumPracticeId(domainId: PracticeId, level: number, subLevel: number, index: number): string {
  return `${domainId}.${level}.${subLevel}.${index}`;
}

export interface CurriculumPracticeIdParts {
  domainId: PracticeId;
  level: number;
  subLevel: number;
  index: number;
}

export function parseCurriculumPracticeId(id: string): CurriculumPracticeIdParts | null {
  const parts = id.split(".");
  if (parts.length !== 4) return null;
  const [domainId, level, subLevel, index] = parts;
  if (!DOMAIN_BY_ID.has(domainId as PracticeId)) return null;
  const parsed = { level: Number(level), subLevel: Number(subLevel), index: Number(index) };
  if (!Number.isInteger(parsed.level) || !Number.isInteger(parsed.subLevel) || !Number.isInteger(parsed.index)) return null;
  if (parsed.level < 1 || parsed.level > LEVELS_PER_DOMAIN) return null;
  if (parsed.subLevel < 1 || parsed.subLevel > SUB_LEVELS_PER_LEVEL) return null;
  if (parsed.index < 1 || parsed.index > PRACTICES_PER_SUB_LEVEL) return null;
  return { domainId: domainId as PracticeId, ...parsed };
}

const PRACTICE_MINUTES = [2, 3, 2, 4, 3, 2, 5, 3, 4, 6];

export function curriculumPractice(
  domainId: PracticeId,
  level: number,
  subLevel: number,
  index: number,
): CurriculumPractice {
  const domain = DOMAIN_BY_ID.get(domainId);
  if (!domain) throw new Error(`Unknown curriculum domain: ${domainId}`);
  const levelInfo = curriculumLevel(domainId, level);
  const stage = DEEPENING_STAGES[clamp(Math.round(subLevel), 1, SUB_LEVELS_PER_LEVEL) - 1];
  const widget = pickCurriculumWidget(domainId, levelInfo.level, stage.index, index);
  const durationMinutes = PRACTICE_MINUTES[(stage.index + index - 2) % PRACTICE_MINUTES.length] + Math.floor(levelInfo.level / 40);
  const difficulty = clamp(
    Math.ceil((levelInfo.level / LEVELS_PER_DOMAIN) * 3) + Math.ceil(stage.index / 5) + (index > 7 ? 1 : 0),
    1,
    5,
  ) as 1 | 2 | 3 | 4 | 5;
  const id = curriculumPracticeId(domainId, levelInfo.level, stage.index, index);

  const prerequisites: string[] = [];
  if (index > 1) {
    prerequisites.push(curriculumPracticeId(domainId, levelInfo.level, stage.index, index - 1));
    if (index > 2) prerequisites.push(curriculumPracticeId(domainId, levelInfo.level, stage.index, index - 2));
  } else if (stage.index > 1) {
    prerequisites.push(curriculumPracticeId(domainId, levelInfo.level, stage.index - 1, PRACTICES_PER_SUB_LEVEL));
  } else if (levelInfo.level > 1) {
    prerequisites.push(curriculumPracticeId(domainId, levelInfo.level - 1, SUB_LEVELS_PER_LEVEL, PRACTICES_PER_SUB_LEVEL));
  }

  const progression: string[] = [];
  if (index < PRACTICES_PER_SUB_LEVEL) {
    progression.push(curriculumPracticeId(domainId, levelInfo.level, stage.index, index + 1));
  } else if (stage.index < SUB_LEVELS_PER_LEVEL) {
    progression.push(curriculumPracticeId(domainId, levelInfo.level, stage.index + 1, 1));
  } else if (levelInfo.level < LEVELS_PER_DOMAIN) {
    progression.push(curriculumPracticeId(domainId, levelInfo.level + 1, 1, 1));
  }

  const dimensionKeys = domain.dimensions;
  const primaryDimension = dimensionKeys[(stage.index + index) % dimensionKeys.length];

  return {
    id,
    domainId,
    domainLabel: domain.label,
    level: levelInfo.level,
    levelName: levelInfo.name,
    subLevel: stage.index,
    stage,
    index,
    title: `${stage.name} — ${levelInfo.focus.name} (${index}/10)`,
    instructions: [
      `${stage.cue} This is ${domain.label.toLowerCase()}, level ${levelInfo.level}, sub-level ${stage.index} (${stage.name}).`,
      `You will run ${widget.label} for about ${durationMinutes} minutes. ${widget.description}`,
      levelInfo.focus.description,
    ],
    durationMinutes,
    difficulty,
    widgetId: widget.id,
    widgetLabel: widget.label,
    completionCriteria: `${stage.completion} ${widget.label} must finish on its own; no skipping the last minute.`,
    metrics: [
      { id: `${domainId}_primary`, dimensionKey: primaryDimension, evidence: "self_report" },
      { id: `${domainId}_observed`, dimensionKey: `${primaryDimension}_observed`, evidence: "observed" },
    ],
    prerequisites,
    progression,
    vLevelRange: [levelInfo.vLevelMin, levelInfo.vLevelMax],
  };
}

export function getCurriculumPractice(id: string): CurriculumPractice | null {
  const parts = parseCurriculumPracticeId(id);
  if (!parts) return null;
  return curriculumPractice(parts.domainId, parts.level, parts.subLevel, parts.index);
}

export function listSubLevels(domainId: PracticeId, level: number): CurriculumStage[] {
  return DEEPENING_STAGES.map((stage) => ({ ...stage, index: stage.index }));
}

export function listSubLevelPractices(domainId: PracticeId, level: number, subLevel: number): CurriculumPractice[] {
  return Array.from({ length: PRACTICES_PER_SUB_LEVEL }, (_, offset) =>
    curriculumPractice(domainId, level, subLevel, offset + 1),
  );
}

/* ── Progression rules ─────────────────────────────────────────────────── */

export interface CurriculumProgress {
  completed: string[];
}

/**
 * Prerequisites are real, not decorative:
 *  - practice p needs p-1 (and p-2 once past the second practice)
 *  - the first practice of a sub-level needs the previous sub-level sealed
 *  - the first practice of a level needs the previous level sealed
 * A practice is unlocked when every prerequisite is in `completed`.
 */
export function isCurriculumPracticeUnlocked(practice: CurriculumPractice, progress: CurriculumProgress): boolean {
  const done = new Set(progress.completed);
  return practice.prerequisites.every((prerequisite) => done.has(prerequisite));
}

/** Next unlocked practice for a domain, or the first unsealed one. */
export function nextCurriculumPractice(
  domainId: PracticeId,
  progress: CurriculumProgress,
  startLevel = 1,
): CurriculumPractice {
  const done = new Set(progress.completed);
  for (let level = clamp(startLevel, 1, LEVELS_PER_DOMAIN); level <= LEVELS_PER_DOMAIN; level += 1) {
    for (let subLevel = 1; subLevel <= SUB_LEVELS_PER_LEVEL; subLevel += 1) {
      for (let index = 1; index <= PRACTICES_PER_SUB_LEVEL; index += 1) {
        const practice = curriculumPractice(domainId, level, subLevel, index);
        if (!done.has(practice.id) && isCurriculumPracticeUnlocked(practice, progress)) return practice;
      }
    }
  }
  return curriculumPractice(domainId, LEVELS_PER_DOMAIN, SUB_LEVELS_PER_LEVEL, PRACTICES_PER_SUB_LEVEL);
}

/* ── Sessions ──────────────────────────────────────────────────────────── */

export interface CurriculumSessionStep {
  role: "arrive" | "practice" | "integrate" | "close";
  practice: CurriculumPractice;
}

export interface CurriculumSession {
  id: string;
  title: string;
  steps: CurriculumSessionStep[];
  totalMinutes: number;
  domainIds: PracticeId[];
  vLevel: number;
  band: string;
  rationale: string;
}

export interface ComposeCurriculumSessionInput {
  /** Stored band 0–10 or canonical V1–V21; both are accepted. */
  vLevel?: number;
  /** Partial Living Human Model — lower is weaker, and weaker draws practice. */
  humanModel?: Partial<Record<string, number>>;
  lifeDomain?: string;
  /** ISO date used to make "today" deterministic. */
  date?: string;
  minutes?: number;
}

const V_BAND_NAMES = [
  "The Sleeper",
  "The Questioner",
  "The Observer",
  "The Alchemist",
  "The Navigator",
  "The Architect",
  "The Channel",
  "The Rishi",
  "The Jagadguru",
  "The Avatar",
  "The Absolute",
];

/** Which practice domains answer a weak human-model dimension. */
const DIMENSION_DOMAINS: Record<string, PracticeId[]> = {
  attention_continuity: ["observation", "raja"],
  attention_control: ["neuroscience", "observation"],
  sensory_clarity: ["observation", "body"],
  witness_stability: ["witnessing", "raja"],
  reactivity_latency: ["witnessing", "emotional-healing"],
  equanimity: ["raja", "witnessing"],
  inquiry_depth: ["self-inquiry", "jnana"],
  self_inquiry_depth: ["self-inquiry", "jnana"],
  self_compassion: ["emotional-healing", "bhakti"],
  emotion_granularity: ["emotional-healing", "self-inquiry"],
  somatic_clarity: ["body", "health"],
  interoception: ["body", "neuroscience"],
  relational_clarity: ["relationship", "karma"],
  attunement: ["relationship", "bhakti"],
  purpose_alignment: ["work-career", "karma"],
  flow_frequency: ["work-career", "raja"],
  scarcity_load: ["finance", "loop-dissolution"],
  gratitude: ["bhakti", "emotional-healing"],
  sleep_regularity: ["health", "body"],
  pattern_recognition: ["loop-dissolution", "witnessing"],
  devotional_openness: ["bhakti", "raja"],
};

const LIFE_DOMAIN_PRACTICES: Record<string, PracticeId[]> = {
  work: ["work-career", "karma"],
  family: ["relationship", "emotional-healing"],
  health: ["health", "body"],
  money: ["finance", "loop-dissolution"],
  creativity: ["neuroscience", "raja"],
  spirituality: ["bhakti", "jnana"],
  relationships: ["relationship", "bhakti"],
  inner_growth: ["self-inquiry", "observation"],
};

function weakestModelDomains(humanModel?: Partial<Record<string, number>>): PracticeId[] {
  if (!humanModel) return [];
  const entries = Object.entries(humanModel).filter(([, value]) => typeof value === "number");
  entries.sort((a, b) => (a[1] as number) - (b[1] as number));
  const picks: PracticeId[] = [];
  for (const [key] of entries.slice(0, 4)) {
    const mapped = DIMENSION_DOMAINS[key];
    if (mapped) picks.push(...mapped);
  }
  return picks;
}

export function composeCurriculumSession(input: ComposeCurriculumSessionInput = {}): CurriculumSession {
  const storedBand = input.vLevel ?? 3;
  const band = clamp(Math.floor(storedBand), 0, 10);
  const vLevel = vLevelForCurriculumLevel(curriculumLevelForVLevel(storedBand));
  const level = curriculumLevelForVLevel(storedBand);
  const dateKey = (input.date ?? new Date().toISOString()).slice(0, 10);

  const desire = input.minutes ?? 11;
  const perDomainMinutes = desire >= 16 ? 4 : 3;

  const domainPriority: PracticeId[] = [];
  const push = (ids: PracticeId[]) => ids.forEach((id) => {
    if (!domainPriority.includes(id)) domainPriority.push(id);
  });
  push(weakestModelDomains(input.humanModel));
  if (input.lifeDomain) push(LIFE_DOMAIN_PRACTICES[input.lifeDomain] ?? []);
  push(["observation", "witnessing", "body", "bhakti", "self-inquiry", "raja"]);

  const chosen = domainPriority.slice(0, 3);
  const seed = hash(`${dateKey}:${storedBand}:${chosen.join(",")}`);

  const buildStep = (role: CurriculumSessionStep["role"], domainId: PracticeId, offset: number): CurriculumSessionStep => {
    const subLevel = clamp(1 + ((seed + offset * 3) % 6), 1, SUB_LEVELS_PER_LEVEL);
    const index = clamp(1 + ((seed + offset * 7) % PRACTICES_PER_SUB_LEVEL), 1, PRACTICES_PER_SUB_LEVEL);
    const practice = curriculumPractice(domainId, level, subLevel, index);
    return {
      role,
      practice: { ...practice, durationMinutes: role === "practice" ? perDomainMinutes : practice.durationMinutes },
    };
  };

  const steps: CurriculumSessionStep[] = [
    buildStep("arrive", "observation", 1),
    buildStep("practice", chosen[0], 2),
    buildStep("practice", chosen[1] ?? "witnessing", 3),
    buildStep("practice", chosen[2] ?? "body", 4),
    buildStep("integrate", "neuroscience", 5),
    buildStep("close", "raja", 6),
  ];

  const domainIds = Array.from(new Set(steps.map((step) => step.practice.domainId)));
  const totalMinutes = steps.reduce((total, step) => total + step.practice.durationMinutes, 0);
  const weakest = weakestModelDomains(input.humanModel)[0] ?? chosen[0];

  return {
    id: `curriculum-session:${dateKey}:${band}:${chosen.join("-")}`,
    title: `${DEEPENING_STAGES[steps[1].practice.subLevel - 1].name} in ${domainLabel(weakest)}`,
    steps,
    totalMinutes,
    domainIds,
    vLevel,
    band: V_BAND_NAMES[band],
    rationale: `Level ${level} of the curriculum, chosen for V-Level band ${band} (${V_BAND_NAMES[band]}) and the weakest measured dimensions.`,
  };
}

export function todaysCurriculumSession(input: Omit<ComposeCurriculumSessionInput, "date"> = {}): CurriculumSession {
  return composeCurriculumSession(input);
}

function domainLabel(id: PracticeId): string {
  return DOMAIN_BY_ID.get(id)?.label ?? id;
}

/* ── Library totals ────────────────────────────────────────────────────── */

export interface CurriculumStats {
  domains: number;
  levelsPerDomain: number;
  subLevelsPerLevel: number;
  practicesPerSubLevel: number;
  practicesPerDomain: number;
  totalPractices: number;
  authoredWidgets: number;
}

export function curriculumStats(): CurriculumStats {
  return {
    domains: CURRICULUM_DOMAINS.length,
    levelsPerDomain: LEVELS_PER_DOMAIN,
    subLevelsPerLevel: SUB_LEVELS_PER_LEVEL,
    practicesPerSubLevel: PRACTICES_PER_SUB_LEVEL,
    practicesPerDomain: PRACTICES_PER_DOMAIN,
    totalPractices: CURRICULUM_DOMAINS.length * PRACTICES_PER_DOMAIN,
    authoredWidgets: STEP_WIDGETS.length,
  };
}

/** True when the id names a real catalog widget — used by tests and the UI. */
export function curriculumWidgetExists(widgetId: string): boolean {
  return Boolean(getStepWidget(widgetId));
}
