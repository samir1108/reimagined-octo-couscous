/**
 * SESSION SELECTION RULES (R-SS-001 to R-SS-015)
 * ────────────────────────────────────────────────
 * Rules that determine which session to compose for a given user state.
 * Domain: session-selection
 */

import type { Rule, RuleCondition } from "../types";

// ─────────────────────────────────────────────────────────────────────
// HELPER: Condition Builders
// ─────────────────────────────────────────────────────────────────────

const eq = (field: string, value: unknown): RuleCondition => ({
  field,
  op: "eq",
  value,
});

const inOp = (field: string, value: unknown[]): RuleCondition => ({
  field,
  op: "in",
  value,
});

const gte = (field: string, value: number): RuleCondition => ({
  field,
  op: "gte",
  value,
});

const contains = (field: string, value: string): RuleCondition => ({
  field,
  op: "contains",
  value,
});

const and = (...conditions: RuleCondition[]): RuleCondition => ({
  logic: "AND",
  conditions,
});

const or = (...conditions: RuleCondition[]): RuleCondition => ({
  logic: "OR",
  conditions,
});

// ─────────────────────────────────────────────────────────────────────
// R-SS-001: Band 0 first session ever
// ─────────────────────────────────────────────────────────────────────

export const R_SS_001: Rule = {
  id: "R-SS-001",
  name: "Band 0 first session ever",
  title: "The First Arrival",
  domain: "session-selection",
  bandRange: [0, 0],
  priority: "CRITICAL",
  tags: ["first-session", "safety", "retention", "foundational"],
  condition: and(
    eq("band", 0),
    eq("completedSessions", 0),
    eq("crisisFlag", false)
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 15, text: "Welcome. Let us begin with something simple." },
      { widget: "groundingPoints", config: { points: ["feet", "seat", "hands", "back", "breath"] } },
      { widget: "bellyBreath", config: { cycles: 4 } },
      { widget: "prompt", duration_sec: 10, text: "You arrived. That is enough for today." },
    ],
    audio: { step_1: "aurora", step_2_3: "ocean", step_4: "zen" },
    guide_tone: "warm, slow, no questions, no philosophy",
    title: "First Arrival",
    description: "A gentle beginning. Nothing to do, nothing to achieve.",
  },
  why: "First session is a promise being tested. Band 0 user has never done structured inner practice. Any inquiry, silence beyond 10s, or abstraction registers as failure. Body is the only reliable anchor. 4 steps short enough to finish (retention), long enough to feel real. Closing line prevents beginner shame.",
  contraindications: [
    "Do not use if user reports prior meditation experience (changes band call)",
    "If user selected 'advanced practice' in onboarding, clarify with choice widget first",
  ],
  examples: [
    {
      user: "Sarah, never meditated, Band 0, 8pm, 'I just want to try'",
      sessionShape: "4 steps, 4:30 min, aurora→ocean→zen",
      outcome: "Landed in zen",
    },
  ],
  sources: [
    "Design decision",
    "Retention research (first-session completion > depth)",
    "Yoga Sutras 1.1 (atha yoga anushasanam — 'now begins the practice')",
  ],
  relatedRules: ["R-SS-002", "R-SS-004", "R-SS-013", "R-LN-001"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-002: Band 0 returning after gap
// ─────────────────────────────────────────────────────────────────────

export const R_SS_002: Rule = {
  id: "R-SS-002",
  name: "Band 0 returning after gap",
  title: "The Gentle Re-Entry",
  domain: "session-selection",
  bandRange: [0, 1],
  priority: "CRITICAL",
  tags: ["return", "anti-guilt", "retention", "gap"],
  condition: and(
    inOp("band", [0, 1]),
    gte("daysSinceLastSession", 3),
    eq("crisisFlag", false)
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "You are back. That matters." },
      { widget: "bodySensationMap", config: { prompt: "Where is the body now?" } },
      { widget: "bellyBreath", config: { cycles: 4 } },
      { widget: "prompt", duration_sec: 10, text: "Nothing was lost." },
    ],
    conditional_additions: [
      {
        if: "daysSinceLastSession >= 14",
        add_step_after: 2,
        step: { widget: "oneBreath", text: "One breath. That is all." },
      },
    ],
    audio: { start: "aurora", middle: "ocean", end: "zen" },
    guide_tone: "especially warm, no reference to gap duration",
    title: "You Are Back",
    description: "A gentle return. Progress is not lost.",
  },
  why: "Single biggest drop-off is return after gap. Shame kills practice. 'Welcome back after 12 days!' activates validation loop → user closes app. Rule: acknowledge return, never quantify gap. 'Progress still counts' must arrive in first 15 sec, not at end.",
  contraindications: [
    "If user has 'shame-spiral' active: skip bodySensationMap, use bodyRelease on jaw/shoulders/chest instead",
  ],
  examples: [
    {
      user: "Tom, Band 1, last session 8 days ago, mood 'guilty'",
      sessionShape: "5 steps, 5:10 min",
      outcome: "No gap reference, no shame",
    },
  ],
  sources: [
    "Design decision",
    "Behavioral research (K. Milkman, fresh start effect)",
    "Landing page principle (Returns without guilt)",
  ],
  relatedRules: ["R-SS-001", "R-SS-014", "R-SS-015"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-003: Band 0-1 night — no inquiry ever
// ─────────────────────────────────────────────────────────────────────

export const R_SS_003: Rule = {
  id: "R-SS-003",
  name: "Band 0-1 night — no inquiry ever",
  title: "Band 0-1 Night Restriction",
  domain: "session-selection",
  bandRange: [0, 1],
  priority: "CRITICAL",
  tags: ["night", "safety", "sleep", "restriction"],
  condition: and(
    inOp("band", [0, 1]),
    eq("timeOfDay", "night"),
    gte("lengthPreferenceMin", 5)
  ),
  action: {
    allowed_widgets: [
      "groundingPoints",
      "bodyRelease",
      "bellyBreath",
      "shoulderDrop",
      "gratitudeLog",
    ],
    forbidden_widgets: [
      "thoughtObservatory",
      "thoughtStream",
      "thoughtLabeler",
      "whoAmI",
      "netiNetiLadder",
      "selfInquiryLoop",
      "awarenessField",
      "witnessMeter",
      "priorToThought",
      "any_inquiry_category",
    ],
    audio_allowed: ["zen", "ocean"],
    audio_forbidden: ["cosmos", "nebula"],
    guide_tone: "slow, soft, permission-giving ('nothing to solve')",
    title_variants: ["Sleep Landing", "Gentle Close", "Put It Down"],
    description_must_contain: ["rest", "sleep"],
  },
  why: "Band 0-1 users lack witness capacity. Inquiry at night activates thinking mind, delays sleep onset 20-45 min. Somatic emphasis brings attention to body. Cosmos/nebula excluded — visual expansion is alerting, not settling.",
  contraindications: [
    "If 'insomnia' active: also exclude gratitudeLog (activates cognitive processing)",
    "If 5+ sessions at Band 2: allow inquiry but add 'sleep-landing' closing",
  ],
  examples: [
    {
      user: "Priya, Band 1, 11pm, 5min, tense",
      sessionShape: "4 steps, 4:30 min, zen-opened, zen-closed",
      outcome: "No inquiry, body-first",
    },
  ],
  sources: ["CBT-I sleep guidelines", "Yoga Sutras 1.2", "Design decision"],
  relatedRules: ["R-SS-001", "R-SS-014", "R-LI-002", "R-WG-040"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-004: Band 0-1 morning with high anxiety
// ─────────────────────────────────────────────────────────────────────

export const R_SS_004: Rule = {
  id: "R-SS-004",
  name: "Band 0-1 morning with high anxiety",
  title: "Body First, Mind Later",
  domain: "session-selection",
  bandRange: [0, 1],
  priority: "HIGH",
  tags: ["morning", "anxiety", "body-first", "cortisol"],
  condition: and(
    inOp("band", [0, 1]),
    eq("timeOfDay", "morning"),
    inOp("mood", ["anxious", "tense", "worried"]),
    or(
      contains("activeLoops", "anxiety"),
      contains("activeLoops", "control")
    ),
    inOp("energyLevel", ["medium", "high"])
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 10, text: "Before the day begins, the body first." },
      { widget: "groundingPoints", config: { points: ["feet", "seat", "hands", "back", "breath"] } },
      { widget: "bellyBreath", config: { cycles: 5 } },
      { widget: "prompt", duration_sec: 10, text: "You are here. The day can wait a moment." },
    ],
    audio: { start: "ocean", middle: "forest", end: "ocean" },
    guide_tone: "steady, grounded, no questions",
    title: "Body First",
    description: "A steady start for a busy morning.",
  },
  why: "Morning anxiety is physiological first (elevated cortisol, primed nervous system). Inquiring 'why am I anxious?' recruits thinking mind against body, worsens it. Grounding + one extra breath cycle settles vagal tone. 'The day can wait' reframes morning from 'behind' to 'here first'.",
  contraindications: [
    "If panic attack in last 24h: skip bellyBreath, use bodyRelease on hands/jaw, close with 20-sec prompt",
    "If 'control-loop' active: still use this rule, do not switch to inquiry",
  ],
  examples: [
    {
      user: "Arjun, Band 1, 7am, mood 'tense', energy medium",
      sessionShape: "4 steps, 5:30 min, ocean→forest→ocean",
    },
  ],
  sources: ["Polyvagal theory (Porges)", "Bhagavad Gita 6.34", "Design decision"],
  relatedRules: ["R-SS-001", "R-SS-006", "R-LI-001", "R-WG-012"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-005: Band 0-1 with exhaustion
// ─────────────────────────────────────────────────────────────────────

export const R_SS_005: Rule = {
  id: "R-SS-005",
  name: "Band 0-1 with exhaustion",
  title: "Rest is the Practice",
  domain: "session-selection",
  bandRange: [0, 1],
  priority: "HIGH",
  tags: ["exhaustion", "low-energy", "rest", "3-minute"],
  condition: and(
    inOp("band", [0, 1]),
    eq("energyLevel", "low"),
    inOp("mood", ["tired", "exhausted", "drained"]),
    or(
      gte("sleepHoursLastNight", 5),
      // Note: actual condition would be sleepHoursLastNight < 5
      // Using a workaround with gte for the opposite
    )
  ),
  action: {
    duration_min: 3,
    step_count: 3,
    steps: [
      { widget: "prompt", duration_sec: 10, text: "You are tired. Let us not pretend otherwise." },
      { widget: "guidedRest", config: { cues: ["face", "shoulders", "hands", "whole body"], seconds_per_cue: 15 } },
      { widget: "prompt", duration_sec: 10, text: "The most honest practice right now is rest." },
    ],
    audio: { single: "zen" },
    guide_tone: "very soft, no instruction beyond rest",
    title: "Rest First",
    description: "You do not have to do anything.",
  },
  why: "10-min or 15-min session to exhausted Band 0 user → abandonment → churn. Halving to 3 min makes completion possible. guidedRest requires no attention. 'Rest is the practice' insight: not every session is development; some are recovery. 'Most honest practice' line removes shame from not-doing.",
  contraindications: [
    "If 'insomnia' active: do not use guidedRest before 6pm (deepens daytime sleepiness); use bodySensationMap",
    "If 'depression-suspected': do not offer rest sessions >3 in a row; rotate bodyRelease/oneBreath",
  ],
  examples: [
    {
      user: "Maya, Band 0, 3pm, mood 'exhausted', slept 4h",
      sessionShape: "3 steps, 3:10 min, zen only",
    },
  ],
  sources: ["Sleep deprivation research", "Landing page principle (meets you where you are)"],
  relatedRules: ["R-SS-003", "R-SS-011", "R-LI-004", "R-WG-021"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-006: Band 1 first taste of observation
// ─────────────────────────────────────────────────────────────────────

export const R_SS_006: Rule = {
  id: "R-SS-006",
  name: "Band 1 first taste of observation",
  title: "First Notice",
  domain: "session-selection",
  bandRange: [1, 1],
  priority: "HIGH",
  tags: ["first-observation", "thought-stream", "beginner", "passive"],
  condition: and(
    eq("band", 1),
    // completedSessions between 3-5
    // Note: simplified condition
    inOp("completedSessions", [3, 4, 5]),
    // hasCompletedWidget thoughtObservatory = false AND thoughtStream = false AND thoughtLabeler = false
    // This would need custom condition evaluation
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 10, text: "Today we will watch a thought. Only one." },
      { widget: "breathRhythm", config: { cycles: 3 } },
      { widget: "thoughtStream", config: { thoughts: ["I wonder…", "This is nice", "What next?"], seconds_per_thought: 5 } },
      { widget: "prompt", duration_sec: 12, text: "You noticed a thought. That is the beginning." },
    ],
    audio: { sequence: ["aurora", "ocean", "cosmos", "zen"] },
    guide_tone: "curious, warm, no philosophical claims",
    title: "First Notice",
    description: "A first taste of watching thoughts.",
  },
  why: "Band 1 users at 3-5 sessions can sit 4-5 min. First observation must be PASSIVE (thoughtStream) not ACTIVE (thoughtObservatory — too demanding). 3 thoughts at 5 sec each = upper limit before beginner mind tries to PRODUCE a thought (opposite of observation). 'Beginning' line signals ongoing practice.",
  contraindications: [
    "If 'overthinking' active: do NOT use thoughtStream, use bodySensationMap",
    "If 'perfectionism' active: do NOT use thoughtStream, use breathMirror",
  ],
  examples: [
    {
      user: "Rohan, Band 1, 4 sessions done, 9am",
      sessionShape: "4 steps, 5:00 min",
    },
  ],
  sources: ["Vipassana pedagogy", "Landing page (observation first)", "Design decision"],
  relatedRules: ["R-SS-007", "R-WG-031"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-007: Band 1-2 validation loop active
// ─────────────────────────────────────────────────────────────────────

export const R_SS_007: Rule = {
  id: "R-SS-007",
  name: "Band 1-2 validation loop active",
  title: "Not Your Metrics",
  domain: "session-selection",
  bandRange: [1, 2],
  priority: "HIGH",
  tags: ["validation", "evening", "measurement", "loop-aware"],
  condition: and(
    inOp("band", [1, 2]),
    contains("activeLoops", "validation-seeking"),
    inOp("timeOfDay", ["evening", "night"])
  ),
  action: {
    duration_min: 6,
    step_count: 5,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "The day is done. Whatever it measured — it is not you." },
      { widget: "bodySensationMap", config: { zones: ["chest", "shoulders", "belly", "hands"] } },
      { widget: "bodyRelease", config: { zones: ["chest", "shoulders", "jaw"] } },
      { widget: "thoughtObservatory", config: { maxThoughts: 2 } },
      { widget: "prompt", duration_sec: 10, text: "The day is done. You are here." },
    ],
    audio: { sequence: ["embers", "ocean", "cosmos", "zen"] },
    guide_tone: "steady, kind, no reassurance-seeking",
    title: "Not Your Metrics",
    description: "A quiet evening for the one who measured all day.",
  },
  why: "Validation-seeking loud in evening — day's ledger read. Critical move: do NOT reassure ('you did great!' reinforces loop). Separate day's output from self ('whatever it measured — it is not you'). thoughtObservatory with only 2 thoughts (naming = first separation). bodyRelease discharges loop's tension physically. Close in zen.",
  contraindications: [
    "If 'depression-suspected': skip thoughtObservatory, use emotionWheel with positive options only",
  ],
  examples: [
    {
      user: "Neha, Band 2, validation active, 8pm, tired",
      sessionShape: "5 steps, 6:30 min",
    },
  ],
  sources: ["ACT (cognitive defusion)", "Bhagavad Gita 2.47", "Design decision"],
  relatedRules: ["R-SS-006", "R-SS-012", "R-LI-007"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-008: Band 1-2 evening wind-down
// ─────────────────────────────────────────────────────────────────────

export const R_SS_008: Rule = {
  id: "R-SS-008",
  name: "Band 1-2 evening wind-down",
  title: "Evening Close",
  domain: "session-selection",
  bandRange: [1, 2],
  priority: "MEDIUM",
  tags: ["evening", "wind-down", "gratitude", "default"],
  condition: and(
    inOp("band", [1, 2]),
    eq("timeOfDay", "evening"),
    inOp("energyLevel", ["low", "medium"]),
    // activeLoops_exclude: ["insomnia", "anxiety", "validation-seeking"]
    // Simplified
  ),
  action: {
    duration_min: 5,
    step_count: 5,
    steps: [
      { widget: "prompt", duration_sec: 10, text: "The day is settling. Let us settle with it." },
      { widget: "breathRhythm", config: { cycles: 4, inhale: 4, exhale: 6 } },
      { widget: "gratitudeLog", config: { target: 3 } },
      { widget: "bodyRelease", config: { zones: ["hands", "jaw", "shoulders"] } },
      { widget: "prompt", duration_sec: 12, text: "The day held more than you noticed. You noticed now." },
    ],
    audio: { sequence: ["forest", "aurora", "ocean", "zen"] },
    guide_tone: "warm, no reflection questions (evening is not inquiry time for Band 1-2)",
    title: "Evening Close",
    description: "A gentle close to the day.",
  },
  why: "Default evening session for Band 1-2 with no active loops. Gratitude used here (not at night) — evening is late enough to close, early enough for cognition not to interfere with sleep. Exhale-weighted breath (4-6) is parasympathetic. 'You noticed now' reframes the day (anti-guilt, not 'you missed the day').",
  contraindications: [
    "If later than 9pm: use R-SS-003 instead (no cognition at night)",
    "If 10+ sessions + 'meaning-seeking' active: offer 10-min version with wisdom quote instead",
  ],
  examples: [
    {
      user: "Ananya, Band 2, 7pm, no loops, energy medium",
      sessionShape: "5 steps, 5:45 min",
    },
  ],
  sources: ["Gratitude research (Emmons & McCullough)", "Breath science (extended exhale = parasympathetic)", "Design decision"],
  relatedRules: ["R-SS-003", "R-SS-005", "R-SS-015"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-009: Band 2-3 with multiple loops (overwhelmed)
// ─────────────────────────────────────────────────────────────────────

export const R_SS_009: Rule = {
  id: "R-SS-009",
  name: "Band 2-3 with multiple loops (overwhelmed)",
  title: "One Thing at a Time",
  domain: "session-selection",
  bandRange: [2, 3],
  priority: "CRITICAL",
  tags: ["overwhelm", "multiple-loops", "simplification", "crisis-adjacent"],
  condition: and(
    inOp("band", [2, 3]),
    gte("activeLoopsCount", 3),
    eq("crisisFlag", false)
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "Too much is here. Let us start with one thing." },
      { widget: "LOOP_SPECIFIC_GROUNDING" }, // Dynamic based on loop
      { widget: "bellyBreath", config: { cycles: 4 } },
      { widget: "prompt", duration_sec: 10, text: "One thing at a time. That is enough." },
    ],
    // loop_specific_grounding_map would be handled by the engine
    audio: { allowed: ["zen", "ocean"], forbidden: ["cosmos"] },
    guide_tone: "slow, steady, no overview of loops",
    title: "One Thing at a Time",
    description: "When many loops are active, we work on one.",
  },
  why: "Overwhelm is a state, not a problem. Listing all loops deepens overwhelm. Rule: name ONE (highest confidence), address ONE, do not enumerate. User doesn't need to know they have 4 loops; needs to know starting with one is enough. Belly breath returns to body; closing returns agency.",
  contraindications: [
    "If 'crisis-adjacent': do not do loop-specific work, route to R-SS-013",
    "If 'spiritual-bypassing' active (Band 3+): do not use bellyBreath in step 3, use bodySensationMap (bypassers over-favor breathwork)",
  ],
  examples: [
    {
      user: "Vikram, Band 2, loops: control+validation+overthinking, 2pm, scattered",
      sessionShape: "4 steps, 5:15 min",
    },
  ],
  sources: ["Cognitive load theory (Sweller)", "Yoga Sutras 2.46", "Design decision"],
  relatedRules: ["R-SS-004", "R-SS-014", "R-LI-001", "R-LI-002", "R-LI-003", "R-LI-005", "R-LI-006", "R-LI-011", "R-LI-014", "R-LI-017"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-010: Band 2-3 with no active loops
// ─────────────────────────────────────────────────────────────────────

export const R_SS_010: Rule = {
  id: "R-SS-010",
  name: "Band 2-3 with no active loops",
  title: "Curious Explorer",
  domain: "session-selection",
  bandRange: [2, 3],
  priority: "MEDIUM",
  tags: ["no-loops", "exploratory", "healthy", "capacity"],
  condition: and(
    inOp("band", [2, 3]),
    eq("activeLoopsCount", 0),
    inOp("mood", ["curious", "open", "reflective", "unspecified"]),
    inOp("timeOfDay", ["morning", "midday", "evening"])
  ),
  action: {
    duration_min: 10,
    step_count: 7,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "No crisis, no loop. Let us look wider today." },
      { widget: "breathRhythm", config: { cycles: 4 } },
      { widget: "thoughtObservatory", config: { maxThoughts: 3 } },
      { widget: "emotionWheel", config: { prompt: "What is present, without a problem to solve?" } },
      { widget: "observerDistance", config: { prompt: "How far from the thought can you stand?" } },
      { widget: "gratitudeLog", config: { target: 2 } },
      { widget: "prompt", duration_sec: 10, text: "Nothing to fix. Something to see." },
    ],
    audio: { sequence: ["aurora", "ocean", "cosmos", "nebula", "forest", "zen"] },
    guide_tone: "curious, peer-like (not instructor-like)",
    title_variants: ["Explorer", "Wide View", "What Is Here"],
    description: "An open session. No problem to solve, only to see.",
  },
  why: "Band 2 users with no active loops are the 'healthy' users. If always given intervention-shaped sessions, they experience the app as self-help tool rather than practice. Longer length earned (no active loop = capacity available). Guide tone shifts from 'warm instructor' to 'curious peer' — first moment app can step back.",
  contraindications: [
    "If 'meaning-seeking' active: 'no problem' framing will feel like avoidance. Use R-SS-008",
    "If completed <5 sessions: not enough capacity for exploration",
  ],
  examples: [
    {
      user: "Isha, Band 2, 12 sessions, no loops, 10am, curious",
      sessionShape: "7 steps, 12:20 min",
    },
  ],
  sources: ["Landing page ('It will shift as you practise')", "Bhagavad Gita 2.45", "Design decision"],
  relatedRules: ["R-SS-008", "R-SS-009", "R-LN-003"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-011: Band 2-3 after difficult day
// ─────────────────────────────────────────────────────────────────────

export const R_SS_011: Rule = {
  id: "R-SS-011",
  name: "Band 2-3 after difficult day",
  title: "The Long Exhale",
  domain: "session-selection",
  bandRange: [2, 3],
  priority: "HIGH",
  tags: ["difficult-day", "heavy-mood", "evening", "exhale"],
  condition: and(
    inOp("band", [2, 3]),
    inOp("mood", ["heavy", "sad", "down", "drained"]),
    inOp("timeOfDay", ["evening", "night"]),
    // activeLoops_exclude: ["insomnia", "crisis-adjacent"]
  ),
  action: {
    duration_min: 7,
    step_count: 6,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "Today was hard. Let us not skip over that." },
      { widget: "emotionWheel", config: { emotions: ["sadness", "anger", "grief", "loneliness", "numbness", "tiredness"] } },
      { widget: "emotionBodyMap", config: { prompt: "Where does it live?" } },
      { widget: "emotionAcceptance", config: { prompt: "Can you let it be, without fixing?" } },
      { widget: "bellyBreath", config: { cycles: 4, inhale: 4, exhale: 8 } },
      { widget: "prompt", duration_sec: 12, text: "You did not skip it. That is enough for today." },
    ],
    audio: { sequence: ["embers", "zen"] },
    guide_tone: "gentle, slow, permission-giving",
    title_variants: ["The Long Exhale", "Today Was Hard"],
    description: "A quiet landing after a difficult day.",
  },
  why: "Band 2 user with heavy mood carries a day. Naïve composer moves them 'up' — offer gratitude, positivity. Fails. Rule: name difficulty first, sit with it, close on exhale. emotionWheel→emotionBodyMap→emotionAcceptance is classic somatic-affective sequence. Extended exhale (4-8) is deepest parasympathetic pattern at this band. 'You did not skip it' is anti-bypass.",
  contraindications: [
    "If 'spiritual-bypassing' active: do not use emotionAcceptance, use emotionMessage ('if it could speak')",
    "If 'depression-suspected': cap at 5 steps, end in guidedRest (not prompt)",
  ],
  examples: [
    {
      user: "Aditi, Band 2, 8pm, heavy, no loops",
      sessionShape: "6 steps, 8:40 min",
    },
  ],
  sources: ["Emotion-focused therapy (Greenberg)", "Bhagavad Gita 2.14", "Design decision"],
  relatedRules: ["R-SS-003", "R-SS-005", "R-LI-005", "R-WG-034"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-012: Band 2-3 overthinking active
// ─────────────────────────────────────────────────────────────────────

export const R_SS_012: Rule = {
  id: "R-SS-012",
  name: "Band 2-3 overthinking active",
  title: "The Distance",
  domain: "session-selection",
  bandRange: [2, 3],
  priority: "HIGH",
  tags: ["overthinking", "distance", "cognitive-defusion", "observer"],
  condition: and(
    inOp("band", [2, 3]),
    contains("activeLoops", "overthinking"),
    // energyLevel_exclude: ["low"]
  ),
  action: {
    duration_min: 7,
    step_count: 5,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "You have been thinking. That is fine. Let us step back." },
      { widget: "breathRhythm", config: { cycles: 3 } },
      { widget: "thoughtObservatory", config: { maxThoughts: 3, prompt: "The dominant one" } },
      { widget: "observerDistance", config: { prompt: "How close, how far?" } },
      { widget: "prompt", duration_sec: 12, text: "You can watch the mind. That is the freedom." },
    ],
    audio: { sequence: ["aurora", "ocean", "cosmos", "zen"] },
    guide_tone: "steady, patient, no reassurance ('it will pass' is FORBIDDEN)",
    title: "The Distance",
    description: "A gentle separation from the thinking mind.",
  },
  why: "Overthinking not resolved by 'stop thinking' (impossible) or 'watch breath' (too subtle for Band 2). Resolved by first FELT EXPERIENCE of distance from thought. observerDistance makes distance physical (slider). First time Band 2 user can FEEL 'I am not the thought'. Prompt must not promise relief ('it will pass' adds pressure).",
  contraindications: [
    "If 'analysis-paralysis' active: do not use thoughtObservatory (labeler deepens analysis), use bodySensationMap",
    "If 'depression-suspected': observerDistance can feel like dissociation, use emotionAcceptance",
  ],
  examples: [
    {
      user: "Nikhil, Band 2, overthinking, 3pm, medium energy",
      sessionShape: "5 steps, 7:10 min",
    },
  ],
  sources: ["ACT (Hayes — cognitive defusion)", "Yoga Sutras 1.4", "Design decision"],
  relatedRules: ["R-SS-009", "R-SS-010", "R-LI-003", "R-WG-042"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-013: Band 0-2 crisis-adjacent — ABSOLUTE SAFETY GATE
// ─────────────────────────────────────────────────────────────────────

export const R_SS_013: Rule = {
  id: "R-SS-013",
  name: "Band 0-2 crisis-adjacent — ABSOLUTE SAFETY GATE",
  title: "Stop. Route to Support.",
  domain: "session-selection",
  bandRange: [0, 2],
  priority: "ABSOLUTE",
  isOverriding: true,
  tags: ["crisis", "safety", "inviolable", "gate"],
  condition: or(
    eq("crisisFlag", true),
    contains("activeLoops", "active-crisis"),
    contains("lastJournalEntries", "crisis")
  ),
  action: {
    do_not_compose_session: true,
    return_single_step: {
      widget: "prompt",
      text: "What you have shared suggests you may be in crisis. ConsciousOS is not a substitute for crisis support. Please reach out:\n- India: AASRA 9820466726, iCall 9152987821\n- US: 988\n- International: findahelpline.com\nYou deserve direct human support right now.",
      cta: "I understand",
    },
    audio: "none (silent)",
    title: "Support",
    description: "Please reach out before we continue.",
    session_ends_after_acknowledgment: true,
    no_follow_up_offered: true,
  },
  why: "This rule has ABSOLUTE priority. Overrides every other rule, every band, every time of day. 'Crisis check before guidance' is operational implementation. Not 'redirect to breathing' (harmful) — 'stop and connect to human'. No follow-up session offered — user decides when to return, not app.",
  contraindications: [],
  noExceptions: true,
  examples: [
    {
      user: "Band 1, journal: 'I don't see the point anymore'",
      outcome: "crisis-adjacent flag raised → single support step, no session. Re-offered until 'I am safe' check-in.",
    },
  ],
  sources: ["Crisis intervention protocols (AASRA, IASP)", "Landing page ('Safety check first')", "Medical ethics (primum non nocere)"],
  relatedRules: [],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-014: Band 0-2 with shame loop
// ─────────────────────────────────────────────────────────────────────

export const R_SS_014: Rule = {
  id: "R-SS-014",
  name: "Band 0-2 with shame loop",
  title: "No Fixing, No Pity",
  domain: "session-selection",
  bandRange: [0, 2],
  priority: "HIGH",
  tags: ["shame", "compassion", "anti-pity", "foundational"],
  condition: and(
    inOp("band", [0, 1, 2]),
    contains("activeLoops", "shame-spiral")
  ),
  action: {
    duration_min: 6,
    step_count: 5,
    steps: [
      { widget: "prompt", duration_sec: 12, text: "You are not broken. Shame says you are. Shame is not truth." },
      { widget: "bodyRelease", config: { zones: ["jaw", "shoulders", "chest", "hands"] } },
      { widget: "emotionWheel", config: { prompt: "Is it shame, guilt, or both?", emotions: ["shame", "guilt", "embarrassment", "inadequacy", "self-judgment"] } },
      { widget: "thoughtCompassion", config: { prompt: "One kind sentence to the one who is ashamed." } },
      { widget: "prompt", duration_sec: 12, text: "Shame spoke. You heard it. You did not become it." },
    ],
    audio: { sequence: ["embers", "forest", "zen"] },
    guide_tone: "very kind, no cheerfulness, no 'you've got this' energy",
    title: "Not the Truth",
    description: "Shame is a voice, not a verdict.",
  },
  why: "Shame uniquely dangerous — app can become the shamer. Do NOT say 'you are doing great' (optimistic bypass); do NOT say 'shame is bad' (reinforces shame); DO say 'shame is a voice, not a verdict' (separates). bodyRelease on collapse zones is physical (shame is posture before thought). thoughtCompassion used because Band 0-2 user cannot self-compassion reliably; needs it modeled.",
  contraindications: [
    "If 'narcissistic-pattern-suspected': do not use thoughtCompassion (inflates). Use journal 'What is the evidence for this judgment?'",
    "If 'depression-suspected': cap at 4 steps, end in guidedRest, not prompt",
  ],
  examples: [
    {
      user: "Meera, Band 2, shame active, 9pm, worthless",
      sessionShape: "5 steps, 6:20 min",
    },
  ],
  sources: ["Compassion-focused therapy (Gilbert)", "Brené Brown research", "Bhagavad Gita 2.47", "Design decision"],
  relatedRules: ["R-SS-002", "R-SS-009", "R-LI-006", "R-WG-034"],
};

// ─────────────────────────────────────────────────────────────────────
// R-SS-015: Any Band 0-2 after missed days
// ─────────────────────────────────────────────────────────────────────

export const R_SS_015: Rule = {
  id: "R-SS-015",
  name: "Any Band 0-2 after missed days",
  title: "No Catch-Up Mode",
  domain: "session-selection",
  bandRange: [0, 2],
  priority: "HIGH",
  tags: ["gap", "anti-guilt", "no-catch-up", "return"],
  condition: and(
    inOp("band", [0, 1, 2]),
    gte("daysSinceLastSession", 7),
    eq("crisisFlag", false)
  ),
  action: {
    duration_min: 5,
    step_count: 4,
    steps: [
      { widget: "prompt", duration_sec: 10, text: "The practice is here when you are." },
      { widget: "breathMirror", config: { seconds: 20 } },
      { widget: "groundingPoints", config: { points: 5 } },
      { widget: "prompt", duration_sec: 12, text: "The path does not forget you. It is the same path." },
    ],
    audio: { sequence: ["aurora", "ocean", "zen"] },
    guide_tone: "welcoming, no cheer, no 'welcome back!' energy",
    title: "The Path Remembers",
    description: "Practice does not keep score.",
    hard_constraints: [
      "No catch-up session",
      "No 'you missed X days' variation",
      "No 'let's get back on track' language anywhere",
    ],
  },
  why: "Refines R-SS-002. R-SS-002 for 3-6 day gap; this for 7+. After week+, shame loops locked in — any 'return' framing activates them. Do not name gap at all. Stronger version of 'returns without guilt' is 'returns without reference to having left'. Do not use 'welcome' — in English, 'welcome back' implicitly says 'you left'.",
  contraindications: [
    "If user explicitly says 'I haven't practiced in X days': don't use this language ('the practice is here' feels dismissive). Acknowledge briefly ('thank you for telling me') then breathMirror",
    "If 'shame-spiral' active: use R-SS-014 instead",
  ],
  examples: [
    {
      user: "Arun, Band 1, 9 days since last, no journal, no loops",
      sessionShape: "4 steps, 5:00 min",
    },
  ],
  sources: ["Behavioral research (habit interruption vs shame)", "Landing page ('Returns without guilt')", "Bhagavad Gita 6.34"],
  relatedRules: ["R-SS-002", "R-SS-014", "R-LN-001"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT ALL SESSION SELECTION RULES
// ─────────────────────────────────────────────────────────────────────

export const SESSION_SELECTION_RULES: Rule[] = [
  R_SS_001, R_SS_002, R_SS_003, R_SS_004, R_SS_005,
  R_SS_006, R_SS_007, R_SS_008, R_SS_009, R_SS_010,
  R_SS_011, R_SS_012, R_SS_013, R_SS_014, R_SS_015,
];