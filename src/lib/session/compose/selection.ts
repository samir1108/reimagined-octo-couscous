/**
 * selection.ts — metadata-aware widget selection (E1).
 *
 * The engines used to pick from their pool with only "already used" in mind,
 * which is how a can't-sleep sitting could open with "Start a Micro-Act" and a
 * crisis sitting could land on "Pause with Anger". Selection now reads the
 * widget's own metadata (family, engine, intensity, tags) together with the
 * sitting's context (gate, energy, role, grounding, objective/universe).
 *
 * It is still a pick, not a lookup: the candidates within a small band of the
 * best score are chosen from with the seeded RNG, so variety survives.
 */

import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import type { StepWidgetDefinition, WidgetEngine, WidgetFamily } from "@/lib/session-shell/widgets/types";
import { pick } from "./seededRandom";
import type { ComposerSnapshot, PersonalizationSignal, SlotContext, StepEngineId } from "./types";

/** Practice id → widget families that carry that practice. */
const PRACTICE_FAMILIES: Record<string, WidgetFamily[]> = {
  observation: ["stillness", "mind"],
  witnessing: ["stillness", "mind"],
  "self-inquiry": ["mind", "shadow"],
  breath: ["breath"],
  body: ["body", "movement"],
  bhakti: ["devotion", "heart", "sound"],
  karma: ["integration", "focus"],
  jnana: ["mind", "stillness"],
  raja: ["focus", "body", "breath"],
  kriya: ["energy", "movement", "breath"],
  tantra: ["energy", "body"],
  neuroscience: ["focus", "mind"],
  relationship: ["relational", "heart"],
  "work-career": ["focus", "integration"],
  finance: ["focus", "integration"],
  health: ["body", "breath"],
  "emotional-healing": ["heart", "shadow", "relational"],
  "loop-dissolution": ["mind", "stillness"],
};

/** Yoga path → widget families that carry that path. */
const PATH_FAMILIES: Record<string, WidgetFamily[]> = {
  raja: ["focus", "body", "breath"],
  bhakti: ["devotion", "heart", "sound"],
  jnana: ["mind", "stillness"],
  karma: ["integration", "focus"],
};

/** Life domain → widget families that serve it. */
const LIFE_DOMAIN_FAMILIES: Record<string, WidgetFamily[]> = {
  work: ["focus", "integration"],
  family: ["relational", "heart"],
  health: ["body", "breath", "sleep"],
  money: ["focus", "integration"],
  creativity: ["sound", "movement", "devotion"],
  spirituality: ["stillness", "devotion", "nature"],
  relationships: ["relational", "heart"],
  social: ["relational", "heart"],
  inner_growth: ["mind", "shadow", "stillness"],
};

/** Dimension key / mirror key → families that work it (salience bridge). */
function familiesForPriorityKey(key: string): WidgetFamily[] {
  const k = key.toLowerCase();
  if (/(body|posture|mobility|flexib|strength|stamina|sleep|recovery|physical)/.test(k)) {
    return ["body", "movement", "sleep", "breath"];
  }
  if (/(breath|prana|energy)/.test(k)) return ["breath", "body"];
  if (/(emotion|feel|compassion|empathy|heart|grief)/.test(k)) return ["heart", "shadow", "relational"];
  if (/(relation|communication|trust|boundar|social|conflict)/.test(k)) return ["relational", "heart"];
  if (/(belief|shadow|identity|ego|conditioning|fear|conflict)/.test(k)) return ["shadow", "mind"];
  if (/(purpose|meaning|dharma|discipline|consistency|time|career|finance|execution|action|behaviour)/.test(k)) {
    return ["integration", "focus"];
  }
  if (/(creativ|imagination|sound|expression|curiosity)/.test(k)) return ["sound", "movement"];
  if (/(spirit|devotion|surrender|faith|wisdom|existential|mortality|values)/.test(k)) {
    return ["devotion", "stillness", "nature"];
  }
  if (/(attention|memory|thought|logic|learning|decision|focus|cognitive|intelligence)/.test(k)) {
    return ["mind", "focus"];
  }
  if (/(awareness|presence|witness|observation|inquiry|silence|meditation)/.test(k)) {
    return ["stillness", "mind"];
  }
  return [];
}

