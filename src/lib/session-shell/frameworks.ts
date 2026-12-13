/**
 * Session frameworks — a small collection of arcs the engine can choose from.
 *
 * A framework owns: mode, step range, phase arc, minutes-per-step, gate and
 * energy fit, and engine preferences. The engine picks one; the composer writes
 * inside it. No framework exceeds the runtime's 24-step cap.
 */

export type SessionMode = "single" | "sequence" | "open";

/**
 * The one step-count contract every layer obeys. This used to be copied into
 * the decider and the architect separately; a cap changed in one place and
 * not the other is exactly how a "2-step" sitting shipped as 3.
 */
export const MODE_CAP: Record<SessionMode, { min: number; max: number }> = {
  single: { min: 1, max: 1 },
  sequence: { min: 2, max: 7 },
  open: { min: 1, max: 24 },
};

export interface SessionFramework {
  id: string;
  label: string;
  description: string;
  mode: SessionMode;
  steps: { min: number; max: number };
  minutes: { min: number; max: number };
  /** Minutes a single step should aim for inside this arc. */
  minutesPerStep: number;
  phases: string[];
  engines: string[];
  gates?: string[];
  energy?: Array<"low" | "medium" | "high">;
  /** Crisis / rest-only arcs never include witnessing or inquiry. */
  groundingOnly?: boolean;
  /** Intent keywords used by the engine to score this arc. */
  tags?: string[];
}

export const SESSION_FRAMEWORKS: SessionFramework[] = [
  {
    id: "single_keystone",
    label: "One practice",
    description: "A single complete thing, with the shell holding the rest.",
    mode: "single",
    steps: { min: 1, max: 1 },
    minutes: { min: 5, max: 15 },
    minutesPerStep: 8,
    phases: ["arrive", "practice", "seal"],
    engines: ["guided", "observation", "writing", "selection", "breath"],
  },
  {
    id: "morning_threshold",
    label: "Morning threshold",
    description: "Arrive, orient to the day, take one real action, seal.",
    mode: "sequence",
    steps: { min: 3, max: 5 },
    minutes: { min: 8, max: 20 },
    minutesPerStep: 4,
    phases: ["arrive", "orient", "act", "seal"],
    engines: ["guided", "observation", "writing", "intention"],
    gates: ["morning"],
  },
  {
    id: "midday_reset",
    label: "Midday reset",
    description: "Settle the nervous system, breathe, return to the room.",
    mode: "sequence",
    steps: { min: 3, max: 4 },
    minutes: { min: 5, max: 12 },
    minutesPerStep: 3,
    phases: ["settle", "breathe", "return"],
    engines: ["breath", "body_map", "observation"],
    gates: ["midday"],
    energy: ["low", "medium"],
  },
  {
    id: "evening_unwind",
    label: "Evening unwind",
    description: "Unload the day, soften the body, reflect, close.",
    mode: "sequence",
    steps: { min: 3, max: 6 },
    minutes: { min: 10, max: 25 },
    minutesPerStep: 5,
    phases: ["unload", "soften", "reflect", "seal"],
    engines: ["writing", "body_map", "reflection", "breath"],
    gates: ["evening", "night"],
  },
  {
    id: "sleep_release",
    label: "Sleep release",
    description: "No pacing, no holds. Let the day end and the body rest.",
    mode: "sequence",
    steps: { min: 2, max: 4 },
    minutes: { min: 6, max: 20 },
    minutesPerStep: 6,
    phases: ["settle", "release", "rest"],
    engines: ["sleep", "body_map", "breath"],
    gates: ["night"],
  },
  {
    id: "deep_inquiry",
    label: "Deep inquiry",
    description: "One question held long enough to change shape.",
    mode: "sequence",
    steps: { min: 3, max: 6 },
    minutes: { min: 12, max: 30 },
    minutesPerStep: 6,
    phases: ["question", "contemplate", "reflect", "integrate"],
    engines: ["inquiry", "reflection", "writing", "guided"],
    energy: ["medium", "high"],
  },
  {
    id: "relational_repair",
    label: "Relational repair",
    description: "Listen, name what is yours, offer one repair.",
    mode: "sequence",
    steps: { min: 2, max: 4 },
    minutes: { min: 8, max: 20 },
    minutesPerStep: 5,
    phases: ["listen", "name", "repair", "seal"],
    engines: ["writing", "reflection", "selection"],
  },
  {
    id: "field_open",
    label: "Let it unfold",
    description: "Longer, unforced. Ground, open, allow, return.",
    mode: "open",
    steps: { min: 6, max: 12 },
    minutes: { min: 20, max: 60 },
    minutesPerStep: 5,
    phases: ["ground", "open", "allow", "return"],
    engines: ["observation", "guided", "breath", "writing"],
  },
  {
    id: "crisis_ground",
    label: "Grounding only",
    description: "Rest and grounding when safety holds the sitting.",
    mode: "single",
    steps: { min: 1, max: 2 },
    minutes: { min: 3, max: 10 },
    minutesPerStep: 5,
    phases: ["ground", "rest"],
    engines: ["body_map", "breath", "sleep"],
    groundingOnly: true,
  },
];
/* ── Expanded arc library ────────────────────────────────────────────────
 * Twenty-two domains × five shapes = 110 additional arcs. The engine scores
 * them by intent tags; the reader can also choose any id directly.
 */

