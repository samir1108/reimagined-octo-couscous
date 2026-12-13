/**
 * Arcs — the shape a sitting takes.
 *
 * A universe answers *what kind of sit*; an arc answers *what happens in it*.
 * Twenty-five universe arcs, one crisis arc, and a mapper that turns any
 * framework's phases into an arc, so a sitting always has a shape even when
 * the library has no match.
 *
 * An arc is a template, not a plan: `expandArc` grows or shrinks its middle to
 * the step count the reader's time actually allows, and never drops the first
 * or the last slot.
 */

import { UNIVERSES } from "@/lib/session/library/universes";
import type { SlotRole, StepEngineId, SessionInput } from "./types";

export interface ArcTemplate {
  /** Universe id, framework id, or `_default` / `crisis_ground`. */
  id: string;
  label: string;
  objective: string;
  safety?: string;
  groundingOnly?: boolean;
  /**
   * Catalog widget engines this arc must never contain (e.g. breath holds on
   * the sleep arc, whose safety line already forbids them in prose). Enforced
   * at widget-pick time by the architect, not left as copy.
   */
  excludeWidgetEngines?: readonly string[];
  /** The ideal shape. First slot opens, last slot closes. */
  slots: SlotRole[];
  /** Preferred engine per slot, same length as `slots`. */
  engines: (StepEngineId | null)[];
  /** Roles used to grow the arc when there is time for more. */
  flexRoles: SlotRole[];
  flexEngines: (StepEngineId | null)[];
  /** The smallest sitting this arc can be shrunk to. */
  minSteps: number;
}

type RoleKey = Record<string, SlotRole>;

/** Framework phase names → slot roles. Anything unrecognised becomes explore. */
const PHASE_ROLE: RoleKey = {
  arrive: "arrive",
  opening: "arrive",
  begin: "arrive",
  unload: "settle",
  ground: "settle",
  settle: "settle",
  rest: "settle",
  release: "settle",
  soften: "settle",
  notice: "explore",
  name: "explore",
  observe: "explore",
  scan: "explore",
  open: "explore",
  allow: "explore",
  widen: "explore",
  listen: "explore",
  explore: "explore",
  orient: "explore",
  breathe: "practice",
  practice: "practice",
  act: "practice",
  offer: "practice",
  repeat: "practice",
  move: "practice",
  warm: "practice",
  question: "explore",
  contemplate: "explore",
  hold: "explore",
  write: "express",
  express: "express",
  reflect: "express",
  remember: "express",
  choose: "choose",
  select: "choose",
  repair: "choose",
  own: "choose",
  test: "choose",
  channel: "choose",
  integrate: "integrate",
  seal: "integrate",
  close: "integrate",
  carry: "integrate",
  return: "integrate",
};

export function roleForPhase(phase: string): SlotRole {
  // A phase is a phrase ("Unload the day"), and the leading verb decides it.
  const words = String(phase ?? "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  for (const word of words) {
    const key = PHASE_ROLE[word] ?? PHASE_ROLE[word.replace(/s$/, "")];
    if (key) return key;
  }
  return "explore";
}

/** Framework widget-engine names → composition engines. */
const WIDGET_ENGINE_MAP: Record<string, StepEngineId> = {
  observation: "observation",
  inquiry: "inquiry",
  reflection: "reflection",
  writing: "reflection",
  selection: "integration",
  intention: "integration",
  checklist: "mapping",
  body_map: "mapping",
  timer: "observation",
  breath: "practice",
  breath_hold: "practice",
  jap: "practice",
  audio: "practice",
  guided: "practice",
  visualization: "exploration",
  emotion: "emotion",
  movement: "body",
  draw: "exploration",
  sleep: "body",
  custom: "reflection",
};