/** Salience (top-3 priority) → additive family weights. */
function priorityWeights(
  priorityMirrors: ReadonlyArray<{ id: string; score: number }> | null | undefined,
): Partial<Record<WidgetFamily, number>> {
  const weights: Partial<Record<WidgetFamily, number>> = {};
  for (const mirror of priorityMirrors ?? []) {
    const score = Math.max(0, Math.min(1, Number(mirror.score) || 0)) * 1.5;
    if (score <= 0) continue;
    let families: WidgetFamily[] = [];
    const id = String(mirror.id);
    if (id.startsWith("loop:")) {
      const prefix = id.slice(5).toUpperCase().match(/^([A-Z]{2,5})/)?.[1] ?? "";
      families = LOOP_PREFIX_FAMILIES[prefix] ?? [];
    } else if (id.startsWith("life:")) {
      families = LIFE_DOMAIN_FAMILIES[id.slice(5)] ?? [];
    } else if (id.startsWith("dimension:")) {
      families = familiesForPriorityKey(id.slice(10));
    } else {
      families = familiesForPriorityKey(id);
    }
    for (const family of families) weights[family] = (weights[family] ?? 0) + score;
  }
  return weights;
}

/** Loop-family prefix (e.g. "VAL" in VAL001) → families that work it. */
const LOOP_PREFIX_FAMILIES: Record<string, WidgetFamily[]> = {
  ATT: ["stillness", "focus"],
  VAL: ["mind", "stillness"],
  EGO: ["shadow", "mind"],
  REC: ["integration", "focus"],
  WRK: ["focus", "integration"],
  EMO: ["heart", "relational"],
  BUR: ["breath", "body"],
  BIO: ["body", "breath"],
  FEA: ["breath", "body"],
  REL: ["relational", "heart"],
  SLEEP: ["sleep", "breath"],
  AUT: ["focus", "mind"],
  PER: ["shadow", "mind"],
  IDE: ["shadow", "mind"],
  MON: ["focus", "integration"],
  MONEY: ["focus", "integration"],
};

/** Consciousness dimension → widget families that work that dimension. */
const DIMENSION_FAMILIES: Record<string, WidgetFamily[]> = {
  thought: ["mind", "stillness"],
  emotion: ["heart", "relational", "shadow"],
  body: ["body", "movement", "breath"],
  action: ["focus", "integration", "energy"],
  connection: ["relational", "heart", "devotion"],
  spirit: ["stillness", "nature", "devotion"],
};

/**
 * Composer engine → catalog widget engines. Used when the blog knowledge graph
 * prefers an engine for this sitting: the matching widgets get a selection
 * bonus in every one of the twelve engines.
 */
export const STEP_ENGINE_WIDGET_ENGINES: Record<StepEngineId, readonly WidgetEngine[]> = {
  observation: ["observation"],
  inquiry: ["inquiry"],
  reflection: ["reflection", "writing"],
  exploration: ["visualization", "observation", "selection"],
  mapping: ["body_map", "checklist", "selection"],
  simulation: ["visualization", "selection", "emotion"],
  practice: ["timer", "jap", "breath", "checklist", "guided", "intention"],
  dialogue: ["writing", "reflection", "selection", "emotion"],
  learning: ["writing", "reflection", "observation"],
  integration: ["reflection", "writing", "intention", "checklist"],
  body: ["body_map", "breath", "guided"],
  emotion: ["emotion", "body_map", "writing"],
};

/** Widgets that ground the body and the senses; safe for crisis/rest sittings. */
export const GROUNDING_IDS = new Set<string>([
  "body_ground_close",
  "body_contact_sensation",
  "body_scan_sensation",
  "body_orientation",
  "body_palms",
  "body_seat",
  "body_hands",
  "body_tension",
  "body_release",
  "body_posture",
  "body_shoulders",
  "body_jaw",
  "body_balance",
  "move_chair_press",
  "arrival_posture",
  "sense_anchor_choice",
  "breath_comfortable_pace",
  "breath_long_exhale",
  "breath_sigh",
  "breath_hum",
  "rest_stop",
  "rest_comfort",
  "rest_breath",
]);

interface SemanticRule {
  match: RegExp;
  families: WidgetFamily[];
  weight: number;
}

