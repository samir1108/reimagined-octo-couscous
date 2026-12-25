/**
 * loops.ts — the seven core loops and the bridge from the 300+ loop library.
 *
 * The framework names seven core loops with a core fear each: Origin, Worth,
 * Safety, Power, Connection, Identity, Compulsion. The app already ships a
 * large loop library (`src/data/loops.ts`); this maps its categories and
 * keywords onto the seven core loops so a reader's outcomes can report which
 * core loop is active — never as a verdict, only as a mirror.
 */

import { getLoopById } from "@/data/loops";

export type CoreLoopId = "origin" | "worth" | "safety" | "power" | "connection" | "identity" | "compulsion";

export interface CoreLoopDefinition {
  id: CoreLoopId;
  label: string;
  coreFear: string;
  manifestation: string;
  keywords: string[];
}

export const CORE_LOOPS: CoreLoopDefinition[] = [
  {
    id: "origin",
    label: "Origin",
    coreFear: "Is existence safe?",
    manifestation: "Trust issues; the universe perceived as hostile or benevolent.",
    keywords: ["safe to exist", "existence", "trust", "hostile", "universe", "origin", "born", "belong here", "supported"],
  },
  {
    id: "worth",
    label: "Worth",
    coreFear: "Am I good enough?",
    manifestation: "Perfectionism, approval-seeking, impostor feeling, self-criticism.",
    keywords: ["enough", "worth", "perfect", "approval", "impostor", "critic", "compar", "failure", "validation", "shame"],
  },
  {
    id: "safety",
    label: "Safety",
    coreFear: "Am I protected?",
    manifestation: "Hypervigilance, control needs, avoidance, scanning for threats.",
    keywords: ["safe", "protect", "threat", "danger", "vigilant", "anxious", "avoid", "scarcity", "body", "tension"],
  },
  {
    id: "power",
    label: "Power",
    coreFear: "Do I have control?",
    manifestation: "Need for control, helplessness when powerless, domination.",
    keywords: ["control", "power", "helpless", "dominate", "decision", "authority", "win"],
  },
  {
    id: "connection",
    label: "Connection",
    coreFear: "Am I loved / do I belong?",
    manifestation: "Clinging, isolation, people-pleasing, boundary erosion.",
    keywords: ["love", "lonel", "alone", "belong", "cling", "attach", "reject", "abandon", "pleas", "relationship", "social"],
  },
  {
    id: "identity",
    label: "Identity",
    coreFear: "Who am I really?",
    manifestation: "Role confusion, story-attachment, ego defences.",
    keywords: ["who am i", "identity", "story", "role", "ego", "label", "image", "narrative", "self", "meaning"],
  },
  {
    id: "compulsion",
    label: "Compulsion",
    coreFear: "Must I keep doing this?",
    manifestation: "Addiction patterns, restlessness, inability to stop.",
    keywords: ["addiction", "habit", "compulsion", "repeat", "urge", "procrastinat", "restless", "can't stop", "craving", "scroll"],
  },
];

const coreById = new Map<CoreLoopId, CoreLoopDefinition>(CORE_LOOPS.map((l) => [l.id, l]));
export const CORE_LOOP_LABELS: Record<CoreLoopId, string> = {
  origin: "Origin",
  worth: "Worth",
  safety: "Safety",
  power: "Power",
  connection: "Connection",
  identity: "Identity",
  compulsion: "Compulsion",
};

export function getCoreLoop(id: CoreLoopId | string): CoreLoopDefinition | undefined {
  return coreById.get(id as CoreLoopId);
}

/** Legacy loop-library category → core loop. */
export const CATEGORY_TO_CORE: Record<string, CoreLoopId> = {
  validation: "worth",
  control: "power",
  avoidance: "safety",
  attachment: "connection",
  comparison: "worth",
  narrative: "identity",
  survival: "origin",
  body: "safety",
  energy: "compulsion",
  emotional: "connection",
  mental: "identity",
  behavioral: "compulsion",
  habit: "compulsion",
  social: "connection",
  relationship: "connection",
  identity: "identity",
  ego: "identity",
  belief: "identity",
  cognitive_bias: "identity",
  attention: "compulsion",
  motivation: "compulsion",
  decision: "power",
  learning: "worth",
  productivity: "compulsion",
  creativity: "identity",
  purpose: "identity",
  spiritual: "origin",
  scarcity: "safety",
};

export function coreLoopForCategory(category: string | null | undefined): CoreLoopId | null {
  if (!category) return null;
  return CATEGORY_TO_CORE[String(category).toLowerCase()] ?? null;
}

/** Core loops hinted at by free text (loose matching; order of CORE_LOOPS). */
export function coreLoopsForText(text: string | null | undefined): CoreLoopId[] {
  const lower = (text ?? "").toLowerCase();
  if (!lower.trim()) return [];
  return CORE_LOOPS.filter((loop) => loop.keywords.some((kw) => lower.includes(kw))).map((loop) => loop.id);
}

/**
 * Map loop library ids (e.g. "VAL001") to core loops. Unknown ids are ignored.
 * Order is the canonical CORE_LOOPS order, deduplicated.
 */
export function coreLoopsFromLoopIds(ids: readonly string[]): CoreLoopId[] {
  const found = new Set<CoreLoopId>();
  for (const id of ids) {
    const loop = getLoopById(id);
    if (!loop) continue;
    const byCategory = coreLoopForCategory(loop.category);
    if (byCategory) found.add(byCategory);
    for (const core of coreLoopsForText(`${loop.name} ${loop.subcategory} ${loop.description}`)) found.add(core);
  }
  return CORE_LOOPS.map((l) => l.id).filter((id) => found.has(id));
}