const UNIVERSE_ARCS: Record<string, Omit<ArcTemplate, "id" | "objective">> = {
  observation: {
    label: "Observation",
    slots: ["settle", "explore", "explore", "express", "integrate"],
    engines: ["observation", "observation", "inquiry", "reflection", "integration"],
    flexRoles: ["explore", "settle"],
    flexEngines: ["observation", "inquiry", "reflection"],
    minSteps: 3,
  },
  neti_neti: {
    label: "Neti Neti",
    slots: ["arrive", "explore", "explore", "express", "integrate"],
    engines: ["integration", "inquiry", "inquiry", "reflection", "reflection"],
    flexRoles: ["explore", "choose"],
    flexEngines: ["inquiry", "reflection", "learning"],
    minSteps: 3,
  },
  self_inquiry: {
    label: "Self-Inquiry",
    slots: ["arrive", "explore", "explore", "integrate"],
    engines: ["integration", "inquiry", "inquiry", "reflection"],
    flexRoles: ["explore", "settle"],
    flexEngines: ["inquiry", "reflection", "observation"],
    minSteps: 3,
  },
  thought: {
    label: "Thought Intelligence",
    slots: ["arrive", "explore", "explore", "express", "integrate"],
    engines: ["integration", "observation", "inquiry", "reflection", "integration"],
    flexRoles: ["explore", "express"],
    flexEngines: ["observation", "inquiry", "reflection"],
    minSteps: 3,
  },
  emotion: {
    label: "Emotional Intelligence",
    safety: "Stop if a feeling becomes overwhelming; open your eyes and ground.",
    slots: ["arrive", "explore", "express", "choose", "integrate"],
    engines: ["integration", "emotion", "emotion", "reflection", "integration"],
    flexRoles: ["explore", "practice"],
    flexEngines: ["emotion", "mapping", "body"],
    minSteps: 3,
  },
  ego: {
    label: "Ego and Identity",
    slots: ["arrive", "explore", "explore", "integrate"],
    engines: ["integration", "inquiry", "reflection", "integration"],
    flexRoles: ["explore", "express"],
    flexEngines: ["inquiry", "reflection", "observation"],
    minSteps: 3,
  },
  shadow: {
    label: "Shadow Exploration",
    safety: "Not every irritation is a projection. Stop if this becomes destabilising.",
    slots: ["arrive", "explore", "express", "explore", "integrate"],
    engines: ["integration", "mapping", "reflection", "inquiry", "integration"],
    flexRoles: ["explore", "express"],
    flexEngines: ["mapping", "reflection", "emotion"],
    minSteps: 4,
  },
  memory: {
    label: "Memory and Past",
    safety: "A memory noticed is not a memory relived. Open your eyes if needed.",
    slots: ["arrive", "express", "explore", "integrate"],
    engines: ["integration", "reflection", "reflection", "integration"],
    flexRoles: ["express", "explore"],
    flexEngines: ["reflection", "learning", "emotion"],
    minSteps: 3,
  },
  body: {
    label: "Body Awareness",
    slots: ["arrive", "practice", "express", "integrate"],
    engines: ["mapping", "body", "body", "integration"],
    flexRoles: ["practice", "explore"],
    flexEngines: ["body", "mapping", "observation"],
    minSteps: 3,
  },
  breath: {
    label: "Breath and Pranayama",
    safety: "No breath holds or advanced pranayama unless separately qualified.",
    slots: ["settle", "practice", "practice", "integrate"],
    engines: ["practice", "practice", "observation", "integration"],
    flexRoles: ["practice", "settle"],
    flexEngines: ["practice", "mapping", "observation"],
    minSteps: 3,
  },
  raja: {
    label: "Raja Yoga",
    slots: ["arrive", "explore", "practice", "integrate"],
    engines: ["integration", "observation", "practice", "integration"],
    flexRoles: ["practice", "explore"],
    flexEngines: ["observation", "practice", "inquiry"],
    minSteps: 3,
  },
  jnana: {
    label: "Jnana Yoga",
    slots: ["arrive", "explore", "explore", "integrate"],
    engines: ["integration", "learning", "inquiry", "reflection"],
    flexRoles: ["explore", "express"],
    flexEngines: ["learning", "inquiry", "reflection"],
    minSteps: 3,
  },
  bhakti: {
    label: "Bhakti Yoga",
    slots: ["arrive", "practice", "express", "integrate"],
    engines: ["integration", "practice", "emotion", "integration"],
    flexRoles: ["practice", "explore"],
    flexEngines: ["practice", "emotion", "reflection"],
    minSteps: 3,
  },
  karma: {
    label: "Karma Yoga",
    slots: ["arrive", "explore", "choose", "integrate"],
    engines: ["integration", "reflection", "integration", "integration"],
    flexRoles: ["explore", "choose"],
    flexEngines: ["reflection", "integration", "inquiry"],
    minSteps: 3,
  },
  relationship: {
    label: "Relationship Intelligence",
    safety: "Leave any interaction that turns unsafe. This practice is optional.",
    slots: ["arrive", "express", "choose", "explore", "integrate"],
    engines: ["integration", "dialogue", "dialogue", "reflection", "integration"],
    flexRoles: ["express", "explore"],
    flexEngines: ["dialogue", "reflection", "simulation"],
    minSteps: 3,
  },
  focus: {
    label: "Focus and Attention",
    slots: ["arrive", "practice", "practice", "integrate"],
    engines: ["integration", "observation", "practice", "integration"],
    flexRoles: ["practice", "explore"],
    flexEngines: ["observation", "practice", "reflection"],
    minSteps: 3,
  },
  fear: {
    label: "Fear and Courage",
    safety: "No exposure is owed. Stop at the first sign of strain.",
    slots: ["settle", "explore", "choose", "integrate"],
    engines: ["mapping", "emotion", "simulation", "integration"],
    flexRoles: ["explore", "practice"],
    flexEngines: ["mapping", "emotion", "practice"],
    minSteps: 3,
  },
  desire: {
    label: "Desire and Attachment",
    slots: ["arrive", "explore", "explore", "integrate"],
    engines: ["integration", "observation", "inquiry", "reflection"],
    flexRoles: ["explore", "express"],
    flexEngines: ["observation", "inquiry", "reflection"],
    minSteps: 3,
  },
  sleep: {
    label: "Sleep and Circadian",
    safety: "No breath holds or pacing. Falling asleep is not failure.",
    // The closer is a settle, not an integration: shrinking to two steps keeps
    // first+last, and an "integrate" closer put action-planning widgets
    // ("Start a Micro-Act") at the end of a can't-sleep sitting.
    slots: ["settle", "practice", "settle", "settle"],
    engines: ["body", "practice", "body", "body"],
    flexRoles: ["settle", "practice"],
    flexEngines: ["body", "practice", "observation"],
    excludeWidgetEngines: ["breath_hold"],
    minSteps: 2,
  },
  creativity: {
    label: "Creativity and Imagination",
    slots: ["arrive", "explore", "express", "integrate"],
    engines: ["integration", "exploration", "exploration", "integration"],
    flexRoles: ["explore", "express"],
    flexEngines: ["exploration", "observation", "reflection"],
    minSteps: 3,
  },
  life: {
    label: "Life Direction",
    slots: ["arrive", "explore", "choose", "integrate"],
    engines: ["integration", "inquiry", "integration", "integration"],
    flexRoles: ["explore", "choose"],
    flexEngines: ["inquiry", "reflection", "exploration"],
    minSteps: 3,
  },
  money: {
    label: "Money and Work",
    slots: ["arrive", "explore", "choose", "integrate"],
    engines: ["integration", "reflection", "inquiry", "integration"],
    flexRoles: ["explore", "express"],
    flexEngines: ["reflection", "inquiry", "integration"],
    minSteps: 3,
  },
  gunas: {
    label: "Three Gunas",
    slots: ["arrive", "explore", "choose", "integrate"],
    engines: ["integration", "observation", "integration", "integration"],
    flexRoles: ["explore", "settle"],
    flexEngines: ["observation", "body", "reflection"],
    minSteps: 3,
  },
  consciousness: {
    label: "Consciousness Exploration",
    slots: ["arrive", "explore", "explore", "integrate"],
    engines: ["integration", "inquiry", "observation", "reflection"],
    flexRoles: ["explore", "settle"],
    flexEngines: ["inquiry", "observation", "reflection"],
    minSteps: 3,
  },
  integration: {
    label: "Integration and Transformation",
    slots: ["arrive", "express", "choose", "integrate"],
    engines: ["integration", "reflection", "integration", "integration"],
    flexRoles: ["express", "explore"],
    flexEngines: ["reflection", "learning", "integration"],
    minSteps: 4,
  },
};