const SEMANTIC_RULES: SemanticRule[] = [
  { match: /\b(sleep|insomnia|bedtime|bed|awake|restless)\b/, families: ["sleep", "stillness"], weight: 4 },
  { match: /\b(anxi\w*|panic\w*|worry|worried|overwhelm\w*|nervous|fear\w*|stress\w*)\b/, families: ["breath", "body", "stillness"], weight: 2.5 },
  { match: /\b(anger|angry|rage|irritat\w*|frustrat\w*|resent\w*)\b/, families: ["body", "breath", "stillness"], weight: 2 },
  { match: /\b(grief|loss|sad\w*|lonel\w*|heartbreak|hurt)\b/, families: ["heart", "relational"], weight: 2.5 },
  { match: /\b(relationship\w*|partner|marriage|family|friend\w*|conflict|argument|conversation)\b/, families: ["relational", "heart"], weight: 2.5 },
  { match: /\b(focus|attention|distract\w*|concentrat\w*|procrastinat\w*|scattered)\b/, families: ["focus", "stillness"], weight: 2.5 },
  { match: /\b(work|job|career|deadline|boss|money|finance\w*|salary|business)\b/, families: ["focus", "integration", "mind"], weight: 2 },
  { match: /\b(creativ\w*|art|idea\w*|stuck|block)\b/, families: ["mind", "nature", "movement"], weight: 2 },
  { match: /\b(purpose|meaning|direction|values|decision|choice)\b/, families: ["integration", "devotion", "stillness"], weight: 2 },
  { match: /\b(pain|ache|sick|health|somati\w*|tension|breath)\b/, families: ["body", "breath"], weight: 2.5 },
  { match: /\b(devotion\w*|prayer|faith|surrender|gratitude|thanks)\b/, families: ["devotion", "heart", "sound"], weight: 2.5 },
  { match: /\b(ground\w*|safe\w*|numb|dissociat\w*)\b/, families: ["body", "breath"], weight: 2.5 },
];

