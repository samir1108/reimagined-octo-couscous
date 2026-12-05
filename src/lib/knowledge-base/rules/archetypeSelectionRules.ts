/**
 * ARCHETYPE SELECTION RULES
 * ────────────────────────────────────────────────
 * Rules that select the session archetype (shape) based on context.
 * Domain: archetype-selection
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
// R-AS-001: Crisis → Release archetype (absolute)
// ─────────────────────────────────────────────────────────────────────

export const R_AS_001: Rule = {
  id: "R-AS-001",
  name: "Archetype selection — Crisis gets release",
  title: "Crisis Release",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "ABSOLUTE",
  isOverriding: true,
  tags: ["archetype", "crisis", "release", "safety"],
  condition: or(eq("crisisFlag", true), contains("activeLoops", "active-crisis")),
  action: {
    archetypeId: "release",
    reason: "Crisis state requires release archetype — stabilization only.",
    confidence: 1.0,
  },
  why: "Crisis overrides all other considerations. Release archetype provides grounding and closure without activation.",
  noExceptions: true,
  relatedRules: ["R-SS-013", "R-SO-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-002: Micro time budget → Micro archetype
// ─────────────────────────────────────────────────────────────────────

export const R_AS_002: Rule = {
  id: "R-AS-002",
  name: "Archetype selection — ≤3 min gets micro",
  title: "Micro Archetype",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["archetype", "micro", "short", "time-budget"],
  condition: lte("timeBudgetMin", 3),
  action: {
    archetypeId: "micro",
    reason: "Time budget ≤3 minutes only supports micro archetype.",
    confidence: 1.0,
  },
  why: "Micro archetype is the only one that fits in ≤3 minutes. Other archetypes require minimum 5 minutes for settle+anchor.",
  relatedRules: ["R-SO-005"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-003: Gap ≥4 days → Re-entry (release/opening)
// ─────────────────────────────────────────────────────────────────────

export const R_AS_003: Rule = {
  id: "R-AS-003",
  name: "Archetype selection — Gap ≥4 days triggers re-entry",
  title: "Re-entry Archetype",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["archetype", "gap", "re-entry", "return"],
  condition: and(gte("daysSinceLastSession", 4), eq("crisisFlag", false)),
  action: {
    archetypeId: "release",
    timeOfDay: "night",
    fallbackArchetype: "opening",
    reason: "Return after gap needs re-entry archetype (release at night, opening otherwise).",
    confidence: 0.9,
  },
  why: "Re-entry after gap is psychologically distinct — user needs welcome without pressure. Release at night for closure, opening for day.",
  relatedRules: ["R-SS-002", "R-SS-015"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-004: Low energy → Release/Integration
// ─────────────────────────────────────────────────────────────────────

export const R_AS_004: Rule = {
  id: "R-AS-004",
  name: "Archetype selection — Low energy gets release or integration",
  title: "Low Energy Archetype",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["archetype", "low-energy", "release", "integration"],
  condition: and(eq("energyLevel", "low"), not(lte("timeBudgetMin", 3)), eq("crisisFlag", false)),
  action: {
    archetypeId: "release",
    timeOfDayEvening: "integration",
    timeOfDayNight: "release",
    timeOfDayMorning: "opening",
    timeOfDayMidday: "integration",
    reason: "Low energy cannot sustain practice_deep. Release/integration matches capacity.",
    confidence: 0.85,
  },
  why: "Low energy users need restorative, not developmental, sessions. Release (night) or integration (day) matches physiological state.",
  relatedRules: ["R-SS-005", "R-SO-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-005: Band 0-1 + morning + time ≥15 → Practice deep
// ─────────────────────────────────────────────────────────────────────

export const R_AS_005: Rule = {
  id: "R-AS-005",
  name: "Archetype selection — Band 0-1 morning with capacity gets practice_deep",
  title: "Beginner Morning Deep",
  domain: "archetype-selection",
  bandRange: [0, 1],
  priority: "HIGH",
  tags: ["archetype", "band-0", "band-1", "morning", "practice-deep"],
  condition: and(inOp("band", [0, 1]), eq("timeOfDay", "morning"), gte("timeBudgetMin", 15), eq("energyLevel", "medium"), eq("crisisFlag", false)),
  action: {
    archetypeId: "practice_deep",
    reason: "Band 0-1 morning with 15+ min and medium energy can do practice_deep.",
    confidence: 0.8,
  },
  why: "Morning is physiologically optimal for beginners. 15+ min allows full arc. Medium energy = not exhausted, not overactivated.",
  contraindications: ["If anxiety active: use opening instead", "If exhaustion: use release"],
  relatedRules: ["R-SS-001", "R-SS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-006: Band 2+ + midday + time ≥8 + no loops → Inquiry
// ─────────────────────────────────────────────────────────────────────

export const R_AS_006: Rule = {
  id: "R-AS-006",
  name: "Archetype selection — Band 2+ midday capacity gets inquiry",
  title: "Midday Inquiry",
  domain: "archetype-selection",
  bandRange: [2, 10],
  priority: "HIGH",
  tags: ["archetype", "band-2+", "midday", "inquiry", "capacity"],
  condition: and(gte("band", 2), eq("timeOfDay", "midday"), gte("timeBudgetMin", 8), eq("activeLoopsCount", 0), eq("crisisFlag", false)),
  action: {
    archetypeId: "inquiry",
    reason: "Band 2+ midday with capacity and no loops → inquiry archetype.",
    confidence: 0.85,
  },
  why: "Midday is cognitive peak. Band 2+ has witness capacity. No loops = space for inquiry. 8+ min allows inquiry arc.",
  contraindications: ["If loops active: use teaching or opening"],
  relatedRules: ["R-SS-010", "R-SO-007"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-007: Evening + no crisis → Integration
// ─────────────────────────────────────────────────────────────────────

export const R_AS_007: Rule = {
  id: "R-AS-007",
  name: "Archetype selection — Evening defaults to integration",
  title: "Evening Integration",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["archetype", "evening", "integration", "default"],
  condition: and(eq("timeOfDay", "evening"), eq("crisisFlag", false), not(lte("timeBudgetMin", 3))),
  action: {
    archetypeId: "integration",
    reason: "Evening default is integration — close the day's loop.",
    confidence: 0.75,
  },
  why: "Evening is for integration, not activation. Integration archetype processes the day without overstimulation.",
  contraindications: ["If heavy mood: use release", "If insomnia: use release"],
  relatedRules: ["R-SS-008", "R-SO-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-008: Night → Release (unless micro)
// ─────────────────────────────────────────────────────────────────────

export const R_AS_008: Rule = {
  id: "R-AS-008",
  name: "Archetype selection — Night always release",
  title: "Night Release",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["archetype", "night", "release", "sleep"],
  condition: and(eq("timeOfDay", "night"), not(lte("timeBudgetMin", 3)), eq("crisisFlag", false)),
  action: {
    archetypeId: "release",
    reason: "Night sessions must be release archetype for sleep preparation.",
    confidence: 0.95,
  },
  why: "Night activation disrupts sleep. Release archetype is the only sleep-safe shape. Micro (≤3 min) is the only exception.",
  contraindications: ["If user explicitly requests micro: allow"],
  relatedRules: ["R-SS-003", "R-SO-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-009: Shame loop → Opening (not release)
// ─────────────────────────────────────────────────────────────────────

export const R_AS_009: Rule = {
  id: "R-AS-009",
  name: "Archetype selection — Shame loop gets opening not release",
  title: "Shame Opening",
  domain: "archetype-selection",
  bandRange: [0, 2],
  priority: "HIGH",
  tags: ["archetype", "shame", "opening", "anti-release"],
  condition: and(inOp("band", [0, 1, 2]), contains("activeLoops", "shame-spiral"), eq("crisisFlag", false)),
  action: {
    archetypeId: "opening",
    reason: "Shame loops need opening (welcome) not release (closure). Release can feel like abandonment.",
    confidence: 0.9,
  },
  why: "Shame says 'you don't belong.' Release archetype (closure) reinforces 'go away.' Opening says 'you're welcome here.'",
  relatedRules: ["R-SS-014"],
};

// ─────────────────────────────────────────────────────────────────────
// R-AS-010: User preference override (with validation)
// ─────────────────────────────────────────────────────────────────────

export const R_AS_010: Rule = {
  id: "R-AS-010",
  name: "Archetype selection — User preference with validation",
  title: "User Preference Override",
  domain: "archetype-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["archetype", "user-preference", "override", "validation"],
  condition: and(eq("preferredArchetype", "valid"), not(eq("preferredArchetype", ""))),
  action: {
    archetypeId: "from_preferred",
    reason: "User explicitly requested this archetype.",
    confidence: 0.7,
    validation: {
      allowIf: ["band_sufficient", "time_sufficient", "not_crisis"],
      denyIf: ["crisis", "insufficient_band", "insufficient_time"],
      fallbackArchetype: "opening",
    },
  },
  why: "User agency matters, but must be validated against safety and capacity constraints.",
  relatedRules: ["R-AS-001", "R-AS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────────────────────────────

export const ARCHETYPE_SELECTION_RULES: Rule[] = [
  R_AS_001, R_AS_002, R_AS_003, R_AS_004, R_AS_005,
  R_AS_006, R_AS_007, R_AS_008, R_AS_009, R_AS_010,
];