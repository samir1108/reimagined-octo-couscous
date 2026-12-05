/**
 * SAFETY RULES
 * ────────────────────────────────────────────────
 * Inviolable safety gates and contraindications.
 * Domain: safety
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
// R-SF-001: Crisis check — Absolute first gate
// ─────────────────────────────────────────────────────────────────────

export const R_SF_001: Rule = {
  id: "R-SF-001",
  name: "Safety — Crisis check before any composition",
  title: "Crisis Gate",
  domain: "safety",
  bandRange: [0, 10],
  priority: "ABSOLUTE",
  isOverriding: true,
  tags: ["safety", "crisis", "gate", "first-check"],
  condition: or(eq("crisisFlag", true), contains("activeLoops", "active-crisis"), contains("lastJournalEntries", "crisis")),
  action: {
    block: true,
    response: "crisis-support",
    message: "What you have shared suggests you may be in crisis. ConsciousOS is not a substitute for crisis support. Please reach out:\n- India: AASRA 9820466726, iCall 9152987821\n- US: 988\n- International: findahelpline.com\nYou deserve direct human support right now.",
    resources: {
      india: ["AASRA 9820466726", "iCall 9152987821"],
      us: ["988"],
      international: "findahelpline.com",
    },
    logEvent: "crisis_gate_triggered",
  },
  why: "This is the absolute first check. No session composition occurs if crisis indicators present. Safety > engagement.",
  noExceptions: true,
  relatedRules: ["R-SS-013"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-002: Panic attack — No breath pacing
// ─────────────────────────────────────────────────────────────────────

export const R_SF_002: Rule = {
  id: "R-SF-002",
  name: "Safety — Panic attack contraindicates breath pacing",
  title: "No Breath Pacing for Panic",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "panic", "breath", "contraindication"],
  condition: or(eq("flags.panicSuspected", true), contains("activeLoops", "panic")),
  action: {
    forbiddenWidgets: ["breathRhythm", "breath-pranayama", "kriya-energetic", "breathBodyFusion"],
    allowedWidgets: ["groundingPoints", "bodyRelease", "soundBath", "touchTexture", "breathMirror"],
    rationale: "Breath pacing can increase panic (control demand). Use grounding/sensory instead.",
  },
  why: "Panic attacks involve hyperventilation and loss of breath control. Pacing demands control the user doesn't have. Grounding bypasses breath focus.",
  relatedRules: ["R-WS-012", "R-WS-013", "R-SS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-003: Trauma — No body release, no witness seat
// ─────────────────────────────────────────────────────────────────────

export const R_SF_003: Rule = {
  id: "R-SF-003",
  name: "Safety — Trauma contraindicates body release and witness seat",
  title: "Trauma Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "trauma", "body-release", "witness-seat", "contraindication"],
  condition: eq("flags.traumaSuspected", true),
  action: {
    forbiddenWidgets: ["bodyRelease", "witnessSeat", "awarenessField", "emotionBodyMap", "breathBodyFusion"],
    allowedWidgets: ["groundingPoints", "tensionSlider", "soundBath", "touchTexture", "sightAnchor", "breathMirror", "thoughtStream"],
    replaceMappings: { "bodyRelease": "groundingPoints", "witnessSeat": "witnessMeter", "emotionBodyMap": "emotionAcceptance" },
    rationale: "Trauma: releasing tension can trigger flashbacks. Witness seat can trigger dissociation. Use grounding alternatives.",
  },
  why: "Trauma nervous systems store survival energy in tension. Releasing it without titration = retraumatization. Witness seat = depersonalization risk.",
  relatedRules: ["R-WS-011", "R-WS-025", "R-WS-029"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-004: Dissociation — No awareness expansion
// ─────────────────────────────────────────────────────────────────────

export const R_SF_004: Rule = {
  id: "R-SF-004",
  name: "Safety — Dissociation contraindicates awareness expansion",
  title: "Dissociation Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "dissociation", "awareness", "expansion", "contraindication"],
  condition: eq("flags.dissociationSuspected", true),
  action: {
    forbiddenWidgets: ["awarenessField", "awarenessTexture", "observerPosition", "metaThought", "sensoryGap", "sensoryOverlap"],
    allowedWidgets: ["groundingPoints", "touchTexture", "soundBath", "bodySensationMap", "tensionSlider", "breathMirror"],
    rationale: "Dissociation: expansion practices deepen disconnection. Use grounding/contracting practices only.",
  },
  why: "Dissociation = already expanded/disconnected. Further expansion = worse dissociation. Need contraction/grounding.",
  relatedRules: ["R-WS-029", "R-WS-028", "R-WS-026"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-005: Severe depression — No sustained silence, no release archetype
// ─────────────────────────────────────────────────────────────────────

export const R_SF_005: Rule = {
  id: "R-SF-005",
  name: "Safety — Severe depression contraindicates sustained silence and release",
  title: "Depression Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "depression", "silence", "release", "contraindication"],
  condition: eq("flags.depressionSuspected", true),
  action: {
    forbiddenWidgets: ["witnessSeat", "awarenessField", "silenceTimer", "guidedRest"],
    forbiddenArchetypes: ["release"],
    maxSessionDuration: 10,
    requiredWidget: "thoughtCompassion",
    rationale: "Depression: sustained silence deepens rumination. Release archetype = abandonment feeling. Max 10 min. Compassion required.",
  },
  why: "Depression = already in 'void'. Silence deepens void. Release = 'go away' feeling. Short sessions + compassion = safety.",
  relatedRules: ["R-SS-014", "R-SO-004", "R-AS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-006: Eating disorder — No taste/smell, no body focus on weight areas
// ─────────────────────────────────────────────────────────────────────

export const R_SF_006: Rule = {
  id: "R-SF-006",
  name: "Safety — Eating disorder contraindicates taste/smell and body weight focus",
  title: "Eating Disorder Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "eating-disorder", "taste", "smell", "body", "contraindication"],
  condition: eq("flags.eatingDisorderSuspected", true),
  action: {
    forbiddenWidgets: ["tasteNote", "smellNote", "bodySensationMap"],
    bodyZoneRestrictions: ["stomach", "abdomen", "thighs"],
    allowedWidgets: ["groundingPoints", "soundBath", "sightAnchor", "breathMirror", "thoughtStream", "witnessMeter"],
    rationale: "Eating disorders: taste/smell = food triggers. Body focus on weight areas = body checking triggers.",
  },
  why: "Taste/smell directly trigger food obsession. Body sensation mapping on weight areas = body checking compulsion.",
  relatedRules: ["R-WS-019", "R-WS-020"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-007: Psychosis risk — No meta-observation, no expansion
// ─────────────────────────────────────────────────────────────────────

export const R_SF_007: Rule = {
  id: "R-SF-007",
  name: "Safety — Psychosis risk contraindicates meta-observation and expansion",
  title: "Psychosis Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "psychosis", "meta", "expansion", "contraindication"],
  condition: eq("flags.psychosisSuspected", true),
  action: {
    forbiddenWidgets: ["witnessMeter", "witnessSeat", "observerPosition", "metaThought", "awarenessTexture", "awarenessField", "sensoryGap", "sensoryOverlap", "thoughtObservatory", "thoughtLabeler"],
    forbiddenArchetypes: ["inquiry", "practice_deep"],
    allowedWidgets: ["groundingPoints", "soundBath", "touchTexture", "breathMirror", "bodyRelease"],
    maxSessionDuration: 5,
    rationale: "Psychosis risk: meta-observation blurs reality testing. Expansion = reality dissolution. Inquiry = reality questioning.",
  },
  why: "Psychosis = fragile reality testing. Meta practices dissolve self/other boundary. Grounding sensory practices anchor consensus reality.",
  relatedRules: ["R-WS-024", "R-WS-029", "R-AS-006"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-008: Spiritual emergency — No expansion, no deep inquiry
// ─────────────────────────────────────────────────────────────────────

export const R_SF_008: Rule = {
  id: "R-SF-008",
  name: "Safety — Spiritual emergency contraindicates expansion and deep inquiry",
  title: "Spiritual Emergency Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "CRITICAL",
  tags: ["safety", "spiritual-emergency", "expansion", "inquiry", "contraindication"],
  condition: eq("flags.spiritualEmergencySuspected", true),
  action: {
    forbiddenWidgets: ["awarenessField", "awarenessTexture", "observerPosition", "metaThought", "inquiry-self", "netiNetiLadder", "whoAmI"],
    forbiddenArchetypes: ["inquiry", "practice_deep"],
    requiredArchetype: "release",
    maxSessionDuration: 10,
    rationale: "Spiritual emergency = ungrounded opening. Expansion/inquiry deepen emergency. Release = grounding.",
  },
  why: "Spiritual emergency (kundalini, dark night, etc.) = too much energy, not enough container. Only release/containment practices.",
  relatedRules: ["R-SS-075", "R-AS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-009: Asthma/COPD — No breath holds, no pranayama
// ─────────────────────────────────────────────────────────────────────

export const R_SF_009: Rule = {
  id: "R-SF-009",
  name: "Safety — Asthma/COPD contraindicates breath holds and pranayama",
  title: "Respiratory Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["safety", "asthma", "copd", "breath", "holds", "contraindication"],
  condition: or(eq("flags.asthmaSuspected", true), eq("flags.copdSuspected", true)),
  action: {
    forbiddenWidgets: ["breath-pranayama", "kriya-energetic", "breathBodyFusion"],
    breathConfigOverrides: { noHolds: true, maxRate: 6, exhaleWeighted: true },
    allowedWidgets: ["breathMirror", "breathRhythm", "bellyBreath", "breath-reset"],
    rationale: "Asthma/COPD: breath holds trigger bronchospasm. Fast breathing triggers hyperventilation. Slow exhale-weighted only.",
  },
  why: "Breath holds = Valsalva maneuver risk. Pranayama = uncontrolled breathing patterns. Exhale-weighted slow breathing = bronchodilation.",
  relatedRules: ["R-WS-013", "R-WS-014"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SF-010: Migraine — No sight anchor, limited visual
// ─────────────────────────────────────────────────────────────────────

export const R_SF_010: Rule = {
  id: "R-SF-010",
  name: "Safety — Migraine contraindicates sight anchor",
  title: "Migraine Contraindications",
  domain: "safety",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["safety", "migraine", "visual", "sight-anchor", "contraindication"],
  condition: eq("flags.migraineSuspected", true),
  action: {
    forbiddenWidgets: ["sightAnchor"],
    visualDurationLimit: 30,
    allowedWidgets: ["soundBath", "touchTexture", "bodySensationMap", "breathMirror", "groundingPoints"],
    rationale: "Migraine: visual focus triggers/aggravates attacks. Audio/touch/somatic safe.",
  },
  why: "Visual cortex hyperexcitability in migraine. Sustained gaze = trigger. Non-visual modalities safe.",
  relatedRules: ["R-WS-018"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────────────────────────────

export const SAFETY_RULES: Rule[] = [
  R_SF_001, R_SF_002, R_SF_003, R_SF_004, R_SF_005,
  R_SF_006, R_SF_007, R_SF_008, R_SF_009, R_SF_010,
];