/**
 * INGREDIENT SELECTION RULES
 * ────────────────────────────────────────────────
 * Rules that select specific ingredients (practices, knowledge, reflections, micro-actions)
 * for archetype slots. Domain: ingredient-selection
 */

import type { Rule, RuleCondition } from "../types";

const eq = (field: string, value: unknown): RuleCondition => ({ field, op: "eq", value });
const inOp = (field: string, value: unknown[]): RuleCondition => ({ field, op: "in", value });
const gte = (field: string, value: number): RuleCondition => ({ field, op: "gte", value });
const lte = (field: string, value: number): RuleCondition => ({ field, op: "lte", value });
const contains = (field: string, value: string): RuleCondition => ({ field, op: "contains", value });
const and = (...conditions: RuleCondition[]): RuleCondition => ({ logic: "AND", conditions });
const or = (...conditions: RuleCondition[]): RuleCondition => ({ logic: "OR", conditions });
const not = (condition: RuleCondition): RuleCondition => ({ logic: "NOT", conditions: [condition] });

// ─────────────────────────────────────────────────────────────────────
// R-IS-001: Loop-targeted practice selection
// ─────────────────────────────────────────────────────────────────────

export const R_IS_001: Rule = {
  id: "R-IS-001",
  name: "Ingredient selection — Match practice to active loop",
  title: "Loop-Targeted Practice",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["ingredient", "practice", "loop-target", "matching"],
  condition: and(eq("slotRole", "core"), gte("activeLoopsCount", 1), eq("slotKind", "practice")),
  action: {
    selectionStrategy: "loop-match",
    scoreBoost: { loopMatch: 5, practiceLevelFit: 2 },
    rationale: "Core slot should target the highest-priority active loop.",
  },
  why: "The core practice should directly address what's most alive for the user. Loop matching ensures relevance.",
  relatedRules: ["R-IS-002", "R-IS-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-002: Dimension-targeted practice (weakest band)
// ─────────────────────────────────────────────────────────────────────

export const R_IS_002: Rule = {
  id: "R-IS-002",
  name: "Ingredient selection — Target weakest consciousness dimension",
  title: "Dimension-Targeted Practice",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["ingredient", "practice", "dimension", "weakest-band"],
  condition: and(eq("slotRole", "core"), eq("activeLoopsCount", 0), eq("slotKind", "practice")),
  action: {
    selectionStrategy: "dimension-target",
    targetDimension: "lowest-band",
    scoreBoost: { dimensionFit: 4, practiceLevelFit: 2 },
    rationale: "With no active loops, target the weakest consciousness dimension (body/emotion/thought/awareness).",
  },
  why: "Balanced development requires strengthening the weakest dimension. This is the 'water the driest plant' principle.",
  relatedRules: ["R-IS-001", "R-IS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-003: Freshness — Avoid recent repetition
// ─────────────────────────────────────────────────────────────────────

export const R_IS_003: Rule = {
  id: "R-IS-003",
  name: "Ingredient selection — Freshness penalty for recent ingredients",
  title: "Freshness Penalty",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "freshness", "repetition", "variety"],
  condition: eq("slotKind", "practice"),
  action: {
    penalty: { recentIngredient: -4, sameArchetypeRecent: -2 },
    lookbackWindow: 7,
    rationale: "Avoid repeating ingredients used in last 7 sessions. Same archetype recent = smaller penalty.",
  },
  why: "Repetition breeds boredom and habituation. Variety maintains engagement and explores different facets.",
  relatedRules: ["R-IS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-004: Practice level fit — Match user's current level
// ─────────────────────────────────────────────────────────────────────

export const R_IS_004: Rule = {
  id: "R-IS-004",
  name: "Ingredient selection — Practice level fit to user level",
  title: "Practice Level Fit",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["ingredient", "practice", "level-fit", "progression"],
  condition: eq("slotKind", "practice"),
  action: {
    levelMapping: {
      deep: { targetLevel: 3, penaltyPerLevel: -3 },
      medium: { targetLevel: 1, penaltyPerLevel: -2 },
      light: { targetLevel: 0, penaltyPerLevel: -1 },
    },
    maxLevelGap: 1,
    rationale: "Deep practices need level 3, medium need level 1, light need level 0. Never jump >1 level.",
  },
  why: "Practices beyond user's level cause frustration/overwhelm. Practices too far below cause boredom. +1 level = growth edge.",
  relatedRules: ["R-IS-001", "R-IS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-005: Gate alignment — Morning/evening appropriate practices
// ─────────────────────────────────────────────────────────────────────

export const R_IS_005: Rule = {
  id: "R-IS-005",
  name: "Ingredient selection — Gate-aligned practices",
  title: "Gate-Aligned Practice",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "practice", "gate", "circadian"],
  condition: eq("slotKind", "practice"),
  action: {
    gatePreferences: {
      morning: ["breath", "body", "karma", "raja"],
      midday: ["inquiry", "jnana", "neuro", "observe"],
      evening: ["observe", "bhakti", "body", "release"],
      night: ["release", "witness", "bhakti"],
    },
    scoreBoost: { gateMatch: 2, gateMismatch: -1 },
    rationale: "Morning = energizing/structuring. Midday = cognitive. Evening = processing. Night = releasing.",
  },
  why: "Circadian alignment: morning cortisol supports structure, midday alertness supports inquiry, evening parasympathetic supports processing, night melatonin supports release.",
  relatedRules: ["R-IS-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-006: Band-appropriate knowledge depth
// ─────────────────────────────────────────────────────────────────────

export const R_IS_006: Rule = {
  id: "R-IS-006",
  name: "Ingredient selection — Knowledge depth by band",
  title: "Band-Appropriate Knowledge",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "knowledge", "band", "depth"],
  condition: eq("slotKind", "knowledge"),
  action: {
    bandDepthMap: {
      0: ["light"],
      1: ["light", "medium"],
      2: ["light", "medium"],
      3: ["medium", "deep"],
      4: ["medium", "deep"],
      5: ["deep"],
    },
    rationale: "Band 0-1: only light teachings. Band 2-3: light+medium. Band 4-5: medium+deep.",
  },
  why: "Teaching depth must match developmental capacity. Band 0-1 cannot integrate deep philosophy. Band 5 needs deep teachings to stay engaged.",
  relatedRules: ["R-IS-007"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-007: Reflection prompt by gate
// ─────────────────────────────────────────────────────────────────────

export const R_IS_007: Rule = {
  id: "R-IS-007",
  name: "Ingredient selection — Reflection prompt by gate",
  title: "Gate-Tagged Reflections",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "reflection", "gate", "prompt"],
  condition: eq("slotKind", "reflection"),
  action: {
    gatePrompts: {
      morning: ["r:morning-intent"],
      midday: ["r:noticed-shift"],
      evening: ["r:pattern-seen", "r:noticed-shift"],
      night: ["r:let-go"],
    },
    bandDeepReflection: {
      2: ["r:who-feels"],
      3: ["r:who-feels", "r:pattern-seen"],
    },
    rationale: "Morning = intention. Midday = noticing. Evening = pattern review. Night = letting go. Band 2+ adds deep reflection.",
  },
  why: "Reflection prompts must match the temporal arc of the day. Deep reflections (who-feels) require Band 2+ witness capacity.",
  relatedRules: ["R-IS-006"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-008: Micro-action by context
// ─────────────────────────────────────────────────────────────────────

export const R_IS_008: Rule = {
  id: "R-IS-008",
  name: "Ingredient selection — Micro-action by context",
  title: "Contextual Micro-Actions",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "LOW",
  tags: ["ingredient", "micro-action", "context", "off-app"],
  condition: eq("slotKind", "micro_action"),
  action: {
    contextMap: {
      morning: ["m:off-app-notice", "m:three-breaths"],
      midday: ["m:three-breaths", "m:presence-card"],
      evening: ["m:gratitude-one", "m:presence-card"],
      night: ["m:inspiring-quote", "m:presence-card"],
      anxious: ["m:three-breaths", "m:presence-card"],
      exhausted: ["m:presence-card"],
    },
    rationale: "Micro-actions should be contextually relevant and immediately usable.",
  },
  why: "Micro-actions bridge practice to daily life. Contextual relevance increases likelihood of off-app integration.",
  relatedRules: ["R-IS-007"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-009: Yoga path affinity — Bias toward user's path
// ─────────────────────────────────────────────────────────────────────

export const R_IS_009: Rule = {
  id: "R-IS-009",
  name: "Ingredient selection — Yoga path affinity bias",
  title: "Path Affinity Bias",
  domain: "ingredient-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "yoga-path", "affinity", "bias"],
  condition: eq("hasPathAffinity", true),
  action: {
    pathPractices: {
      raja: ["raja-discipline", "breath-pranayama", "kriya-cleanse"],
      jnana: ["jnana-wisdom", "jnana-study", "inquiry-self"],
      bhakti: ["bhakti-gratitude-journal", "bhakti-manifestation", "inquiry-future-self"],
      karma: ["karma-action", "karma-creative", "inquiry-decision"],
    },
    scoreBoost: { pathMatch: 3 },
    rationale: "User's dominant yoga path should be represented in session ingredients.",
  },
  why: "Users resonate with and progress faster on their natural path. Path affinity = sustained engagement.",
  relatedRules: ["R-IS-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-IS-010: Chakra focus — Target blocked chakra
// ─────────────────────────────────────────────────────────────────────

export const R_IS_010: Rule = {
  id: "R-IS-010",
  name: "Ingredient selection — Target blocked chakra",
  title: "Chakra-Targeted Practice",
  domain: "ingredient-selection",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["ingredient", "chakra", "blocked", "energy"],
  condition: and(gte("band", 2), eq("hasBlockedChakra", true), eq("slotKind", "practice")),
  action: {
    chakraPractices: {
      root: ["body-scan", "groundingPoints", "karma-action"],
      sacral: ["body-emotional", "bhakti-manifestation", "tantra-energy"],
      solar: ["breath-pranayama", "raja-discipline", "inquiry-decision"],
      heart: ["bhakti-gratitude-guide", "inquiry-relationship", "witness-silent"],
      throat: ["inquiry-open", "journal-open", "witness-silent"],
      thirdEye: ["inquiry-self", "jnana-wisdom", "witness-silent"],
      crown: ["witness-silent", "jnana-study", "master-vedanta"],
    },
    scoreBoost: { chakraMatch: 4 },
    rationale: "Blocked chakra should be addressed by aligned practice.",
  },
  why: "Chakra system maps to specific practices. Targeting the blocked center accelerates energetic rebalancing.",
  relatedRules: ["R-IS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────────────────────────────

export const INGREDIENT_SELECTION_RULES: Rule[] = [
  R_IS_001, R_IS_002, R_IS_003, R_IS_004, R_IS_005,
  R_IS_006, R_IS_007, R_IS_008, R_IS_009, R_IS_010,
];