const CRISIS_ARC: ArcTemplate = {
  id: "crisis_ground",
  label: "Grounding only",
  objective: "Rest and grounding while safety holds the sitting.",
  groundingOnly: true,
  slots: ["settle", "practice", "settle"],
  engines: ["mapping", "body", "practice"],
  flexRoles: ["settle", "practice"],
  flexEngines: ["body", "practice", "mapping"],
  minSteps: 2,
};

const DEFAULT_ARC: ArcTemplate = {
  id: "_default",
  label: "A sitting",
  objective: "Arrive, do one honest piece of work, carry one line away.",
  slots: ["arrive", "explore", "practice", "integrate"],
  engines: ["integration", "observation", "practice", "integration"],
  flexRoles: ["explore", "practice"],
  flexEngines: ["observation", "practice", "reflection"],
  minSteps: 3,
};

/** The 25 universe arcs, plus the crisis and default arcs. */
export const ARCS: ArcTemplate[] = [
  ...UNIVERSES.map((universe) => {
    const shape = UNIVERSE_ARCS[universe.id];
    return {
      id: universe.id,
      label: shape?.label ?? universe.label,
      objective: universe.objective,
      safety: universe.safety,
      slots: shape?.slots ?? DEFAULT_ARC.slots,
      engines: shape?.engines ?? (DEFAULT_ARC.engines as (StepEngineId | null)[]),
      flexRoles: shape?.flexRoles ?? DEFAULT_ARC.flexRoles,
      flexEngines: shape?.flexEngines ?? (DEFAULT_ARC.flexEngines as (StepEngineId | null)[]),
      minSteps: shape?.minSteps ?? DEFAULT_ARC.minSteps,
    };
  }),
  CRISIS_ARC,
  DEFAULT_ARC,
];