interface Domain {
  key: string;
  label: string;
  engines: string[];
  phases: string[];
  tags: string[];
  grounding?: boolean;
}

const DOMAINS: Domain[] = [
  { key: "breath", label: "Breath", engines: ["breath", "guided", "observation"], phases: ["arrive", "breathe", "rest", "seal"], tags: ["breath", "anxiety", "calm", "panic"] },
  { key: "anxiety", label: "Anxiety", engines: ["breath", "body_map", "selection"], phases: ["ground", "name", "breathe", "return"], tags: ["anxiety", "worry", "restless", "panic"] },
  { key: "anger", label: "Anger", engines: ["body_map", "writing", "guided"], phases: ["notice", "name", "channel", "seal"], tags: ["anger", "rage", "irritation", "resentment"] },
  { key: "grief", label: "Grief", engines: ["writing", "body_map", "selection"], phases: ["arrive", "remember", "tend", "seal"], tags: ["grief", "loss", "mourning", "missing"] },
  { key: "shame", label: "Shame", engines: ["inquiry", "writing", "selection"], phases: ["arrive", "name", "soften", "seal"], tags: ["shame", "embarrass", "worthless", "exposed"] },
  { key: "fear", label: "Fear", engines: ["breath", "inquiry", "writing"], phases: ["ground", "name", "test", "return"], tags: ["fear", "scared", "dread", "unsafe"] },
  { key: "joy", label: "Joy", engines: ["observation", "writing", "body_map"], phases: ["arrive", "notice", "savor", "seal"], tags: ["joy", "happy", "delight", "gratitude"] },
  { key: "body", label: "Body", engines: ["body_map", "guided", "movement"], phases: ["arrive", "scan", "soften", "seal"], tags: ["body", "pain", "tension", "somatic"] },
  { key: "sleep", label: "Sleep", engines: ["sleep", "breath", "body_map"], phases: ["settle", "release", "rest"], tags: ["sleep", "insomnia", "night", "bed"] },
  { key: "focus", label: "Focus", engines: ["observation", "timer", "writing"], phases: ["choose", "anchor", "return", "seal"], tags: ["focus", "attention", "distracted", "work"] },
  { key: "inquiry", label: "Inquiry", engines: ["inquiry", "reflection", "guided"], phases: ["question", "hold", "notice", "integrate"], tags: ["inquiry", "who", "truth", "awareness", "self"] },
  { key: "self", label: "Selfhood", engines: ["inquiry", "reflection", "writing"], phases: ["arrive", "question", "see", "seal"], tags: ["identity", "self", "roles", "who am i"] },
  { key: "devotion", label: "Devotion", engines: ["jap", "guided", "audio"], phases: ["arrive", "offer", "repeat", "seal"], tags: ["devotion", "prayer", "god", "surrender", "faith"] },
  { key: "sound", label: "Sound", engines: ["observation", "audio", "ambient"], phases: ["arrive", "listen", "widen", "seal"], tags: ["sound", "noise", "listening", "silence"] },
  { key: "movement", label: "Movement", engines: ["movement", "body_map", "guided"], phases: ["warm", "move", "rest", "seal"], tags: ["movement", "walk", "stretch", "exercise"] },
  { key: "nature", label: "Nature", engines: ["observation", "guided", "writing"], phases: ["arrive", "notice", "belong", "seal"], tags: ["nature", "outside", "tree", "sky", "ground"] },
  { key: "relational", label: "Relational", engines: ["writing", "reflection", "selection"], phases: ["listen", "name", "offer", "seal"], tags: ["relationship", "friend", "family", "connection"] },
  { key: "conflict", label: "Conflict", engines: ["writing", "selection", "reflection"], phases: ["pause", "perspective", "need", "seal"], tags: ["conflict", "argument", "fight", "tension"] },
  { key: "repair", label: "Repair", engines: ["writing", "reflection", "selection"], phases: ["name", "own", "repair", "seal"], tags: ["repair", "apology", "forgive", "rupture"] },
  { key: "creativity", label: "Creativity", engines: ["writing", "visualization", "draw"], phases: ["arrive", "open", "make", "seal"], tags: ["creativity", "stuck", "idea", "make", "art"] },
  { key: "integration", label: "Integration", engines: ["reflection", "writing", "selection"], phases: ["recall", "meaning", "carry", "seal"], tags: ["integration", "meaning", "review", "carry"] },
  { key: "purpose", label: "Purpose", engines: ["inquiry", "intention", "writing"], phases: ["arrive", "question", "choose", "seal"], tags: ["purpose", "direction", "decision", "values"] },
];