const SLEEP_INTENT = /\b(sleep|insomnia|bedtime|bed|can't sleep|cant sleep|awake)\b|\bnight\b.*\b(rest|sleep|wind)\b/;
const CALM_FAMILIES = new Set<WidgetFamily>(["stillness", "breath", "body", "nature"]);
const ACTIVE_FAMILIES = new Set<WidgetFamily>(["energy", "movement", "challenge", "focus"]);
const SLEEP_ID = /(sleep|rest|unload|stillness|wind)/i;

/** Lowercased tag sets, built once per widget (selection runs on every slot). */
const TAG_CACHE = new Map<string, Set<string>>();
function tagSet(widget: StepWidgetDefinition): Set<string> {
  let tags = TAG_CACHE.get(widget.id);
  if (!tags) {
    tags = new Set(widget.tags.map((tag) => tag.toLowerCase()));
    TAG_CACHE.set(widget.id, tags);
  }
  return tags;
}

/** Context-derived constants evaluated once per selection, not once per widget. */
interface Pre {
  gate: string;
  energy: string;
  weights: Partial<Record<WidgetFamily, number>>;
  sleepIntent: boolean;
  preferredFamilies: Set<WidgetFamily>;
  preferredEngines: Set<WidgetEngine>;
  /** Mirror-calibrated family weights (practice bias, stress, dimension drift). */
  personalWeights: Partial<Record<WidgetFamily, number>>;
  /** Mirror tag vocabulary (e.g. "sleep", "anxiety") for widget tag affinity. */
  personalTags: Set<string>;
  /** Salience-derived family weights (top-3 priority mirrors). */
  priorityWeights: Partial<Record<WidgetFamily, number>>;
}

function personalWeights(
  personalization: PersonalizationSignal | null | undefined,
  userData: ComposerSnapshot | null | undefined,
): Partial<Record<WidgetFamily, number>> {
  const weights: Partial<Record<WidgetFamily, number>> = {};
  const add = (family: WidgetFamily, delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    weights[family] = (weights[family] ?? 0) + delta;
  };
  if (personalization) {
    for (const [practice, bias] of Object.entries(personalization.practiceBias ?? {})) {
      const strength = Math.max(0, Number(bias) || 0);
      if (strength <= 0) continue;
      for (const family of PRACTICE_FAMILIES[practice] ?? []) add(family, Math.min(2.5, strength * 2.5));
    }
    for (const stressed of personalization.domainStress ?? []) {
      for (const family of PRACTICE_FAMILIES[stressed.practiceId] ?? []) add(family, 1.2);
    }
    for (const signal of personalization.dimensionSignals ?? []) {
      // Negative delta = a dimension losing ground: work it a little more.
      if (Number(signal.delta) >= 0) continue;
      for (const family of DIMENSION_FAMILIES[signal.dimension] ?? []) add(family, 1.0);
    }
  }
  if (userData) {
    // Weak dimension band (< 4 / 10) → work that dimension more.
    for (const [dimension, band] of Object.entries(userData.dimensionBands ?? {})) {
      const value = Number(band);
      if (!Number.isFinite(value) || value >= 4) continue;
      const deficit = Math.min(2, 4 - value);
      for (const family of DIMENSION_FAMILIES[dimension] ?? []) add(family, deficit * 0.6);
    }
    // Active loops → the families that loosen them.
    for (const loopId of userData.loops ?? []) {
      const prefix = String(loopId).toUpperCase().match(/^([A-Z]{2,5})/)?.[1] ?? "";
      for (const family of LOOP_PREFIX_FAMILIES[prefix] ?? []) add(family, 0.8);
    }
    // Reported body state → body/breath practice.
    if (typeof userData.body === "string" && userData.body.trim().length > 0) {
      for (const family of ["body", "breath"] as WidgetFamily[]) add(family, 1.2);
    }
    // Yoga path strength → its families (0–10 scale → up to +1.2).
    for (const [path, level] of Object.entries(userData.paths ?? {})) {
      const value = Number(level);
      if (!Number.isFinite(value) || value <= 0) continue;
      for (const family of PATH_FAMILIES[path] ?? []) add(family, Math.min(1.2, (value / 10) * 1.2));
    }
    // Stressed life domains → the families that serve them.
    for (const domain of userData.lifeDomains ?? []) {
      if (!domain.stressed) continue;
      for (const family of LIFE_DOMAIN_FAMILIES[domain.id] ?? []) add(family, 1.0);
    }
    // A low practice level in a path (e.g. observation L0) never leans on that
    // practice's demanding families; weak 100-dim groups ride in the snapshot.
  }
  return weights;
}

function precompute(ctx: SlotContext): Pre {
  const preferredFamilies = new Set<WidgetFamily>(ctx.preferredFamilies ?? []);
  const preferredEngines = new Set<WidgetEngine>();
  for (const engine of ctx.preferredEngines ?? []) {
    for (const widgetEngine of STEP_ENGINE_WIDGET_ENGINES[engine] ?? []) preferredEngines.add(widgetEngine);
  }
  const gate = String(ctx.gate ?? "").toLowerCase();
  const energy = String(ctx.energy ?? "").toLowerCase();
  const intent = `${ctx.objective ?? ""} ${ctx.universe ?? ""}`.toLowerCase();
  const weights: Partial<Record<WidgetFamily, number>> = {};
  for (const rule of SEMANTIC_RULES) {
    if (!rule.match.test(intent)) continue;
    for (const family of rule.families) weights[family] = (weights[family] ?? 0) + rule.weight;
  }
  const sleepIntent = SLEEP_INTENT.test(intent);
  if (sleepIntent) {
    weights.sleep = (weights.sleep ?? 0) + 4;
    weights.energy = (weights.energy ?? 0) - 3;
    weights.challenge = (weights.challenge ?? 0) - 3;
  }
  return {
    gate,
    energy,
    weights,
    sleepIntent,
    preferredFamilies,
    preferredEngines,
    personalWeights: personalWeights(ctx.personalization, ctx.userData),
    personalTags: new Set((ctx.personalization?.tags ?? []).map((tag) => tag.toLowerCase())),
    priorityWeights: priorityWeights(ctx.priorityMirrors),
  };
}

function score(widget: StepWidgetDefinition | undefined, ctx: SlotContext, pre: Pre): number {
  if (!widget) return -100;
  let score = 0;
  const tags = tagSet(widget);
  const { gate, energy } = pre;

  // Intensity agreement: gentle sittings should not receive demanding widgets.
  if (widget.intensity > ctx.intensity) score -= (widget.intensity - ctx.intensity) * 5;
  else score -= Math.abs(ctx.intensity - widget.intensity) * 0.4;

  // Gate: explicit tag first, then the rhythm of the hour.
  if (gate && gate !== "any") {
    if (tags.has(gate)) score += 4;
    if (gate === "night") {
      if (widget.family === "sleep" || widget.family === "stillness") score += 3;
      if (widget.family === "energy" || widget.family === "challenge") score -= 4;
      if (widget.engine === "breath_hold") score -= 3;
    } else if (gate === "morning") {
      if (widget.family === "energy" || widget.family === "focus") score += 2;
      if (widget.family === "sleep") score -= 3;
      if (widget.family === "stillness") score += 1;
    } else if (gate === "evening") {
      if (widget.family === "heart" || widget.family === "stillness" || widget.family === "integration") score += 2;
      if (widget.family === "challenge") score -= 3;
    } else if (gate === "midday") {
      if (widget.family === "focus") score += 2;
      if (widget.family === "sleep") score -= 3;
    }
  }

  // Energy: explicit tag, then effort expectations.
  if (energy) {
    if (tags.has(energy)) score += 3;
    if (energy === "low") {
      if (widget.intensity > 2) score -= 4;
      if (CALM_FAMILIES.has(widget.family)) score += 1;
    } else if (energy === "high") {
      if (ACTIVE_FAMILIES.has(widget.family)) score += 2;
      if (widget.engine === "breath_hold") score += 1;
    }
  }

  // Role rhythm: openings settle, closings integrate, expression relates.
  if (ctx.role === "arrive" || ctx.role === "settle") {
    if (CALM_FAMILIES.has(widget.family)) score += 1.5;
    if (widget.intensity > 2) score -= 2;
  } else if (ctx.role === "integrate") {
    if (widget.family === "integration" || widget.family === "relational" || widget.family === "mind") score += 1.5;
  } else if (ctx.role === "express") {
    if (widget.family === "relational" || widget.family === "heart" || widget.family === "mind") score += 1;
  }

  // Grounding sittings: known grounding practices first; never arousing work.
  if (ctx.groundingOnly) {
    if (GROUNDING_IDS.has(widget.id)) score += 6;
    if (widget.family === "challenge" || widget.family === "energy") score -= 6;
    if (widget.family === "body" || widget.family === "breath" || widget.family === "stillness") score += 2;
    if (widget.engine === "breath_hold" || tags.has("breath_hold")) score -= 10;
  }

  // Intent / universe affinity — the words the reader actually used.
  score += pre.weights[widget.family] ?? 0;
  // Mirror personalization: practice bias, stressed domains and a falling
  // dimension pull the sitting toward the families that work them. Additive:
  // safety filters and the gentle ceiling still ran before scoring.
  score += pre.personalWeights[widget.family] ?? 0;
  score += pre.priorityWeights[widget.family] ?? 0;
  if (pre.personalTags.size > 0) {
    let tagHits = 0;
    for (const tag of tags) if (pre.personalTags.has(tag)) tagHits += 1;
    if (tagHits > 0) score += Math.min(2, tagHits * 0.8);
  }
  if (pre.sleepIntent && SLEEP_ID.test(widget.id)) score += 2;

  // Blog knowledge affinity (when a blog concept matched): the concept's
  // session domains pick preferred widget families + engines for every engine.
  if (pre.preferredFamilies.has(widget.family)) score += 2.2;
  const engineAffinity =
    widget.engine === "v2"
      ? ([...tags].find((tag) => tag.startsWith("engine:"))?.slice(7) as WidgetEngine | undefined)
      : widget.engine;
  if (engineAffinity && pre.preferredEngines.has(engineAffinity)) score += 2.0;

  return score;
}

/** How well a widget fits the sitting it is being considered for. Higher is better. */
export function scoreWidgetForContext(widget: StepWidgetDefinition | undefined, ctx: SlotContext): number {
  return score(widget, ctx, precompute(ctx));
}

/**
 * Pick a widget from an engine's pool for this slot context.
 *
 * Hard ceiling first: if the pool holds widgets gentle enough for the reader's
 * intensity, the ones above it are removed before scoring. Within the best
 * scoring band the seeded pick keeps the sitting from being a lookup table.
 */
export function selectWidgetForContext(pool: readonly string[], ctx: SlotContext, seed: string): string {
  const candidates = pool.map((id) => ({ id, widget: getStepWidget(id) }));
  const fresh = candidates.filter((c) => !ctx.avoid.includes(c.id));
  let usable = fresh.length > 0 ? fresh : candidates;

  if (usable.length === 0) return pool[0] ?? "";

  const gentle = usable.filter((c) => (c.widget?.intensity ?? 3) <= ctx.intensity);
  if (gentle.length > 0) usable = gentle;

  if (ctx.groundingOnly) {
    const calm = usable.filter(
      (c) =>
        (c.widget?.intensity ?? 3) <= 2 &&
        c.widget?.family !== "challenge" &&
        c.widget?.family !== "energy" &&
        !c.widget?.tags.includes("breath_hold"),
    );
    if (calm.length > 0) usable = calm;
  }

  const pre = precompute(ctx);
  let best = -Infinity;
  const scored = usable.map((c) => {
    const value = score(c.widget, ctx, pre);
    if (value > best) best = value;
    return { id: c.id, score: value };
  });
  const band = 1.5;
  const top = scored.filter((s) => s.score >= best - band).map((s) => s.id);
  return pick(top.length > 0 ? top : usable.map((c) => c.id), seed);
}