export function getArc(id: string | null | undefined): ArcTemplate | undefined {
  if (!id) return undefined;
  return ARCS.find((arc) => arc.id === id);
}

/**
 * How many minutes each role is worth when a budget is divided. Breathing and
 * exploring earn more of the sitting than choosing does.
 */
export const ARC_ROLE_WEIGHTS: Record<SlotRole, number> = {
  arrive: 1,
  settle: 0.9,
  explore: 1.1,
  practice: 1.25,
  express: 1,
  choose: 0.9,
  integrate: 0.9,
};

/** Which slot roles a grounding-only sitting may use. */
const GROUNDING_ROLES = new Set<SlotRole>(["settle", "practice"]);

/** Engines a grounding-only sitting may use. */
const GROUNDING_ENGINES = new Set<StepEngineId>(["mapping", "body", "practice"]);

function sanitizeRoles(arc: ArcTemplate): { slots: SlotRole[]; engines: (StepEngineId | null)[] } {
  if (!arc.groundingOnly) return { slots: [...arc.slots], engines: [...arc.engines] };
  const keep = (role: SlotRole, i: number) =>
    GROUNDING_ROLES.has(role) && (!arc.engines[i] || GROUNDING_ENGINES.has(arc.engines[i] as StepEngineId));
  const slots = arc.slots.map((role, i) => (keep(role, i) ? role : "settle")) as SlotRole[];
  const engines = slots.map((role, i) => {
    const engine = arc.engines[i];
    if (engine && GROUNDING_ENGINES.has(engine)) return engine;
    return role === "practice" ? "practice" : "body";
  });
  return { slots, engines };
}

/**
 * Grow or shrink an arc to the requested step count. The first and last slots
 * are never replaced — an arc that opens by integrating is not an arc.
 */
export function expandArc(arc: ArcTemplate, steps: number): { slots: SlotRole[]; engines: (StepEngineId | null)[] } {
  // The requested shape always wins. `minSteps` is a preference for the ideal
  // length, never a floor the reader's time has to pay for — a sitting may be
  // exactly one practice.
  const target = Math.max(1, Math.min(24, Math.round(steps)));
  const base = sanitizeRoles(arc);
  let slots = [...base.slots];
  let engines = [...base.engines];

  // Shrink from the middle first, never from the ends.
  while (slots.length > target && slots.length > 2) {
    const middle = Math.floor(slots.length / 2);
    slots.splice(middle, 1);
    engines.splice(middle, 1);
  }
  // An extremely short sitting keeps the open and the close.
  if (target === 1 && slots.length > 1) {
    slots = [slots[0]];
    engines = [engines[0]];
  }

  // Grow the middle by alternating the flex roles.
  let cursor = 0;
  while (slots.length < target) {
    const role = arc.flexRoles[cursor % arc.flexRoles.length];
    const engine = arc.flexEngines[cursor % arc.flexEngines.length] ?? null;
    const insertAt = Math.max(1, slots.length - 1);
    slots.splice(insertAt, 0, role);
    engines.splice(insertAt, 0, engine);
    cursor += 1;
    if (cursor > 64) break;
  }
  return { slots, engines };
}