interface Shape {
  key: string;
  label: string;
  mode: "single" | "sequence" | "open";
  steps: [number, number];
  minutes: [number, number];
  perStep: number;
}

const SHAPES: Shape[] = [
  { key: "micro", label: "Micro", mode: "single", steps: [1, 1], minutes: [3, 10], perStep: 6 },
  { key: "short", label: "Short", mode: "sequence", steps: [2, 3], minutes: [5, 12], perStep: 3 },
  { key: "steady", label: "Steady", mode: "sequence", steps: [3, 5], minutes: [10, 22], perStep: 4 },
  { key: "deep", label: "Deep", mode: "sequence", steps: [4, 7], minutes: [18, 35], perStep: 5 },
  { key: "open", label: "Open", mode: "open", steps: [6, 12], minutes: [25, 60], perStep: 5 },
];

const EXPANDED: SessionFramework[] = DOMAINS.flatMap((domain) =>
  SHAPES.map((shape) => ({
    id: `${domain.key}_${shape.key}`,
    label: `${domain.label} · ${shape.label}`,
    description: `${domain.label} arc, ${shape.label.toLowerCase()} shape. ${domain.phases.join(" → ")}.`,
    mode: shape.mode,
    steps: { min: shape.steps[0], max: shape.steps[1] },
    minutes: { min: shape.minutes[0], max: shape.minutes[1] },
    minutesPerStep: shape.perStep,
    phases: domain.phases,
    engines: domain.engines,
    tags: domain.tags,
    groundingOnly: domain.grounding,
    gates: domain.key === "sleep" ? ["night"] : undefined,
    energy: domain.key === "sleep" || domain.key === "anxiety" ? ["low", "medium"] : undefined,
  })),
);

SESSION_FRAMEWORKS.push(...EXPANDED);
