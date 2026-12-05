/**
 * WIDGET SELECTION RULES — OBSERVATION WIDGETS (Part 1: R-WS-001 to R-WS-015)
 * ────────────────────────────────────────────────
 * Rules for selecting observation widgets (thought, emotion, body, breath, meta).
 * Domain: widget-selection
 */

import type { Rule, RuleCondition } from "../types";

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

const not = (condition: RuleCondition): RuleCondition => ({
  logic: "NOT",
  conditions: [condition],
});

// ─────────────────────────────────────────────────────────────────────
// R-WS-001: Observation widget — "First observation, first widget"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_001: Rule = {
  id: "R-WS-001",
  name: "Observation widget — First observation, first widget",
  title: "First Observation: thoughtStream",
  domain: "widget-selection",
  bandRange: [1, 2],
  priority: "HIGH",
  tags: ["observation", "thought", "first", "passive", "thoughtStream"],
  condition: and(
    inOp("band", [1, 2]),
    eq("hasCompletedWidget.thoughtObservatory", 0),
    eq("hasCompletedWidget.thoughtStream", 0),
    eq("hasCompletedWidget.thoughtLabeler", 0),
    eq("sessionType", "observation")
  ),
  action: {
    widget: "thoughtStream",
    config: {
      thoughts: 3,
      intervalMs: 5000,
      thoughtSet: "beginner",
    },
    rationale: "thoughtStream is passive — user watches thoughts pass, no input required. thoughtObservatory requires naming a thought, which requires witness capacity Band 1-2 does not yet have stably. thoughtLabeler requires categorization, which requires even more witness capacity.",
    mustNot: ["thoughtObservatory", "thoughtLabeler", "any_inquiry_widget"],
  },
  why: "The first observation must be *passive* — the user watches, does not do. thoughtStream is the only observation widget that requires zero input from the user: thoughts appear on screen, pass, and the user watches. thoughtObservatory requires the user to *name* a thought (input), which means the user is asked to *do* observation before they have *experienced* observation. This is the single most-common mistake in observation session design — starting with an active widget before the passive capacity is established. The 3-thought limit and 5-sec interval are calibrated to Band 1-2 attention span: 3 thoughts at 5 sec each = 15 sec of passive observation, which is the maximum a beginner can hold.",
  contraindications: [
    "If user has 'overthinking' active, do NOT use thoughtStream — it can activate the loop. Use breathMirror instead (observe breath, not thought).",
    "If user has 'depression-suspected' flag, use thoughtStream only with neutral thoughts (never negative thoughts).",
  ],
  examples: [
    {
      user: "Band 1, first observation session",
      sessionShape: "[arrive] → [breathRhythm 3 cycles] → [thoughtStream 3 thoughts, 5 sec each] → [close]",
      outcome: "Passive observation established",
    },
  ],
  sources: ["Design decision", "Vipassana pedagogy (watching before noting)", "Landing page principle (Observation and breath come first)", "Band 1-2 attention span research (3 thoughts × 5 sec = maximum beginner capacity)"],
  relatedRules: ["R-WS-002", "R-WS-003", "R-SS-006"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-002: Observation widget — "Second observation, gentle naming"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_002: Rule = {
  id: "R-WS-002",
  name: "Observation widget — Second observation, gentle naming",
  title: "Second Observation: thoughtObservatory (gentle)",
  domain: "widget-selection",
  bandRange: [1, 2],
  priority: "HIGH",
  tags: ["observation", "thought", "second", "naming", "thoughtObservatory"],
  condition: and(
    inOp("band", [1, 2]),
    gte("hasCompletedWidget.thoughtStream", 2),
    eq("hasCompletedWidget.thoughtObservatory", 0),
    eq("sessionType", "observation")
  ),
  action: {
    widget: "thoughtObservatory",
    config: {
      prompt: "A thought is here. Name it gently.",
      maxThoughts: 2,
    },
    rationale: "User has watched thoughts pass (thoughtStream) at least twice — they have passive capacity. Now introduce gentle naming — one or two thoughts, not three. Max 2 thoughts because naming one requires more effort than watching three. The word 'gently' in the prompt is essential.",
    mustNot: ["thoughtObservatory with maxThoughts > 2", "thoughtLabeler in same session"],
  },
  why: "The second observation introduces naming — the user writes down a thought. This is a significant step up from watching. The rule 'max 2 thoughts' reflects this: naming one thought requires more witness capacity than watching three. The user who can watch 5 thoughts pass cannot necessarily name 3 — the cognitive load is different. The word 'gently' in the prompt is essential — it prevents the user from treating the naming as evaluation ('was my thought a good one?'). At Band 1-2, the user is being introduced to seeing, not judging.",
  contraindications: [
    "If user has 'perfectionism' active, do NOT use thoughtObservatory — the user will try to name thoughts 'correctly'. Use thoughtStream longer (with 5 thoughts) instead.",
    "If user has 'depression-suspected' flag, use thoughtObservatory with a very gentle prompt ('a thought is here, notice it without naming').",
  ],
  examples: [
    {
      user: "Band 1, 2+ thoughtStream sessions completed",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [thoughtObservatory maxThoughts 2, prompt 'Name it gently'] → [close]",
      outcome: "Gentle naming introduced",
    },
  ],
  sources: ["Design decision", "Vipassana pedagogy (watching then noting, one or two)", "Landing page principle (Observation and breath come first)", "Metacognitive development (naming follows watching — Flavell)"],
  relatedRules: ["R-WS-001", "R-WS-003", "R-SS-016"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-003: Observation widget — "Third observation, classification"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_003: Rule = {
  id: "R-WS-003",
  name: "Observation widget — Third observation, classification",
  title: "Third Observation: thoughtLabeler",
  domain: "widget-selection",
  bandRange: [2, 3],
  priority: "MEDIUM",
  tags: ["observation", "thought", "third", "classification", "thoughtLabeler"],
  condition: and(
    inOp("band", [2, 3]),
    gte("hasCompletedWidget.thoughtObservatory", 2),
    eq("hasCompletedWidget.thoughtLabeler", 0),
    eq("sessionType", "observation")
  ),
  action: {
    widget: "thoughtLabeler",
    config: {
      prompt: "What kind of thought is this?",
      categories: ["Planning", "Memory", "Worry", "Judgment", "Comparison"],
      maxLabels: 2,
    },
    rationale: "User has named thoughts (thoughtObservatory) at least twice. Now introduce classification — categorizing thoughts into types. Max 2 labels (not 3+) because categorization requires more abstract thinking. 5 categories (not 10+) — keep the palette manageable.",
    mustNot: ["thoughtLabeler with maxLabels > 2", "thoughtLabeler before thoughtObservatory", "thoughtObservatory in same session"],
  },
  why: "Classification is one step above naming. Naming says 'this thought is here.' Classification says 'this thought is *this kind* of thought.' The step up is significant — it requires the user to hold the thought in mind while comparing it to categories. The rule 'max 2 labels' and '5 categories' reflects this. A user who can name 3 thoughts cannot necessarily classify 3 thoughts — the cognitive load is different. The 'categories in 5' rule is empirical: 5 options is the maximum for unguided selection without decision fatigue; more options produce 'I don't know' responses.",
  contraindications: [
    "If user has 'perfectionism' active, do NOT use thoughtLabeler — the user will agonize over correct category. Use thoughtObservatory longer.",
    "If user has 'comparison' active, do NOT include 'Comparison' as a category — it will trigger the loop. Replace with 'Evaluation' (less loaded).",
  ],
  examples: [
    {
      user: "Band 2, 2+ thoughtObservatory sessions completed",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [thoughtLabeler 5 categories, maxLabels 2] → [close]",
      outcome: "Classification introduced",
    },
  ],
  sources: ["Design decision", "Categorization research (Rosch — basic-level categories)", "Cognitive load theory (5 options maximum for unguided selection)", "Landing page principle (Observation and breath come first)"],
  relatedRules: ["R-WS-002", "R-WS-004", "R-SS-012"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-004: Observation widget — "Observer distance at Band 3"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_004: Rule = {
  id: "R-WS-004",
  name: "Observation widget — Observer distance at Band 3",
  title: "Overthinking Tool: observerDistance",
  domain: "widget-selection",
  bandRange: [3, 4],
  priority: "HIGH",
  tags: ["observation", "meta", "overthinking", "distance", "observerDistance"],
  condition: and(
    inOp("band", [3, 4]),
    contains("activeLoops", "overthinking"),
    gte("hasCompletedWidget.thoughtLabeler", 2),
    eq("sessionType", "observation")
  ),
  action: {
    widget: "observerDistance",
    config: {
      thought: "A recurring thought",
      prompt: "How close do you feel to this thought?",
    },
    rationale: "Band 3-4 users with overthinking need a specific tool: making distance *tangible*. observerDistance uses a slider (0-100), which is the first time distance is *felt* as a variable, not just a concept. thoughtObservatory would name the thought but not establish distance.",
    mustNot: ["thoughtLabeler", "any_other_thought_widget_in_same_session"],
    mustPairWith: ["return_step_breath_or_body"],
  },
  why: "Overthinking at Band 3-4 is not resolved by more observation — it is resolved by the first *felt experience* of distance from a thought. observerDistance is the only observation widget that makes distance tangible (via the slider). thoughtObservatory would name the thought, which confirms the thought's importance. thoughtLabeler would categorize the thought, which deepens the categorization loop. observerDistance is the precise tool: the thought stays, the distance changes. The rule 'follow with a return step, not another thought widget' is critical — the user must return to body/breath before moving on, or the distance experience doesn't settle.",
  contraindications: [
    "If user has 'depression-suspected' flag, do NOT use observerDistance — it can feel like dissociation. Use emotionAcceptance instead (physical, not cognitive).",
    "If user has 'bypassing' active, do NOT use observerDistance — bypassers use 'distance' to avoid. Use R-SS-033 (idealization) instead.",
  ],
  examples: [
    {
      user: "Band 3, overthinking active, 2+ thoughtLabeler sessions",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [thoughtObservatory (name recurring thought)] → [observerDistance (distance that thought)] → [return: breathRhythm 45 sec] → [close]",
      outcome: "Distance made tangible",
    },
  ],
  sources: ["Design decision", "Cognitive defusion research (Hayes — making distance tangible is the key ACT mechanism)", "Landing page principle (It names the control and worth loops)", "Yoga Sutras 1.4 (vritti sarupyam — the seer identifies with the modifications; distance is the practice)"],
  relatedRules: ["R-WS-003", "R-SS-012", "R-SS-019"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-005: Observation widget — "Thought stream for scatter"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_005: Rule = {
  id: "R-WS-005",
  name: "Observation widget — Thought stream for scatter",
  title: "Scattered Mind: thoughtStream (returning)",
  domain: "widget-selection",
  bandRange: [2, 4],
  priority: "MEDIUM",
  tags: ["observation", "thought", "scattered", "thoughtStream"],
  condition: and(
    inOp("band", [2, 3, 4]),
    inOp("mood", ["scattered", "racing", "unfocused"]),
    gte("hasCompletedWidget.thoughtObservatory", 3),
    eq("sessionType", "observation")
  ),
  action: {
    widget: "thoughtStream",
    config: {
      thoughts: 5,
      intervalMs: 4000,
      prompt: "Watch the thoughts pass. You do not have to follow them.",
    },
    rationale: "When the mind is scattered, *naming* thoughts (observatory) feels like work — it asks the user to focus, which the scattered mind cannot do. *Watching* thoughts (stream) is passive — the scattered mind can watch. This is the counterintuitive rule: when the user is scattered, give them less to do, not more. 5-7 thoughts (more than first introduction) because the user has capacity, but the modality (stream vs observatory) is passive.",
    mustNot: ["thoughtObservatory", "thoughtLabeler", "any_inquiry_widget", "more_than_7_thoughts"],
  },
  why: "The intuitive response to a scattered mind is to give it a task ('name your thoughts') — this is wrong. A scattered mind cannot focus on a task; the task becomes another thing to fail at. The correct response is to *reduce demand* — let the mind watch passively. thoughtStream is the correct tool: the user does nothing, the thoughts pass. This is counterintuitive but empirically correct: giving a scattered mind less to do produces more settling than giving it more to do. The 7-thought limit is the maximum for a scattered mind — more would become content, not settling.",
  contraindications: [
    "If user has 'anxiety' active in addition to scattered, use breathMirror instead (breath is more grounding than thought).",
    "If user has 'fatigue' active, use a shorter stream (3 thoughts) — fatigue reduces attention further.",
  ],
  examples: [
    {
      user: "Band 3, mood scattered, 3+ thoughtObservatory sessions",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [thoughtStream 5 thoughts, 5 sec each] → [bodySensationMap 60 sec] → [close]",
      outcome: "Passive settling for scattered mind",
    },
  ],
  sources: ["Design decision", "Scattered-mind research (attention restoration requires less demand, not more)", "Landing page principle (Meets you where you are)", "Vipassana pedagogy (watching when scattered, noting when focused)"],
  relatedRules: ["R-WS-001", "R-SS-012", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-006: Observation widget — "Emotion wheel, first time"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_006: Rule = {
  id: "R-WS-006",
  name: "Observation widget — Emotion wheel, first time",
  title: "First Emotion: emotionWheel (6 emotions)",
  domain: "widget-selection",
  bandRange: [2, 3],
  priority: "HIGH",
  tags: ["observation", "emotion", "first", "emotionWheel"],
  condition: and(
    inOp("band", [2, 3]),
    eq("hasCompletedWidget.emotionWheel", 0),
    eq("sessionType", "emotion-observation")
  ),
  action: {
    widget: "emotionWheel",
    config: {
      prompt: "What emotion is present?",
      emotions: ["Calm", "Anxious", "Happy", "Sad", "Neutral", "Angry"],
    },
    rationale: "First emotion observation should use a *small* palette (6 emotions, not 12). The 6 emotions are the basic emotions (Ekman + neutral). More options overwhelm the first-timer — they become unable to choose. 'Anxious' is included even at Band 2 because anxiety is the most-common emotion the user needs to name.",
    mustNot: ["default 12 emotions", "emotionWheel without follow-up body step", "emotionWheel before breathRhythm anchor"],
    mustPairWith: ["emotionBodyMap"],
  },
  why: "The emotion palette size is a calibration decision, not a content decision. First-time users need a small palette — 6 emotions is the maximum for unguided selection (cognitive load theory). The default 12 emotions are for users with some experience. The pairing rule (emotion + body) is critical: emotion named without body location stays conceptual; emotion named with body location becomes embodied. This is the difference between 'I think I'm anxious' and 'I feel anxiety in my chest.'",
  contraindications: [
    "If user has 'emotional-flooding' active, do NOT use emotionWheel — the user will be flooded by the emotion when asked to name it. Use bodyRelease first (discharge), then emotionWheel with a single option ('Overwhelm').",
    "If user has 'alexithymia-suspected' flag, use emotionWheel with a shorter palette (4 emotions) or use bodySensationMap only (sensation without naming).",
  ],
  examples: [
    {
      user: "Band 2, first emotion observation session",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [emotionWheel 6 emotions] → [emotionBodyMap (same emotion)] → [close]",
      outcome: "Emotion named and embodied",
    },
  ],
  sources: ["Design decision", "Ekman's basic emotions (6 is the empirical minimum for emotion recognition)", "Cognitive load theory (selection maximum)", "Landing page principle (It holds complexity)"],
  relatedRules: ["R-WS-007", "R-SS-011", "R-SS-026"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-007: Observation widget — "Emotion wheel, expanded palette"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_007: Rule = {
  id: "R-WS-007",
  name: "Observation widget — Emotion wheel, expanded palette",
  title: "Returning Emotion: emotionWheel (expanded)",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "MEDIUM",
  tags: ["observation", "emotion", "expanded", "emotionWheel"],
  condition: and(
    inOp("band", [3, 4, 5]),
    gte("hasCompletedWidget.emotionWheel", 3),
    eq("sessionType", "emotion-observation")
  ),
  action: {
    widget: "emotionWheel",
    config: {
      prompt: "What is present?",
      emotions: {
        3: ["Calm", "Anxious", "Happy", "Sad", "Neutral", "Angry", "Tired", "Hopeful"],
        4: ["Calm", "Anxious", "Happy", "Sad", "Neutral", "Angry", "Tired", "Hopeful", "Confused", "Content"],
        5: ["Calm", "Anxious", "Happy", "Sad", "Neutral", "Angry", "Tired", "Hopeful", "Confused", "Content", "Grateful", "Lonely"],
      },
    },
    rationale: "With 3+ emotionWheel experiences, the user can handle a larger palette. The palette grows with band — reflecting the user's growing emotional granularity. At Band 5, 12 emotions is appropriate (the default palette). The prompt shortens as palette grows (the user knows the drill).",
    mustNot: ["palette too small (<6) for returning users", "palette too large (>12)", "skip body pairing"],
    mustPairWith: ["emotionBodyMap", "emotionAcceptance"],
  },
  why: "Emotional granularity is developmental — a Band 3 user can distinguish 8 emotions, a Band 5 user can distinguish 12. The palette size mirrors this development. Using a smaller palette for a returning user feels *regressive* ('why am I getting the easy version?'). Using a larger palette for a first-timer overwhelms. The band-based palette is the calibration. The prompt shortening (from 'What emotion is present?' at Band 2 to 'What is present?' at Band 5) is the trust progression — the app stops over-explaining as the user gains experience.",
  contraindications: [
    "If user has 'comparison' active, remove 'Grateful' from the palette — comparison users may use gratitude as a bypass.",
    "If user has 'bypassing' active, use the basic palette (6) with only difficult emotions (Sad, Angry, Fear, Lonely, Grief, Shame) to counter bypass.",
  ],
  examples: [
    {
      user: "Band 5, 3+ emotionWheel sessions",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [emotionWheel 10 emotions, prompt 'What is present?'] → [emotionAcceptance] → [close]",
      outcome: "Expanded emotional granularity",
    },
  ],
  sources: ["Design decision", "Emotional granularity research (Barrett — emotional granularity is developmental)", "Cognitive load theory", "Landing page principle (It holds complexity)"],
  relatedRules: ["R-WS-006", "R-WS-008", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-008: Observation widget — "Emotion timeline for change"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_008: Rule = {
  id: "R-WS-008",
  name: "Observation widget — Emotion timeline for change",
  title: "Emotion Change: emotionTimeline",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "MEDIUM",
  tags: ["observation", "emotion", "timeline", "change", "emotionTimeline"],
  condition: and(
    inOp("band", [3, 4, 5]),
    or(
      contains("hint", "shifted"),
      contains("hint", "changed"),
      contains("hint", "was"),
      contains("hint", "used to be"),
      contains("hint", "now I feel")
    ),
    eq("sessionType", "emotion-observation")
  ),
  action: {
    widget: "emotionTimeline",
    config: {
      prompt: "How has your emotion shifted today?",
      timePoints: 3,
    },
    rationale: "When the user describes emotion as *changing*, emotionTimeline is the precise tool. emotionWheel gives a single snapshot; emotionTimeline gives a trajectory. The hint 'shifted' or 'used to' suggests the user is aware of the change and wants to explore it. At Band 3-5, the user has capacity to hold a trajectory in mind.",
    mustNot: ["emotionTimeline without hint", "emotionTimeline at Band 0-2", "more than 3 time points"],
  },
  why: "emotionTimeline is a *precision* widget — it is not for general emotion observation, it is for observing emotion *across time*. The trigger is the user's own language — 'I was X, now I'm Y' or 'my emotion shifted.' Without this language, using emotionTimeline feels like the app is asking the user to retroactively construct a narrative (which is a cognitive task, not an observation). The rule '3 time points' (not 5) is the maximum for the user to track without confusion. The three points are usually: 'beginning of session', 'middle', 'now' — which is the actual timeline of the session itself, not a day-long timeline.",
  contraindications: [
    "If user has 'rumination' active, do NOT use emotionTimeline — the timeline invites retroactive analysis, which deepens rumination. Use emotionWheel (single snapshot) instead.",
  ],
  examples: [
    {
      user: "Band 4, journal mentions emotion shifted",
      sessionShape: "[arrive] → [breathRhythm] → [emotionTimeline 3 points: beginning, middle, now] → [close]",
      outcome: "Emotion trajectory observed",
    },
  ],
  sources: ["Design decision", "Emotion dynamics research (Kuppens — emotion change is a distinct perceptual object)", "Landing page principle (It holds complexity)", "Precision widget principle (each widget has a specific use case)"],
  relatedRules: ["R-WS-007", "R-WS-009", "R-SS-011"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-009: Observation widget — "Emotion body map always follows emotion wheel"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_009: Rule = {
  id: "R-WS-009",
  name: "Observation widget — Emotion body map always follows emotion wheel",
  title: "Emotion → Body Pairing (Critical)",
  domain: "widget-selection",
  bandRange: [2, 5],
  priority: "HIGH",
  tags: ["observation", "emotion", "body", "pairing", "emotionBodyMap"],
  condition: or(
    and(eq("sessionIncludes", "emotionWheel")),
    and(eq("sessionIncludes", "emotionTimeline"))
  ),
  action: {
    widget: "emotionBodyMap",
    config: {
      emotion: "from_previous_step",
      prompt: "Where does this live in your body?",
      zones: {
        2: 5,
        3: 5,
        4: 8,
        5: 8,
      },
    },
    rationale: "Standard pairing: [emotionWheel] → [emotionBodyMap] OR [emotionTimeline] → [emotionBodyMap]. The emotionBodyMap config uses the chosen emotion from previous step (from ctx.variables).",
    mustNot: ["emotionWheel without emotionBodyMap", "emotionBodyMap without emotionWheel", "more than 1 step between emotionWheel and emotionBodyMap"],
  },
  why: "This is the most important widget-pairing rule in the observation domain. Emotion without body is *conceptual* — the user thinks 'I'm anxious' but does not feel it. Emotion with body is *embodied* — the user feels 'anxiety in my chest.' The difference is the entire point of somatic-emotional practice. The rule 'within 1-2 steps' is the critical part: if the user goes from emotionWheel to, say, thoughtObservatory and then emotionBodyMap, the emotion has been partly processed conceptually, and the body mapping becomes *retroactive* rather than *present*. The pairing must be immediate.",
  contraindications: [
    "If user has 'alexithymia-suspected' flag, use emotionBodyMap FIRST (sensation before naming) — this reverses the usual pair.",
    "If user has 'trauma-suspected' flag, do NOT use emotionBodyMap — body awareness in trauma can retraumatize. Use emotionAcceptance (acceptance without location) instead.",
  ],
  examples: [
    {
      user: "Band 3, emotion observation session",
      sessionShape: "[arrive] → [breathRhythm] → [emotionWheel 8 emotions] → [emotionBodyMap (same emotion)] → [close]",
      outcome: "Emotion fully embodied",
    },
  ],
  sources: ["Design decision", "Embodied cognition research (Varela, Damasio — emotion is bodily)", "Somatic therapy (Levine — Somatic Experiencing)", "Landing page principle (It holds complexity)"],
  relatedRules: ["R-WS-006", "R-WS-007", "R-SS-026"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-010: Observation widget — "Body sensation map vs tension slider"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_010: Rule = {
  id: "R-WS-010",
  name: "Observation widget — Body sensation map vs tension slider",
  title: "Body Tool Selection: bodySensationMap vs tensionSlider",
  domain: "widget-selection",
  bandRange: [0, 4],
  priority: "HIGH",
  tags: ["observation", "body", "sensation", "tension", "bodySensationMap", "tensionSlider"],
  condition: eq("composingBodySensationStep", true),
  action: {
    widget: "conditional",
    config: {
      bodySensationMap: {
        when: [
          "exploratory mode (mood: open, curious)",
          "Band 2-4",
          "not completed tensionMapper recently",
          "observation-focused session",
        ],
      },
      tensionSlider: {
        when: [
          "tension or stress active",
          "difficult state (mood: tense, anxious)",
          "Band 0-2",
          "intervention-focused session",
          "quick read needed",
        ],
      },
    },
    mustNot: [
      "bodySensationMap for Band 0-1 unless explicitly exploratory",
      "tensionSlider for exploratory sessions",
      "both in same session",
    ],
  },
  why: "bodySensationMap and tensionSlider are both body-observation widgets, but they serve different purposes. bodySensationMap is *exploratory* — it asks 'where is sensation?' without specifying what kind. tensionSlider is *directed* — it asks 'how much tension?' with a clear metric. The same user, in different states, needs different tools. A tense user needs tensionSlider (clear, quick). An open user needs bodySensationMap (open, explorative). Using the wrong widget produces either clinical-feeling sessions (for tense users with bodySensationMap) or shallow sessions (for open users with tensionSlider).",
  contraindications: [
    "If user has 'alexithymia-suspected' flag, use tensionSlider only (concrete metric) — bodySensationMap requires emotional granularity the user may not have.",
    "If user has 'trauma-suspected' flag, use tensionSlider (structured) over bodySensationMap (open).",
  ],
  examples: [
    {
      user: "Tense user, Band 2",
      sessionShape: "[arrive] → [breathRhythm] → [tensionSlider] → [bodyRelease] → [close]",
      outcome: "Directed intervention for tension",
    },
    {
      user: "Open user, Band 4",
      sessionShape: "[arrive] → [breathRhythm] → [bodySensationMap] → [emotionWheel] → [close]",
      outcome: "Exploratory body observation",
    },
  ],
  sources: ["Design decision", "State-widget matching (the tool must match the state)", "Landing page principle (Meets you where you are)", "Widget design (each widget has a specific state fit)"],
  relatedRules: ["R-WS-011", "R-SS-004", "R-SS-019"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-011: Observation widget — "Body release after tension"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_011: Rule = {
  id: "R-WS-011",
  name: "Observation widget — Body release after tension",
  title: "Tension → Release Cycle (Critical)",
  domain: "widget-selection",
  bandRange: [0, 5],
  priority: "HIGH",
  tags: ["observation", "body", "release", "bodyRelease", "tensionSlider"],
  condition: and(
    or(
      gte("tensionSliderValue", 7),
      contains("activeLoops", "tension")
    ),
    eq("composingBodyStep", true),
    eq("previousStepWasBodyObservation", true)
  ),
  action: {
    widget: "bodyRelease",
    config: {
      zones: "from_body_map_or_tension_location",
      maxZones: { 0: 3, 1: 3, 2: 3, 3: 5, 4: 5, 5: 5 },
    },
    rationale: "After *naming* tension (via observation), the next step is *releasing* tension (via bodyRelease). Observation without release leaves the user aware but not soothed — this can deepen the tension. bodyRelease is not a substitute for observation; it is the completion of the observation cycle.",
    mustNot: [
      "bodyRelease without prior observation",
      "more than 5 zones in one step",
      "bodyRelease as first body step",
    ],
  },
  why: "This is the 'observation → release' rule, the body-domain equivalent of 'emotionWheel → emotionBodyMap' (R-WS-009). Observation names what is here; release lets it go. The two are a complete cycle. Observation without release is *incomplete* — the user sees 'shoulders are tight' and then the session moves on, leaving the tension in place and the user *aware* of it but not *released* from it. This is actually worse than no observation — the user now has a new awareness of their tension without any relief. The pairing must be completed.",
  contraindications: [
    "If user has 'trauma-suspected' flag, do NOT use bodyRelease (releasing body tension in trauma can be retraumatizing). Use tensionSlider → groundingPoints instead (moving attention, not releasing).",
    "If user has 'dissociation-suspected' flag, use groundingPoints first, then bodyRelease only if the user is grounded.",
  ],
  examples: [
    {
      user: "Any band, high tension reported",
      sessionShape: "[arrive] → [breathRhythm] → [tensionSlider 8/10] → [bodyRelease 3 zones: shoulders, jaw, chest] → [close]",
      outcome: "Complete observation-release cycle",
    },
  ],
  sources: ["Design decision", "Somatic release research (Levine, Peter — discharge completes the activation)", "Landing page principle (It holds complexity)", "Body-mind integration (observation → release is the cycle)"],
  relatedRules: ["R-WS-010", "R-WS-009", "R-SS-019"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-012: Observation widget — "Breath mirror, not breath rhythm"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_012: Rule = {
  id: "R-WS-012",
  name: "Observation widget — Breath mirror, not breath rhythm",
  title: "Breath Observation: breathMirror (first)",
  domain: "widget-selection",
  bandRange: [1, 3],
  priority: "MEDIUM",
  tags: ["observation", "breath", "mirror", "breathMirror", "breathRhythm"],
  condition: and(
    inOp("band", [1, 2, 3]),
    eq("hasCompletedWidget.breathMirror", 0),
    eq("hasCompletedWidget.breathRhythm", 0),
    eq("composingBreathStep", true)
  ),
  action: {
    widget: "breathMirror",
    config: {
      prompt: "Notice your breath. Tap whenever you catch it.",
      durationSec: 30,
    },
    rationale: "breathMirror is *observation* — the user taps when they notice breath. breathRhythm is *pacing* — the user follows a rhythm. At Band 1-3, observation must precede pacing. breathRhythm (pacing) presupposes the user can *find* the breath — breathMirror develops that capacity.",
    mustNot: [
      "breathRhythm without first establishing breathMirror",
      "breathMirror beyond Band 3",
      "breathMirror for anxiety-active users",
    ],
  },
  why: "The breath has two relationships: *observation* (noticing it) and *pacing* (controlling it). breathMirror develops observation; breathRhythm develops pacing. At Band 1-3, the user is developing the observation relationship — using breathRhythm prematurely teaches control before observation, which is a subtle form of anxiety (the user thinks 'am I breathing right?'). The rule 'not for anxiety-active users' is because breathMirror's tap-counting can increase anxiety in anxious users (they become anxious about whether they are noticing enough). For anxious users, use groundingPoints instead (no breath focus).",
  contraindications: [
    "If user has 'panic-suspected' flag, do NOT use breathMirror — the tap-counting can trigger panic. Use groundingPoints instead.",
    "If user has 'perfectionism' active, do NOT use breathMirror — the tap-counting becomes a performance metric. Use bellyBreath (guided, no metric) instead.",
  ],
  examples: [
    {
      user: "Band 2, first breath session",
      sessionShape: "[arrive] → [breathMirror 30 sec] → [bodySensationMap] → [close]",
      outcome: "Breath observation capacity established",
    },
  ],
  sources: ["Design decision", "Breath research (observation precedes regulation — Kabat-Zinn)", "Landing page principle (Observation and breath come first — observation is *first*)", "Yoga Sutras 2.49 (pranayama after asana — regulation after observation)"],
  relatedRules: ["R-WS-013", "R-SS-004", "R-SS-082"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-013: Observation widget — "Breath rhythm at Band 2+"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_013: Rule = {
  id: "R-WS-013",
  name: "Observation widget — Breath rhythm at Band 2+",
  title: "Breath Pacing: breathRhythm",
  domain: "widget-selection",
  bandRange: [2, 5],
  priority: "MEDIUM",
  tags: ["observation", "breath", "rhythm", "breathRhythm", "pacing"],
  condition: and(
    inOp("band", [2, 3, 4, 5]),
    or(
      gte("hasCompletedWidget.breathMirror", 2),
      gte("hasCompletedWidget.breath", 3)
    ),
    eq("composingBreathStep", true),
    not(inOp("mood", ["anxious", "panicky"]))
  ),
  action: {
    widget: "breathRhythm",
      config: {
        cycles: { 2: 4, 3: 4, 4: 5, 5: 6 },
        pattern: {
          2: { inhale: 4, holdInhale: 0, exhale: 6, holdExhale: 0 },
          3: { inhale: 4, holdInhale: 0, exhale: 6, holdExhale: 0 },
          4: { inhale: 4, holdInhale: 2, exhale: 6, holdExhale: 2 },
          5: { inhale: 4, holdInhale: 2, exhale: 6, holdExhale: 2 },
        },
      },
    rationale: "User has established observation capacity (breathMirror). Now introduce pacing (breathRhythm) with a parasympathetic-leaning pattern (exhale longer than inhale). Pattern complexity grows with band: holds for Band 4-5, no holds for Band 2-3. Cycle count calibrated to session length.",
    mustNot: [
      "breathRhythm without breathMirror first",
      "holds at Band 2-3",
      "breathRhythm for anxious users",
    ],
  },
  why: "Breath pacing is a powerful tool, but it must come after breath observation. The rule 'no holds at Band 2-3' is because holds are the most complex part of the pattern — they require the user to hold attention through a pause, which is a higher-demand task than inhale/exhale. The rule 'not for anxious users' is because breath pacing in anxiety can become a control-demand (the user thinks 'I need to breathe right'), which is the opposite of what anxiety needs. For anxious users, use groundingPoints or bellyBreath (guided, no metric).",
  contraindications: [
    "If user has 'asthma' flag, do NOT use holds (can trigger asthma symptoms). Use inhale/exhale only, at slower pace.",
    "If user has 'COPD' flag, do NOT use breathRhythm — use breathMirror only (observation without pacing).",
  ],
  examples: [
    {
      user: "Band 3, 2+ breathMirror sessions",
      sessionShape: "[arrive] → [breathRhythm 4 cycles, inhale 4 exhale 6, no holds] → [thoughtObservatory] → [close]",
      outcome: "Breath pacing introduced",
    },
  ],
  sources: ["Design decision", "Breath research (extended exhale activates vagal tone — Porges)", "Landing page principle (Observation and breath come first)", "Yoga Sutras 2.51 (breath regulation after observation — pranayama comes after asana)"],
  relatedRules: ["R-WS-012", "R-WS-014", "R-SS-004"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-014: Observation widget — "Breath body fusion for integrated practice"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_014: Rule = {
  id: "R-WS-014",
  name: "Observation widget — Breath body fusion for integrated practice",
  title: "Integrated Breath-Body: breathBodyFusion",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "MEDIUM",
  tags: ["observation", "breath", "body", "fusion", "breathBodyFusion"],
  condition: and(
    inOp("band", [3, 4, 5]),
    gte("hasCompletedWidget.breathRhythm", 2),
    gte("hasCompletedWidget.bodySensationMap", 2),
    eq("sessionType", "integrated-observation")
  ),
  action: {
    widget: "breathBodyFusion",
    config: {
      prompt: "Let the breath fill the whole body. No separation.",
      seconds: 90,
    },
    rationale: "User has capacity in both breath (breathRhythm) and body (bodySensationMap). breathBodyFusion integrates the two — the user feels breath *as* body. This is the natural progression: breath → body → breath-body. At Band 3-5, the user can hold both together.",
    mustNot: [
      "breathBodyFusion before both capacities established",
      "breathBodyFusion for Band 0-2",
      "breathBodyFusion with another breath or body widget in same session",
    ],
  },
  why: "breathBodyFusion is a *synthesis* widget — it integrates breath and body, which requires both capacities. The rule 'not before both capacities are established' is because the user needs to have experienced breath alone and body alone before they can experience them fused. Otherwise the widget is either (a) confusing (user can't tell what to focus on) or (b) redundant (user focuses on just one and misses the fusion). At Band 3-5, the user has both capacities and can feel the fusion. The 90-sec duration is longer than single-modality (60 sec) because integration takes time.",
  contraindications: [
    "If user has 'dissociation-suspected' flag, do NOT use breathBodyFusion — the fusion can deepen dissociation. Use bodySensationMap or breathRhythm separately.",
    "If user has 'depression-suspected' flag, use a shorter duration (60 sec) and follow with thoughtCompassion.",
  ],
  examples: [
    {
      user: "Band 4, 2+ breathRhythm and bodySensationMap sessions",
      sessionShape: "[arrive] → [breathRhythm 4 cycles] → [breathBodyFusion 90 sec] → [close]",
      outcome: "Breath-body integration experienced",
    },
  ],
  sources: ["Design decision", "Integrated breath-body research (Somatic Experiencing — breath as body)", "Landing page principle (It holds complexity)", "Yoga Sutras 2.49-51 (pranayama after asana — integration after parts)"],
  relatedRules: ["R-WS-012", "R-WS-013", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-015: Observation widget — "Never stack 3+ observation widgets"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_015: Rule = {
  id: "R-WS-015",
  name: "Observation widget — Never stack 3+ observation widgets",
  title: "Observation Stack Limit: Max 2 Consecutive",
  domain: "widget-selection",
  bandRange: [0, 10],
  priority: "HIGH",
  tags: ["observation", "structure", "consolidation", "stack-limit"],
  condition: and(
    eq("composingObservationStep", true),
    gte("consecutiveObservationWidgetCount", 2)
  ),
  action: {
    widget: "consolidation_break",
    config: {
      breakType: "return_or_witness_or_prompt",
      options: [
        { widget: "breathRhythm", durationSec: 45 },
        { widget: "groundingPoints", durationSec: 45 },
        { widget: "witnessMeter", durationSec: 60 },
        { widget: "witnessSeat", durationSec: 60 },
        { widget: "prompt", durationSec: 15, text: "Notice what you noticed." },
      ],
    },
    mustNot: [
      "Stack 3+ observation widgets without a break",
      "Use 'another observation' as the break",
      "Skip the break because 'the user is doing well'",
    ],
  },
  why: "Observation widgets are cognitively demanding — each asks the user to *notice* something specific. Two consecutive observation widgets is the maximum before the user's attention fragments — the third observation widget lands on a mind that is still processing the first two. The break step is not a rest; it is a *consolidation* — the user integrates the two observations into one felt sense. Without consolidation, the third observation produces three disconnected observations rather than one coherent seeing. This is the difference between 'I noticed my shoulders, then I noticed my breath, then I noticed my jaw' (three fragments) and 'I noticed my shoulders, then I noticed my breath — and the seeing is one thing' (integrated).",
  contraindications: [
    "If the session is a 'full spectrum' session (prebuilt, not AI-generated) with explicit phase structure, the break steps are built in by design. This rule applies to AI-generated and hand-composed sessions that don't have explicit phase structure.",
  ],
  examples: [
    {
      user: "Any band, composing session with 3+ observation widgets",
      sessionShape: "[arrive] → [breathMirror] → [bodySensationMap] → [return: breathRhythm 45 sec] → [tensionSlider] → [close]",
      outcome: "Consolidation break inserted",
    },
  ],
  sources: ["Design decision", "Attention research (attention fragments after 2 consecutive demanding tasks — Kahneman)", "Landing page principle (It holds complexity)", "Vipassana pedagogy (consolidation between observations)"],
  relatedRules: ["R-SS-093", "R-SS-094", "R-WS-009"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT ALL WIDGET SELECTION RULES (Part 1)
// ─────────────────────────────────────────────────────────────────────

export const WIDGET_SELECTION_RULES_PART1: Rule[] = [
  R_WS_001, R_WS_002, R_WS_003, R_WS_004, R_WS_005,
  R_WS_006, R_WS_007, R_WS_008, R_WS_009, R_WS_010,
  R_WS_011, R_WS_012, R_WS_013, R_WS_014, R_WS_015,
];