/** Build an arc from a framework's own phases and engine preferences. */
export function arcFromPhases(id: string, label: string, phases: string[], engines: string[]): ArcTemplate {
  const slots = phases.map(roleForPhase);
  const mapped = slots.map((role, i) => {
    const preferred = engines[i];
    if (preferred && preferred in WIDGET_ENGINE_MAP) return WIDGET_ENGINE_MAP[preferred];
    return null;
  });
  const flexRoles: SlotRole[] = Array.from(new Set(slots.slice(1, -1).length ? slots.slice(1, -1) : ["explore"]));
  return {
    id,
    label,
    objective: `${label}. ${phases.join(" → ")}.`,
    slots,
    engines: mapped,
    flexRoles,
    flexEngines: mapped.slice(1, -1).filter((e): e is StepEngineId => e !== null),
    minSteps: Math.max(1, Math.min(3, slots.length)),
  };
}

export function arcForInput(input: SessionInput): ArcTemplate {
  // 1. A library universe id, or a library session id like OBS-001.
  if (input.universe) {
    const raw = String(input.universe).trim();
    const direct = getArc(raw);
    if (direct) return direct;
    const prefix = raw.split("-")[0].toUpperCase();
    // A library session id (`OBS-004`) points at its universe by prefix.
    const universe = UNIVERSES.find((candidate) => candidate.prefix === prefix);
    if (universe) return getArc(universe.id) ?? DEFAULT_ARC;
  }
  // 2. The framework the session engine chose, when it named phases.
  if (input.framework && input.phases?.length) {
    return arcFromPhases(input.framework, input.framework, input.phases, input.engines ?? []);
  }
  // 3. Whatever the arc library can say about this language.
  if (input.intent?.trim()) {
    const worded = arcForIntent(input.intent);
    if (worded) return worded;
  }
  return DEFAULT_ARC;
}

/** Keyword → universe. Keeps the library's own language intact. */
const INTENT_ARCS: Array<{ match: RegExp; arc: string }> = [
  { match: /sleep|bed|night|rest|tired|insomnia/, arc: "sleep" },
  { match: /breath|panic|anxiety|anxious|calm/, arc: "breath" },
  { match: /body|tension|pain|somatic|shoulder|jaw/, arc: "body" },
  { match: /angry|anger|rage|irritat|resent/, arc: "emotion" },
  { match: /grief|loss|mourn|missing|alone|lonely/, arc: "emotion" },
  { match: /shame|guilt|embarrass|worthless/, arc: "emotion" },
  { match: /fear|scared|dread|unsafe|courage/, arc: "fear" },
  { match: /relationship|partner|friend|family|conflict|argument|fight|we argued/, arc: "relationship" },
  { match: /repair|apolog|forgive|rupture/, arc: "relationship" },
  { match: /focus|attention|distracted|procrastinat|work|deep/, arc: "focus" },
  { match: /money|career|burnout|work|success/, arc: "money" },
  { match: /purpose|direction|decision|values|meaning/, arc: "life" },
  { match: /creativ|stuck|idea|art|imagination/, arc: "creativity" },
  { match: /memory|past|childhood|regret/, arc: "memory" },
  { match: /thought|overthink|worry|judgment|judgement/, arc: "thought" },
  { match: /identity|ego|validation|role|who am i/, arc: "self_inquiry" },
  { match: /shadow|projection|irritated|hidden/, arc: "shadow" },
  { match: /devotion|prayer|surrender|faith|god|mantra|japa/, arc: "bhakti" },
  { match: /neti|not this|beyond/, arc: "neti_neti" },
  { match: /conscious|aware|non-?dual|oneness|jnana|vedanta/, arc: "consciousness" },
  { match: /gratitude|thankful|metta|kindness|compassion|love/, arc: "emotion" },
  { match: /desire|craving|attachment|urge|want/, arc: "desire" },
  { match: /guna|sattva|rajas|tamas|inertia/, arc: "gunas" },
  { match: /integrate|carry|review|transform|journal/, arc: "integration" },
  { match: /observe|watch|witness|notice|attention|still/, arc: "observation" },
];

export function arcForIntent(intent: string): ArcTemplate | null {
  const text = intent.toLowerCase();
  for (const rule of INTENT_ARCS) {
    if (rule.match.test(text)) return getArc(rule.arc) ?? null;
  }
  return null;
}