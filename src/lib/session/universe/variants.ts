/**
 * variants.ts — the 100-way expansion dimensions.
 *
 * 5 life contexts × 5 depth levels × 4 experience modes = 100 meaningful
 * configurations per base session. Each axis changes something the reader
 * actually experiences: context changes the framing and prompts, depth changes
 * difficulty/dose/step count, mode changes how the sitting is interacted with.
 */

import type { ContextId, DepthId, ModeId, StepRole } from "./types";

export interface ContextVariant {
  id: ContextId;
  code: string;
  label: string;
  phrase: string;
  prompt: string;
  keywords: string[];
}

export const CONTEXTS: ContextVariant[] = [
  {
    id: "work",
    code: "wk",
    label: "Workplace",
    phrase: "a meeting, deadline, or conversation at work",
    prompt: "Bring one ordinary work moment to mind.",
    keywords: ["work", "office", "job", "boss", "deadline", "colleague", "meeting", "career"],
  },
  {
    id: "family",
    code: "fm",
    label: "Family",
    phrase: "a disagreement, expectation, or silence at home",
    prompt: "Bring one ordinary family moment to mind.",
    keywords: ["family", "home", "parent", "mother", "father", "child", "sibling", "marriage"],
  },
  {
    id: "social",
    code: "sc",
    label: "Social",
    phrase: "comparison, criticism, or belonging with other people",
    prompt: "Bring one ordinary social moment to mind.",
    keywords: ["friend", "social", "people", "comparison", "criticism", "group", "public", "lonely"],
  },
  {
    id: "disappointment",
    code: "dp",
    label: "Disappointment",
    phrase: "a plan, hope, or expectation that did not land",
    prompt: "Bring one ordinary disappointment to mind.",
    keywords: ["disappoint", "failure", "lost", "missed", "hope", "plan", "expect", "rejection"],
  },
  {
    id: "digital",
    code: "dg",
    label: "Digital life",
    phrase: "a message, feed, notification, or screen moment",
    prompt: "Bring one ordinary digital moment to mind.",
    keywords: ["phone", "scroll", "social media", "message", "notification", "screen", "online", "internet"],
  },
];

export interface DepthVariant {
  id: DepthId;
  code: string;
  label: string;
  level: 1 | 2 | 3 | 4 | 5;
  minutesScale: number;
  steps: 5 | 6 | 7;
  rule: string;
}

export const DEPTHS: DepthVariant[] = [
  {
    id: "beginner",
    code: "b",
    label: "Beginner",
    level: 1,
    minutesScale: 0.75,
    steps: 5,
    rule: "Keep instructions literal and short; one new distinction per sitting.",
  },
  {
    id: "guided",
    code: "g",
    label: "Guided",
    level: 2,
    minutesScale: 0.9,
    steps: 6,
    rule: "Offer explicit prompts at each step; the app carries the structure.",
  },
  {
    id: "intermediate",
    code: "i",
    label: "Intermediate",
    level: 3,
    minutesScale: 1,
    steps: 6,
    rule: "State one cue per step and leave the noticing to the reader.",
  },
  {
    id: "advanced",
    code: "a",
    label: "Advanced",
    level: 4,
    minutesScale: 1.15,
    steps: 7,
    rule: "Use fewer cues and longer open intervals; reflection is self-directed.",
  },
  {
    id: "self_directed",
    code: "s",
    label: "Self-directed",
    level: 5,
    minutesScale: 1.3,
    steps: 7,
    rule: "The reader sets the pace within the structure; prompts stay minimal.",
  },
];

export interface ModeVariant {
  id: ModeId;
  code: string;
  label: string;
  /** Seven roles; depth trims to its step count while keeping the close. */
  roles: StepRole[];
  description: string;
}

export const MODES: ModeVariant[] = [
  {
    id: "guided",
    code: "gu",
    label: "Guided",
    roles: ["arrive", "settle", "explore", "explore", "interact", "reflect", "close"],
    description: "Step-by-step guidance carries the experience.",
  },
  {
    id: "interactive",
    code: "in",
    label: "Interactive",
    roles: ["arrive", "explore", "interact", "explore", "interact", "reflect", "close"],
    description: "Interactive widgets carry the exploration.",
  },
  {
    id: "journal",
    code: "jo",
    label: "Journal-based",
    roles: ["arrive", "settle", "explore", "reflect", "reflect", "interact", "close"],
    description: "Writing and reflection carry the exploration.",
  },
  {
    id: "contemplative",
    code: "co",
    label: "Contemplative",
    roles: ["arrive", "settle", "observe", "silence", "observe", "silence", "close"],
    description: "Silence and open observation carry the exploration.",
  },
];

const contextById = new Map(CONTEXTS.map((c) => [c.id, c]));
const contextByCode = new Map(CONTEXTS.map((c) => [c.code, c]));
const depthById = new Map(DEPTHS.map((d) => [d.id, d]));
const depthByCode = new Map(DEPTHS.map((d) => [d.code, d]));
const modeById = new Map(MODES.map((m) => [m.id, m]));
const modeByCode = new Map(MODES.map((m) => [m.code, m]));

export function getContext(id: ContextId | string | undefined): ContextVariant | undefined {
  return id ? contextById.get(id as ContextId) : undefined;
}
export function getContextByCode(code: string): ContextVariant | undefined {
  return contextByCode.get(code);
}
export function getDepth(id: DepthId | string | undefined): DepthVariant | undefined {
  return id ? depthById.get(id as DepthId) : undefined;
}
export function getDepthByCode(code: string): DepthVariant | undefined {
  return depthByCode.get(code);
}
export function getMode(id: ModeId | string | undefined): ModeVariant | undefined {
  return id ? modeById.get(id as ModeId) : undefined;
}
export function getModeByCode(code: string): ModeVariant | undefined {
  return modeByCode.get(code);
}
