/**
 * STEP ORDERING RULES
 * ────────────────────────────────────────────────
 * Rules that determine the order of steps within a session.
 * Domain: step-ordering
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
// R-SO-001: Always start with settle/anchor
// ─────────────────────────────────────────────────────────────────────

export const R_SO_001: Rule = {
  id: "R-SO-001",
  name: "Step ordering — Always start with settle",
  title: "Settle First",
  domain: "step-ordering",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["ordering", "settle", "anchor", "first-step"],
  condition: and(eq("composingSession", true)),
  action: {
    stepOrder: ["settle", "anchor", "core", "deepen", "reflect", "release", "seal"],
    mustStartWith: ["settle", "anchor"],
    rationale: "Every session must begin with settling the nervous system before any core work.",
  },
  why: "Physiological settling (parasympathetic activation) must precede cognitive/emotional work. Without settle, the user cannot effectively engage with deeper practices.",
  relatedRules: ["R-SO-002", "R-SO-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-002: Band 0-1 — No core before anchor
// ─────────────────────────────────────────────────────────────────────

export const R_SO_002: Rule = {
  id: "R-SO-002",
  name: "Step ordering — Band 0-1 requires anchor before core",
  title: "Anchor Before Core (Beginner)",
  domain: "step-ordering",
  bandRange: [0, 1],
  priority: "HIGH",
  tags: ["ordering", "band-0", "band-1", "anchor", "core"],
  condition: and(inOp("band", [0, 1]), eq("hasAnchorStep", false), eq("hasCoreStep", true)),
  action: {
    insertBefore: "core",
    insertStep: { role: "anchor", widget: "breathRhythm", durationSec: 120 },
    rationale: "Band 0-1 users need explicit anchoring before any core observation practice.",
  },
  why: "Beginners lack the implicit anchor capacity. Skipping anchor leads to dissociation or overwhelm during core practice.",
  relatedRules: ["R-SO-001", "R-SO-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-003: Crisis-adjacent — Minimal steps only
// ─────────────────────────────────────────────────────────────────────

export const R_SO_003: Rule = {
  id: "R-SO-003",
  name: "Step ordering — Crisis adjacent gets minimal steps",
  title: "Crisis Minimal Steps",
  domain: "step-ordering",
  bandRange: [0, 10],
  priority: "ABSOLUTE",
  isOverriding: true,
  tags: ["ordering", "crisis", "safety", "minimal"],
  condition: or(eq("crisisFlag", true), contains("activeLoops", "active-crisis")),
  action: {
    maxSteps: 3,
    allowedRoles: ["settle", "anchor", "seal"],
    forbiddenRoles: ["core", "deepen", "reflect", "release"],
    rationale: "Crisis sessions only stabilize and seal. No deep work.",
  },
  why: "Safety first. Deep work during crisis can destabilize. Only grounding and closure.",
  noExceptions: true,
  relatedRules: ["R-SS-013"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-004: Evening sessions — No deepen after reflect
// ─────────────────────────────────────────────────────────────────────

export const R_SO_004: Rule = {
  id: "R-SO-004",
  name: "Step ordering — Evening sessions end at reflect",
  title: "Evening Cutoff",
  domain: "step-ordering",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["ordering", "evening", "sleep", "cutoff"],
  condition: and(eq("timeOfDay", "evening"), eq("hasDeepenStep", true), eq("hasReflectStep", true)),
  action: {
    removeStep: "deepen",
    rationale: "Evening sessions should not activate deep processing after reflection.",
  },
  why: "Deepen steps activate the nervous system. After evening reflect, only release/seal for sleep preparation.",
  relatedRules: ["R-SO-005", "R-SS-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-005: Micro sessions — Single core step only
// ─────────────────────────────────────────────────────────────────────

export const R_SO_005: Rule = {
  id: "R-SO-005",
  name: "Step ordering — Micro sessions single core",
  title: "Micro Session Structure",
  domain: "step-ordering",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["ordering", "micro", "short", "single-step"],
  condition: and(lte("timeBudgetMin", 3)),
  action: {
    stepStructure: ["core"],
    durationAllocation: { core: 1.0 },
    rationale: "Under 3 minutes: only one core practice, no settle/anchor overhead.",
  },
  why: "Micro sessions (≤3 min) cannot support full arc. Single focused practice > diluted arc.",
  relatedRules: ["R-SO-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-006: High energy — Can skip settle, start at anchor
// ─────────────────────────────────────────────────────────────────────

export const R_SO_006: Rule = {
  id: "R-SO-006",
  name: "Step ordering — High energy can start at anchor",
  title: "High Energy Fast Start",
  domain: "step-ordering",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["ordering", "high-energy", "fast-start", "anchor"],
  condition: and(inOp("band", [2, 3, 4, 5, 6, 7, 8, 9, 10]), eq("energyLevel", "high"), eq("timeBudgetMin", 10), gte("timeBudgetMin", 10)),
  action: {
    optionalSkip: "settle",
    startAt: "anchor",
    rationale: "High energy users with capacity can skip explicit settle, anchor is sufficient.",
  },
  why: "Experienced users (Band 2+) with high energy already have baseline regulation. Settle is redundant.",
  relatedRules: ["R-SO-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-007: Overthinking loop — Insert witness before core
// ─────────────────────────────────────────────────────────────────────

export const R_SO_007: Rule = {
  id: "R-SO-007",
  name: "Step ordering — Overthinking gets witness before core",
  title: "Witness Before Core for Overthinking",
  domain: "step-ordering",
  bandRange: [2, 10],
  priority: "HIGH",
  tags: ["ordering", "overthinking", "witness", "intervention"],
  condition: and(contains("activeLoops", "overthinking"), eq("hasCoreStep", true), not(contains("stepRoles", "witness"))),
  action: {
    insertBefore: "core",
    insertStep: { role: "anchor", widget: "witnessMeter", durationSec: 60 },
    rationale: "Overthinking loops need explicit witness establishment before core observation.",
  },
  why: "Overthinkers conflate thinking with observing. Witness step creates the separation needed for effective core work.",
  relatedRules: ["R-SS-012", "R-WS-024"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-008: Trauma-suspected — Extended settle, no deepen
// ─────────────────────────────────────────────────────────────────────

export const R_SO_008: Rule = {
  id: "R-SO-008",
  name: "Step ordering — Trauma suspected gets extended settle",
  title: "Trauma-Safe Ordering",
  domain: "step-ordering",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["ordering", "trauma", "safety", "extended-settle"],
  condition: eq("flags.traumaSuspected", true),
  action: {
    extendStep: { role: "settle", multiplier: 2.0 },
    removeStep: "deepen",
    replaceStep: { from: "core", to: "anchor" },
    rationale: "Trauma-suspected users need longer settling, no deep activation, core→anchor for safety.",
  },
  why: "Trauma nervous systems need more settling time. Deepen can trigger flashbacks. Core observation can be overwhelming; anchor is safer.",
  contraindications: ["Do not use witnessSeat or awarenessField (dissociation risk)"],
  relatedRules: ["R-SS-013", "R-WS-011"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-009: Integration sessions — Reflect before release
// ─────────────────────────────────────────────────────────────────────

export const R_SO_009: Rule = {
  id: "R-SO-009",
  name: "Step ordering — Integration archetype requires reflect before release",
  title: "Integration Arc",
  domain: "step-ordering",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["ordering", "integration", "reflect", "release"],
  condition: and(eq("archetypeId", "integration"), eq("hasReflectStep", true), eq("hasReleaseStep", true)),
  action: {
    enforceOrder: ["reflect", "release"],
    rationale: "Integration requires conscious reflection before letting go.",
  },
  why: "Releasing without reflecting leaves material unprocessed. Reflect→Release is the integration arc.",
  relatedRules: ["R-SO-010"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SO-010: Practice deep — Core must be longest step
// ─────────────────────────────────────────────────────────────────────

export const R_SO_010: Rule = {
  id: "R-SO-010",
  name: "Step ordering — Practice deep archetype core dominance",
  title: "Core Dominance",
  domain: "step-ordering",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["ordering", "practice-deep", "core", "dominance"],
  condition: and(eq("archetypeId", "practice_deep"), gte("timeBudgetMin", 10)),
  action: {
    minCoreShare: 0.5,
    maxCoreShare: 0.7,
    rationale: "Practice deep sessions must allocate 50-70% time to core practice.",
  },
  why: "Practice deep archetype is defined by sustained core practice. Other steps support, not dilute.",
  relatedRules: ["R-SO-001"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────────────────────────────

export const STEP_ORDERING_RULES: Rule[] = [
  R_SO_001, R_SO_002, R_SO_003, R_SO_004, R_SO_005,
  R_SO_006, R_SO_007, R_SO_008, R_SO_009, R_SO_010,
];