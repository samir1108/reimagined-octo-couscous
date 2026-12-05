/**
 * PERSONALIZATION RULES
 * ────────────────────────────────────────────────
 * Rules that adapt sessions to individual user patterns, history, and preferences.
 * Domain: personalization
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
// R-PR-001: Adaptive history — Bias toward resonating archetypes
// ─────────────────────────────────────────────────────────────────────

export const R_PR_001: Rule = {
  id: "R-PR-001",
  name: "Personalization — Adaptive archetype resonance bias",
  title: "Resonance Bias",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["personalization", "adaptive", "resonance", "history", "bias"],
  condition: and(gte("journeyDay", 14), gte("completedSessions", 10)),
  action: {
    resonanceBias: {
      enabled: true,
      weight: 0.3,
      minQualityScore: 3.5,
      lookbackSessions: 30,
      decayFactor: 0.95,
    },
    rationale: "Bias toward archetypes that historically produced high quality scores for this user.",
  },
  why: "Users develop archetype preferences. Soft bias toward what works for them increases satisfaction and retention.",
  contraindications: ["Never override safety rules", "Never override crisis rules", "Only soft bias — hard constraints still apply"],
  relatedRules: ["R-AS-001", "R-AS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-002: Voice lineage resonance — Bias toward resonating master
// ─────────────────────────────────────────────────────────────────────

export const R_PR_002: Rule = {
  id: "R-PR-002",
  name: "Personalization — Voice lineage resonance",
  title: "Voice Lineage Resonance",
  domain: "personalization",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["personalization", "voice", "lineage", "master", "resonance"],
  condition: and(gte("journeyDay", 30), gte("completedSessions", 20)),
  action: {
    voiceBias: {
      enabled: true,
      lineages: ["head", "heart", "gut"],
      masters: {
        head: ["Ramana", "Krishnamurti", "Nisargadatta", "Shankara"],
        heart: ["Rumi", "Meera", "Ramakrishna", "Hafiz"],
        gut: ["Adiyogi/Shiva", "Patanjali", "Buddha", "Lao Tzu"],
      },
      weight: 0.25,
    },
    rationale: "Bias toward voice lineages/masters that historically resonated with user.",
  },
  why: "Users connect with specific wisdom traditions. Lineage resonance = deeper engagement and trust.",
  relatedRules: ["R-PR-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-003: Novelty seeking — Avoid repetitive step patterns
// ─────────────────────────────────────────────────────────────────────

export const R_PR_003: Rule = {
  id: "R-PR-003",
  name: "Personalization — Novelty filter for step sequences",
  title: "Novelty Filter",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["personalization", "novelty", "variety", "repetition", "embedding"],
  condition: gte("completedSessions", 5),
  action: {
    noveltyFilter: {
      enabled: true,
      similarityThreshold: 0.85,
      embeddingModel: "text-embedding-3-small",
      lookbackSteps: 100,
      repairAttempts: 1,
    },
    rationale: "Flag and regenerate steps too similar (>0.85 cosine similarity) to recent history.",
  },
  why: "Repetition = habituation = disengagement. Novelty maintains beginner's mind and explores new facets.",
  relatedRules: ["R-IS-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-004: Living theme — Continue today's theme arc
// ─────────────────────────────────────────────────────────────────────

export const R_PR_004: Rule = {
  id: "R-PR-004",
  name: "Personalization — Living theme continuation",
  title: "Living Theme",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["personalization", "theme", "arc", "continuity", "daily"],
  condition: eq("hasActiveTheme", true),
  action: {
    themeContinuation: {
      enabled: true,
      weight: 0.2,
      maxDepthIncrease: 1,
      subAngleVariation: true,
    },
    rationale: "Continue today's living theme arc in session intro and step selection.",
  },
  why: "Daily theme creates coherence across sessions. Today's session should advance the theme, not reset it.",
  relatedRules: ["R-PR-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-005: Future self whisper — Integrate unconsumed whisper
// ─────────────────────────────────────────────────────────────────────

export const R_PR_005: Rule = {
  id: "R-PR-005",
  name: "Personalization — Future self whisper integration",
  title: "Future Self Whisper",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["personalization", "whisper", "future-self", "continuity"],
  condition: eq("hasUnconsumedWhisper", true),
  action: {
    whisperIntegration: {
      enabled: true,
      weaveMode: true,
      maxLength: 22,
      toneOptions: ["tender", "fierce", "playful", "grave", "grateful"],
    },
    rationale: "Weave unconsumed future-self whisper into session intro (not quote directly).",
  },
  why: "Whispers are continuity threads. Weaving (not quoting) makes them feel like user's own insight emerging.",
  relatedRules: ["R-PR-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-006: Memory graph callback — Reference previous session
// ─────────────────────────────────────────────────────────────────────

export const R_PR_006: Rule = {
  id: "R-PR-006",
  name: "Personalization — Memory graph callback to previous session",
  title: "Memory Callback",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "MEDIUM",
  tags: ["personalization", "memory", "callback", "continuity", "graph"],
  condition: and(gte("journeyDay", 2), eq("hasPreviousSession", true)),
  action: {
    memoryCallback: {
      enabled: true,
      format: "hours-ago archetype loop dimension chakra closing-sentence",
      maxReferences: 1,
      position: "intro-sentence-1",
    },
    rationale: "Open with callback to previous session: '3 hours ago, in your Opening session on anxiety...'",
  },
  why: "Explicit continuity = user feels known. Memory graph callbacks create the 'it remembers me' experience.",
  relatedRules: ["R-PR-004", "R-PR-005"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-007: Practice progression — +1 level max per family
// ─────────────────────────────────────────────────────────────────────

export const R_PR_007: Rule = {
  id: "R-PR-007",
  name: "Personalization — Practice progression grammar (+1 level max)",
  title: "Progression Grammar",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["personalization", "progression", "practice", "level", "grammar"],
  condition: eq("composingSession", true),
  action: {
    progressionGrammar: {
      enabled: true,
      families: ["observation", "self_inquiry", "breath_awareness", "witnessing", "body_awareness", "bhakti", "karma", "jnana", "raja", "kriya", "tantra"],
      maxLevelJump: 1,
      currentLevelSource: "practiceLevels",
    },
    rationale: "Each step instantiates (family × focus × level). Never jump >+1 level above user's current level for that family.",
  },
  why: "Developmental progression requires scaffolding. +1 = growth edge. +2 = overwhelm. 0 = stagnation.",
  relatedRules: ["R-IS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-008: Signal-referenced whyForYou — Every step references named signal
// ─────────────────────────────────────────────────────────────────────

export const R_PR_008: Rule = {
  id: "R-PR-008",
  name: "Personalization — Every step whyForYou references named signal",
  title: "Signal-Referenced Reasoning",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["personalization", "why-for-you", "signal", "reasoning", "transparency"],
  condition: eq("composingSession", true),
  action: {
    whyForYouRules: {
      required: true,
      allowedReferences: ["loop:name", "dimension:name", "chakra:name", "practice:family:level", "memory:timeframe", "council:voice"],
      forbidden: ["vague", "generic", "good-for-you", "helps-with"],
      maxLength: 280,
    },
    rationale: "Every step must explain WHY for THIS user referencing a specific signal.",
  },
  why: "Transparency builds trust. 'Because it's good for you' = opaque. 'Because your anxiety loop is active' = transparent.",
  relatedRules: ["R-IS-001", "R-IS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-009: Chakra focus — Target blocked chakra in session
// ─────────────────────────────────────────────────────────────────────

export const R_PR_009: Rule = {
  id: "R-PR-009",
  name: "Personalization — Chakra focus targeting",
  title: "Chakra Focus",
  domain: "personalization",
  bandRange: [2, 10],
  priority: "MEDIUM",
  tags: ["personalization", "chakra", "focus", "blocked", "energy"],
  condition: and(gte("band", 2), eq("hasBlockedChakra", true)),
  action: {
    chakraFocus: {
      enabled: true,
      weight: 0.25,
      targetBlocked: true,
      practiceMapping: {
        root: ["body-scan", "groundingPoints", "karma-action"],
        sacral: ["body-emotional", "bhakti-manifestation", "tantra-energy"],
        solar: ["breath-pranayama", "raja-discipline", "inquiry-decision"],
        heart: ["bhakti-gratitude-guide", "inquiry-relationship", "witness-silent"],
        throat: ["inquiry-open", "journal-open", "witness-silent"],
        thirdEye: ["inquiry-self", "jnana-wisdom", "witness-silent"],
        crown: ["witness-silent", "jnana-study", "master-vedanta"],
      },
    },
    rationale: "Blocked chakra should be addressed by aligned practice in session.",
  },
  why: "Energetic blockages map to specific practices. Targeting the blocked center accelerates rebalancing.",
  relatedRules: ["R-IS-010", "R-IS-002"],
};

// ─────────────────────────────────────────────────────────────────────
// R-PR-010: User preference learning — Implicit preferences from behavior
// ─────────────────────────────────────────────────────────────────────

export const R_PR_010: Rule = {
  id: "R-PR-010",
  name: "Personalization — Implicit preference learning from behavior",
  title: "Implicit Preference Learning",
  domain: "personalization",
  bandRange: [0, 10],
  priority: "LOW",
  tags: ["personalization", "implicit", "preference", "learning", "behavior"],
  condition: gte("completedSessions", 20),
  action: {
    implicitLearning: {
      enabled: true,
      signals: {
        completionRate: { weight: 0.4, threshold: 0.8 },
        dwellTime: { weight: 0.3, threshold: 1.2 },
        repeatRate: { weight: 0.2, threshold: 2 },
        explicitRating: { weight: 0.1 },
      },
      updateFrequency: "daily",
      decayHalfLife: 30,
    },
    rationale: "Learn preferences from completion, dwell, repeat, rating — not just explicit choices.",
  },
  why: "Users often don't know what they need. Behavioral signals reveal true preferences better than self-report.",
  relatedRules: ["R-PR-001", "R-PR-003"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────────────────────────────

export const PERSONALIZATION_RULES: Rule[] = [
  R_PR_001, R_PR_002, R_PR_003, R_PR_004, R_PR_005,
  R_PR_006, R_PR_007, R_PR_008, R_PR_009, R_PR_010,
];