/**
 * WIDGET SELECTION RULES — OBSERVATION WIDGETS (Part 2: R-WS-016 to R-WS-030)
 * ────────────────────────────────────────────────
 * Sensory observation widgets + Meta-observation widgets.
 * Domain: widget-selection
 */

import type { Rule, RuleCondition } from "../types";
import { WIDGET_SELECTION_RULES_PART1 } from "./widgetSelectionRulesPart1";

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
// R-WS-016: Sensory widget — "Sound map before sound bath"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_016: Rule = {
  id: "R-WS-016",
  name: "Sensory widget — Sound map before sound bath",
  title: "First Sensory: soundMap (active)",
  domain: "widget-selection",
  bandRange: [1, 4],
  priority: "HIGH",
  tags: ["sensory", "sound", "first", "active", "soundMap"],
  condition: and(
    inOp("band", [1, 2, 3, 4]),
    eq("hasCompletedWidget.soundMap", 0),
    eq("sessionType", "sensory"),
    not(inOp("mood", ["anxious", "overwhelmed"]))
  ),
  action: {
    widget: "soundMap",
    config: {
      prompt: "Tap where the sound is coming from.",
      saveAs: "sounds",
      directions: 4,
    },
    rationale: "soundMap is *active* — user taps directional button when they hear a sound. soundBath is *passive* — user listens to ambient audio without input. At Band 1-4, first sensory exposure should be active (the user *does* something), because passive sensory practices can feel like nothing is happening. soundMap gives immediate feedback (the tap registers).",
    mustNot: ["soundBath as first sensory widget", "soundMap for anxious users", "more than 4 directions"],
  },
  why: "The first sensory observation must produce a *felt result* — the user must experience 'I did something, and something happened.' soundMap does this: the user taps, the sound is logged. soundBath does not do this: the user listens, and nothing observable happens (from the user's perspective). At Band 1-4, the first sensory encounter needs the feedback loop to establish that sensory observation is *doing* something. soundBath is correct for later, when the user has enough trust in the practice to be with passive experience. The 4-direction limit is cognitive load — more directions fragment attention.",
  contraindications: [
    "If user has 'anxiety' active, do NOT use soundMap — the tap-action can increase hypervigilance (the user starts scanning for sounds). Use soundBath instead (passive, no scanning).",
    "If user has 'tinnitus' flag, do NOT use soundMap (directing attention to sound can aggravate tinnitus). Use sightAnchor or touchTexture instead.",
  ],
  examples: [
    {
      user: "Band 2, first sensory session, calm",
      sessionShape: "[arrive] → [breathRhythm] → [soundMap] → [close]",
      outcome: "Active sensory capacity established",
    },
  ],
  sources: ["Design decision", "Sensory processing research (active engagement builds capacity faster than passive — Merzenich)", "Landing page principle (Observation and breath come first)", "Cognitive load (4 options maximum for first-time directional tap)"],
  relatedRules: ["R-WS-017", "R-WS-018", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-017: Sensory widget — "Sound bath for anxious or tired"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_017: Rule = {
  id: "R-WS-017",
  name: "Sensory widget — Sound bath for anxious or tired",
  title: "Anxious/Tired Sensory: soundBath (passive)",
  domain: "widget-selection",
  bandRange: [0, 6],
  priority: "HIGH",
  tags: ["sensory", "sound", "passive", "anxious", "tired", "soundBath"],
  condition: and(
    or(
      inOp("mood", ["anxious", "overwhelmed", "tired", "exhausted"]),
      eq("energyLevel", "low")
    ),
    eq("sessionType", "sensory")
  ),
  action: {
    widget: "soundBath",
    config: {
      prompt: "Let the sound be the anchor. When the mind wanders, return to sound.",
      seconds: { 0: 60, 1: 60, 2: 60, 3: 90, 4: 90, 5: 120, 6: 120 },
    },
    rationale: "Anxious/overwhelmed users need *passive* practice — active tapping increases activation. soundBath is the only sensory widget that requires zero input. The prompt ('return to sound') gives a light anchor without demand. Tired users especially benefit — soundBath is the least demanding sensory practice.",
    mustNot: ["soundMap for these users", "soundBath over 120 sec", "follow soundBath with another sensory widget"],
  },
  why: "The most counterintuitive rule in sensory observation: when the user is *most activated*, give them the *least active* widget. This is the opposite of the intuitive response ('give them a task to focus on'). The intuitive response deepens activation. The correct response is soundBath — the user does nothing, the sound holds them. This is the same principle as R-WS-005 (scattered mind → thoughtStream, not thoughtObservatory). The duration rules are empirical: 60 sec for anxious (attention fragmented), 120 sec for Band 5-6 (capacity developed). The 120-sec maximum is the hard cap — beyond this, even developed attention fades.",
  contraindications: [
    "If user has 'tinnitus' flag, do NOT use soundBath (long sound exposure can aggravate tinnitus). Use bodySensationMap or groundingPoints instead.",
    "If user has 'hearing-loss' flag, reduce duration to 45-60 sec (fatigue factor).",
  ],
  examples: [
    {
      user: "Band 1, anxious, evening",
      sessionShape: "[arrive] → [soundBath 90 sec] → [bodyRelease] → [close]",
      outcome: "Passive settling for anxious user",
    },
  ],
  sources: ["Design decision", "Polyvagal theory (passive sensory input is vagal-toning — Porges)", "Landing page principle (Meets you where you are)", "Sensory processing research (passive sound reduces sympathetic activation)"],
  relatedRules: ["R-WS-016", "R-SS-004", "R-SS-005"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-018: Sensory widget — "Sight anchor for restlessness"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_018: Rule = {
  id: "R-WS-018",
  name: "Sensory widget — Sight anchor for restlessness",
  title: "Restless Mind: sightAnchor",
  domain: "widget-selection",
  bandRange: [1, 4],
  priority: "MEDIUM",
  tags: ["sensory", "sight", "restless", "sightAnchor"],
  condition: and(
    or(
      inOp("mood", ["restless", "scattered", "unfocused"]),
      contains("activeLoops", "racing-mind")
    ),
    eq("sessionType", "sensory")
  ),
  action: {
    widget: "sightAnchor",
    config: {
      prompt: "Rest your gaze on the object. Soften your eyes.",
      seconds: 45,
      objectLabel: "an object",
    },
    rationale: "sightAnchor uses the eyes as the anchor — the user rests gaze on any object. For restless minds, *visual* focus is easier than *auditory* (the visual field is wider, less directed). The 'soften your eyes' instruction is critical — it prevents hard staring (which is a tension pattern). The duration is short (30-45 sec) because restless attention cannot hold longer.",
    mustNot: ["sightAnchor for Band 0", "sightAnchor for tinnitus users", "over 60 sec", "stare at language"],
  },
  why: "Restlessness is a state where the mind moves fast but the eyes can stabilize it. sightAnchor uses the fact that visual focus is *easier* than auditory focus for restless minds (the visual field is broader; there is always something to look at, whereas sounds come and go). The 'soften your eyes' instruction is essential — a restless mind will default to *hard focus* (staring), which is a tension pattern that increases restlessness. The soft gaze is the practice. The 60-sec max is eye fatigue — beyond this, the user's eyes dry out, which becomes another distraction.",
  contraindications: [
    "If user has 'visual-impairment' flag, do NOT use sightAnchor — adapt to soundBath or touchTexture.",
    "If user has 'migraine-suspected' flag, use a shorter duration (20-30 sec) — visual focus can trigger migraines in susceptible users.",
  ],
  examples: [
    {
      user: "Band 3, restless, scattered",
      sessionShape: "[arrive] → [breathRhythm] → [sightAnchor 45 sec] → [thoughtStream 3 thoughts] → [close]",
      outcome: "Visual anchor for restless mind",
    },
  ],
  sources: ["Design decision", "Visual attention research (Posner — visual focus stabilizes attention)", "Landing page principle (Meets you where you are)", "Eye fatigue research (60 sec max for focused gaze)"],
  relatedRules: ["R-WS-016", "R-WS-019", "R-SS-012"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-019: Sensory widget — "Touch texture for grounding"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_019: Rule = {
  id: "R-WS-019",
  name: "Sensory widget — Touch texture for grounding",
  title: "Dissociation/Numbness: touchTexture",
  domain: "widget-selection",
  bandRange: [0, 4],
  priority: "HIGH",
  tags: ["sensory", "touch", "grounding", "dissociation", "numbness", "touchTexture"],
  condition: and(
    inOp("band", [0, 1, 2, 3, 4]),
    or(
      inOp("mood", ["dissociated", "numb", "floating", "unreal"]),
      contains("activeLoops", "numbness")
    ),
    eq("sessionType", "sensory")
  ),
  action: {
    widget: "touchTexture",
    config: {
      prompt: "Touch something nearby. How does it feel?",
      textures: {
        0: ["Smooth", "Rough", "Soft", "Hard", "Cool"],
        1: ["Smooth", "Rough", "Soft", "Hard", "Cool"],
        2: ["Smooth", "Rough", "Soft", "Hard", "Cool", "Warm", "Bumpy"],
        3: ["Smooth", "Rough", "Soft", "Hard", "Cool", "Warm", "Bumpy"],
        4: ["Smooth", "Rough", "Soft", "Hard", "Cool", "Warm", "Bumpy", "Wet"],
      },
    },
    rationale: "For dissociation and numbness, *touch* is the most grounding sensory modality (the body is the direct object). sightAnchor is visual (too subtle for dissociation). soundBath is auditory (too passive for numbness). touchTexture requires the user to *touch* something physical, which grounds them. The 'touch something nearby' instruction is concrete — it gives the user something to do with their hands.",
    mustNot: ["touchTexture for taste/smell sessions", "touchTexture for Band 5+", "touchTexture without 'nearby' instruction"],
  },
  why: "Numbness and dissociation are states where the user is disconnected from the body. Touch is the most direct re-connection — it is physical, immediate, and requires no mental translation. The 'touch something nearby' instruction is critical: it tells the user *what to do* (touch) and *what to touch* (something nearby, not something specific). This is important because numbness can produce decision paralysis ('what should I touch?'). By saying 'something nearby,' the widget avoids the decision. The texture palette grows with band — more textures available as capacity grows.",
  contraindications: [
    "If user has 'trauma-suspected' flag, do NOT use touchTexture — physical touch (especially of the body) can be triggering. Use sightAnchor or soundBath instead.",
    "If user has 'sensory-sensitivity' flag, use a smaller palette (3 textures) — more options overwhelm.",
  ],
  examples: [
    {
      user: "Band 1, dissociated, floating",
      sessionShape: "[arrive] → [groundingPoints 3] → [touchTexture 5 textures] → [close]",
      outcome: "Physical grounding for dissociation",
    },
  ],
  sources: ["Design decision", "Dissociation research (touch is the strongest grounding sense — Ogden)", "Landing page principle (It holds complexity)", "Somatic grounding (physical contact = presence)"],
  relatedRules: ["R-WS-018", "R-WS-020", "R-SS-005", "R-SS-011"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-020: Sensory widget — "Taste and smell as brief"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_020: Rule = {
  id: "R-WS-020",
  name: "Sensory widget — Taste and smell as brief",
  title: "Brief Senses: tasteNote or smellNote",
  domain: "widget-selection",
  bandRange: [2, 5],
  priority: "LOW",
  tags: ["sensory", "taste", "smell", "brief", "tasteNote", "smellNote"],
  condition: and(
    inOp("band", [2, 3, 4, 5]),
    inOp("mood", ["curious", "open", "reflective"]),
    eq("sessionType", "sensory"),
    gte("hasCompletedWidget.soundMap", 1),
    gte("hasCompletedWidget.touchTexture", 1)
  ),
  action: {
    widget: "conditional",
    config: {
      tasteNote: {
        prompt: "Take a sip of water if you can. What taste is present?",
        tastes: ["Sweet", "Salty", "Sour", "Bitter", "Umami", "Metallic", "Neutral"],
      },
      smellNote: {
        prompt: "Notice any smell in the air.",
        smells: ["Fresh", "Earthy", "Sweet", "Smoky", "Floral", "Chemical", "Neutral", "None"],
      },
    },
    rationale: "Taste and smell are *brief* senses — the user cannot hold attention on them for 60+ sec. Both should be used briefly (30-45 sec), not extended. Choose ONE — using both is redundant. Only for exploratory users (not for interventions).",
    mustNot: ["tasteNote/smellNote for Band 0-1", "both in same session", "for anxious users", "duration beyond 45 sec"],
  },
  why: "Taste and smell are the 'brief senses' — they are harder to hold attention on than sight, sound, or touch. The nose and tongue habituate quickly (within 20-30 sec, the sensation becomes unnoticeable). Extending these beyond 45 sec produces frustration ('I can't smell anything now'). The rule 'choose one' is because taste and smell are so similar in duration and demand that using both produces redundancy — the second one finds the user already fatigued from the first. The rule 'not for anxious users' is because taste/smell can trigger sensory sensitivities (food aversions, chemical sensitivities) that the user may not have disclosed.",
  contraindications: [
    "If user has 'eating-disorder-suspected' flag, do NOT use tasteNote — food-related prompts can be triggering. Use smellNote only.",
    "If user has 'allergy-suspected' flag, do NOT use smellNote — chemical/olfactory prompts can trigger allergy symptoms.",
  ],
  examples: [
    {
      user: "Band 3, curious, exploratory",
      sessionShape: "[arrive] → [breathRhythm] → [smellNote 8 smells, 30 sec] → [close]",
      outcome: "Brief olfactory exploration",
    },
  ],
  sources: ["Design decision", "Sensory habituation research (taste and smell habituate faster than other senses)", "Landing page principle (It holds complexity)", "Sensory processing (taste/smell as brief senses)"],
  relatedRules: ["R-WS-019", "R-WS-016", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-021: Sensory widget — "Sensory inventory for integrated sessions"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_021: Rule = {
  id: "R-WS-021",
  name: "Sensory widget — Sensory inventory for integrated sessions",
  title: "Integrated Sensory: sensoryInventory",
  domain: "widget-selection",
  bandRange: [2, 4],
  priority: "MEDIUM",
  tags: ["sensory", "integrated", "inventory", "sensoryInventory"],
  condition: and(
    inOp("band", [2, 3, 4]),
    inOp("mood", ["open", "curious", "reflective"]),
    gte("hasCompletedWidget.soundMap", 1),
    gte("hasCompletedWidget.touchTexture", 1),
    gte("hasCompletedWidget.sightAnchor", 1),
    eq("sessionType", "integrated-sensory")
  ),
  action: {
    widget: "sensoryInventory",
    config: {
      prompt: "What is present in each sense?",
      items: ["See", "Hear", "Touch", "Smell", "Taste"],
    },
    rationale: "sensoryInventory is a *synthesis* widget — it asks the user to note one thing per sense, all at once. Only appropriate after the user has done individual sensory widgets (map, touch, anchor). This is the progression: one sense → all senses → integration. The user needs to have the capacity to switch between senses without losing grounding.",
    mustNot: ["sensoryInventory before individual sensory practices", "for Band 0-1", "for anxious users", "in same session as 2+ individual sensory widgets"],
  },
  why: "sensoryInventory is the integration step for sensory practice. It is only appropriate after the user has done individual sensory widgets (soundMap, touchTexture, sightAnchor) — otherwise, the user is asked to note 5 senses without having learned to note one. The rule is: individual sensory practice first, then integrated sensory practice. The cognitive load is the key constraint — 5 senses × a brief note each is ~5 small cognitive tasks, which is the max for Band 2-4 users. Using this widget as a *first* sensory practice produces overwhelm and often 'I don't know' responses.",
  contraindications: [
    "If user has 'sensory-processing-disorder-suspected' flag, do NOT use sensoryInventory — 5 senses at once can overwhelm. Use individual sensory widgets only.",
    "If user has 'ADHD-suspected' flag, reduce to 3 senses (See, Hear, Touch) — 5 is too many.",
  ],
  examples: [
    {
      user: "Band 3, 3+ individual sensory sessions",
      sessionShape: "[arrive] → [breathRhythm] → [sensoryInventory 5 senses] → [close]",
      outcome: "Multi-sensory integration",
    },
  ],
  sources: ["Design decision", "Sensory integration research (Ayres — sensory integration develops from individual senses to multi-sense)", "Cognitive load theory (5 senses × notes = max for Band 2-4)", "Landing page principle (It holds complexity)"],
  relatedRules: ["R-WS-016", "R-WS-019", "R-WS-022", "R-SS-083"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-022: Sensory widget — "Sensory gap for subtle observation"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_022: Rule = {
  id: "R-WS-022",
  name: "Sensory widget — Sensory gap for subtle observation",
  title: "Subtle Sensory: sensoryGap",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "LOW",
  tags: ["sensory", "gap", "absence", "subtle", "sensoryGap"],
  condition: and(
    inOp("band", [3, 4, 5]),
    inOp("mood", ["curious", "reflective", "subtle"]),
    gte("hasCompletedWidget.sensoryInventory", 1),
    eq("sessionType", "sensory")
  ),
  action: {
    widget: "sensoryGap",
    config: {
      prompt: "Which sense is most quiet right now?",
      saveAs: "quietSense",
    },
    rationale: "sensoryGap asks about *absence* — which sense has the least input. This is a more subtle practice than noticing presence (all other sensory widgets notice presence). At Band 3-5, the user has enough capacity to notice absence without it being destabilizing. The practice develops sensitivity to the 'quiet' — which is a foundation for later silence practices.",
    mustNot: ["sensoryGap for Band 0-2", "for anxious users", "as only sensory practice", "more than once per session"],
  },
  why: "sensoryGap is the bridge between *noticing what is present* and *noticing what is absent*. This is a significant step — most of us are trained to notice presence, not absence. The practice develops a subtle capacity: awareness of what is *not* here. This is the foundation for later practices (silenceTimer, witnessSeat) which are all about noticing the *absence* of content. But sensoryGap must come *after* presence-noticing — a user who cannot notice presence cannot notice absence. The rule 'not for anxious users' is because noticing absence can trigger existential anxiety ('there's nothing there').",
  contraindications: [
    "If user has 'dissociation-suspected' flag, do NOT use sensoryGap — noticing absence can deepen dissociation. Use soundBath or touchTexture instead.",
  ],
  examples: [
    {
      user: "Band 4, reflective, 1+ sensoryInventory",
      sessionShape: "[arrive] → [breathRhythm] → [touchTexture 5 textures] → [sensoryGap] → [close]",
      outcome: "Absence awareness developed",
    },
  ],
  sources: ["Design decision", "Apophatic theology (noticing absence is a specific practice)", "Landing page principle (Silence as a practice, not a gap — inverted here as a sensory practice)", "Vipassana pedagogy (absence awareness follows presence awareness)"],
  relatedRules: ["R-WS-021", "R-WS-023", "R-SS-034"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-023: Sensory widget — "Sensory overlap for synesthetic exploration"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_023: Rule = {
  id: "R-WS-023",
  name: "Sensory widget — Sensory overlap for synesthetic exploration",
  title: "Playful Sensory: sensoryOverlap",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "LOW",
  tags: ["sensory", "overlap", "synesthesia", "playful", "sensoryOverlap"],
  condition: and(
    inOp("band", [3, 4, 5]),
    inOp("mood", ["curious", "open", "playful"]),
    gte("hasCompletedWidget.sensoryGap", 1),
    eq("sessionType", "sensory")
  ),
  action: {
    widget: "sensoryOverlap",
    config: {
      prompt: "Do any senses feel merged right now?",
    },
    rationale: "sensoryOverlap asks about *synesthesia* — senses merging (e.g., sound + touch, sight + sound). This is a subtle, playful practice — for users with capacity for it. Most users will answer 'None' (which is correct — most people don't have synesthetic overlap). The 'None' answer is itself informative — the user notices that the senses are distinct.",
    mustNot: ["as main sensory practice", "for Band 0-2", "for anxious users", "more than once per session"],
  },
  why: "sensoryOverlap is a *playful* widget — it asks a question that most users will answer 'None' to, but the question itself is the practice. By asking 'do any senses feel merged?', the app invites the user to *look* for merging, even if they don't find it. The looking itself is a subtle sensory exploration. This is why it is a peripheral widget — it is not for everyone, and it is not the main practice. It is a curiosity-invitation. At Band 3-5, users have enough sensory familiarity to enjoy the question without being disoriented by it.",
  contraindications: [
    "If user has 'sensory-overwhelm' active, do NOT use sensoryOverlap — asking about merging can trigger overwhelm. Use a single-sense widget (touchTexture, soundBath) instead.",
    "If user has 'psychosis-suspected' flag, do NOT use sensoryOverlap — synesthetic questions can be destabilizing.",
  ],
  examples: [
    {
      user: "Band 4, playful, 1+ sensoryGap",
      sessionShape: "[arrive] → [breathRhythm] → [sensoryInventory 5 senses] → [sensoryOverlap] → [close]",
      outcome: "Synesthetic curiosity invited",
    },
  ],
  sources: ["Design decision", "Synesthesia research (Cytowic — synesthetic perception is a spectrum, not binary)", "Landing page principle (It holds complexity)", "Contemplative sensory practice (inviting curiosity about perception)"],
  relatedRules: ["R-WS-021", "R-WS-022", "R-WS-024"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-024: Meta-widget — "Witness meter at Band 2–3"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_024: Rule = {
  id: "R-WS-024",
  name: "Meta-widget — Witness meter at Band 2–3",
  title: "First Meta-Observation: witnessMeter",
  domain: "widget-selection",
  bandRange: [2, 3],
  priority: "HIGH",
  tags: ["meta", "witness", "meter", "first", "witnessMeter"],
  condition: and(
    inOp("band", [2, 3]),
    gte("hasCompletedWidget.thoughtObservatory", 2),
    eq("hasCompletedWidget.witnessMeter", 0),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "witnessMeter",
    config: {
      prompt: "How much are you the witness right now?",
      sliderRange: [0, 100],
      fusedTo: "spacious",
    },
    rationale: "witnessMeter is the *first* meta-observation widget — it asks the user to assess their own witness capacity. At Band 2-3, this is the first time the user is asked to *measure* their witness, which is a meta-cognitive step. The slider is intuitive — no explanation needed beyond the prompt. At Band 0-1, witnessMeter is inappropriate (the user has no felt sense of witness). At Band 4+, witnessMeter is still useful but less critical.",
    mustNot: ["witnessMeter at Band 0-1", "witnessMeter as first observation widget", "witnessMeter without preceding anchor"],
  },
  why: "witnessMeter is the gateway meta-observation widget — it is the first time the user is asked 'how much are you the witness?' The slider makes the answer *tangible* (0-100), which is the only way a Band 2-3 user can answer — a verbal question ('are you the witness?') produces confusion, but a slider produces a felt sense. The rule 'not as first observation' is important — witnessMeter presupposes the user has done observation (thought, body, breath). Asking 'how much are you the witness?' before any observation is meaningless. The anchor preceding rule is also critical — the user needs grounding before assessment, otherwise the assessment is done from a scattered state.",
  contraindications: [
    "If user has 'perfectionism' active, do NOT use witnessMeter — the user will treat the slider as a score to maximize. Use witnessSeat (rest, not measure) instead.",
    "If user has 'depression-suspected' flag, use witnessMeter with a very short session — assessment in depression can deepen self-judgment.",
  ],
  examples: [
    {
      user: "Band 2, 2+ thoughtObservatory sessions",
      sessionShape: "[arrive] → [breathRhythm] → [thoughtObservatory 2 thoughts] → [witnessMeter] → [close]",
      outcome: "Witness capacity measured",
    },
  ],
  sources: ["Design decision", "Metacognitive research (Flavell — meta-cognition requires prior cognition)", "Landing page principle (It will shift as you practise)", "Self-assessment research (sliders are more accurate than verbal reports for subjective states)"],
  relatedRules: ["R-WS-025", "R-WS-026", "R-SS-016"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-025: Meta-widget — "Witness seat at Band 3–5"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_025: Rule = {
  id: "R-WS-025",
  name: "Meta-widget — Witness seat at Band 3–5",
  title: "Sustained Witness: witnessSeat",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "HIGH",
  tags: ["meta", "witness", "seat", "sustained", "witnessSeat"],
  condition: and(
    inOp("band", [3, 4, 5]),
    gte("hasCompletedWidget.witnessMeter", 2),
    eq("hasCompletedWidget.witnessSeat", 0),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "witnessSeat",
    config: {
      prompt: "Sit as the witness. Do not follow. Do not push away.",
      seconds: { 3: 60, 4: 75, 5: 90 },
    },
    rationale: "After witnessMeter (measurement), witnessSeat is the *practice* — the user actually sits as the witness. witnessMeter asks 'how much?', witnessSeat asks 'be it'. The prompt has two instructions: 'do not follow' (thoughts) and 'do not push away' — the two errors of witness practice. The duration grows with band (60-90 sec) — capacity for sustained witness grows.",
    mustNot: ["witnessSeat before witnessMeter", "over 90 sec at Band 3-5", "as first meta-observation widget", "without preceding anchor"],
  },
  why: "witnessSeat is the *sustained* meta-observation practice — it is the first time the user is asked to *hold* the witness position for a duration. witnessMeter was a snapshot; witnessSeat is a holding. The two instructions in the prompt ('do not follow' and 'do not push away') are the two failure modes: following (getting caught in thoughts) and pushing away (resisting experience). Both are non-witness. The duration rule (60-90 sec) is empirical — beyond 90 sec, the Band 3-5 user loses the witness and gets caught in content. At Band 6-7, longer durations become available (R-SS-084).",
  contraindications: [
    "If user has 'depression-suspected' flag, do NOT use witnessSeat — the sustained witness can deepen dissociation. Use witnessMeter (brief) instead.",
    "If user has 'bypassing' active, do NOT use witnessSeat — bypassers use witness as avoidance. Use R-SS-033 (idealization) instead.",
  ],
  examples: [
    {
      user: "Band 4, 2+ witnessMeter sessions",
      sessionShape: "[arrive] → [breathRhythm] → [witnessMeter] → [witnessSeat 75 sec] → [close]",
      outcome: "Sustained witness practice established",
    },
  ],
  sources: ["Design decision", "Witness practice research (Maharshi, Nisargadatta — sustained witness follows measurement)", "Landing page principle (It will shift as you practise)", "Yoga Sutras 1.3 (seer rests in own nature — sustained witness is the practice)"],
  relatedRules: ["R-WS-024", "R-WS-026", "R-SS-035"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-026: Meta-widget — "Observer position for subtle inquiry"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_026: Rule = {
  id: "R-WS-026",
  name: "Meta-widget — Observer position for subtle inquiry",
  title: "Observer Location: observerPosition",
  domain: "widget-selection",
  bandRange: [3, 5],
  priority: "MEDIUM",
  tags: ["meta", "observer", "position", "location", "observerPosition"],
  condition: and(
    inOp("band", [3, 4, 5]),
    gte("hasCompletedWidget.witnessSeat", 2),
    inOp("mood", ["curious", "reflective", "subtle"]),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "observerPosition",
    config: {
      prompt: "Where does the observer seem to sit?",
      options: [
        "In the head",
        "In the chest",
        "In the belly",
        "Throughout the body",
        "Beyond the body",
      ],
    },
    rationale: "observerPosition is a *locational* meta-observation — it asks where the witness is located. This is a subtle inquiry — beyond Band 3, the user can hold the question 'where is the witness?' without needing a concrete answer. The 5 options cover the range from concrete (head, chest) to subtle (beyond body). The 'Beyond the body' option is the gateway to Band 6 territory.",
    mustNot: ["before witnessSeat", "for Band 0-2", "as only meta-observation widget", "for anxious users"],
  },
  why: "observerPosition is a *subtle* meta-observation — it moves the question from 'am I the witness?' to 'where is the witness?' This is a Band 3-5 practice, not a Band 2 one, because it requires the user to hold a spatial question about an experience that is not clearly spatial. The 5 options are calibrated: 'In the head' is the default (most users identify witness with head); 'Beyond the body' is the subtle option (users who have capacity can access this). The rule 'not for anxious users' is because derealization can be triggered by locating consciousness outside the body.",
  contraindications: [
    "If user has 'dissociation-suspected' flag, do NOT use observerPosition — spatial questions about the witness can trigger depersonalization. Use witnessMeter (brief) instead.",
    "If user has 'bypassing' active, do NOT use observerPosition — bypassers will claim 'beyond the body' prematurely.",
  ],
  examples: [
    {
      user: "Band 4, 2+ witnessSeat sessions",
      sessionShape: "[arrive] → [breathRhythm] → [witnessSeat 60 sec] → [observerPosition] → [close]",
      outcome: "Observer location explored",
    },
  ],
  sources: ["Design decision", "Locational inquiry research (head vs body identification of consciousness)", "Landing page principle (It will shift as you practise)", "Nisargadatta (the witness is not located)"],
  relatedRules: ["R-WS-025", "R-WS-027", "R-SS-035"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-027: Meta-widget — "Meta thought after witness established"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_027: Rule = {
  id: "R-WS-027",
  name: "Meta-widget — Meta thought after witness established",
  title: "Meta-Cognition: metaThought",
  domain: "widget-selection",
  bandRange: [4, 6],
  priority: "MEDIUM",
  tags: ["meta", "thought", "meta-cognition", "metaThought"],
  condition: and(
    inOp("band", [4, 5, 6]),
    gte("hasCompletedWidget.observerPosition", 1),
    gte("hasCompletedWidget.witnessSeat", 3),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "metaThought",
    config: {
      prompt: "Notice that you noticed. What is it like to be the noticer?",
    },
    rationale: "metaThought is the deepest meta-observation — it asks the user to notice the *noticing itself*. This requires a stable witness capacity, which is why it is Band 4-6 only. The two-part question ('notice that you noticed' + 'what is it like to be the noticer?') is calibrated — the first part establishes the meta-position, the second part asks for a felt description. This is the gateway to the 'no self' insight (Band 6+ territory).",
    mustNot: ["before Band 4", "as first meta-observation", "for anxious users", "more than once per session"],
  },
  why: "metaThought is the deepest meta-observation — it asks the user to notice the noticing itself. This is not 'notice the thought' (which is observation) and not 'notice the witness' (which is witnessSeat) — it is 'notice that you noticed', which is a third level. This requires a stable witness (Band 4-6) because a wobbly witness cannot hold the third level. The felt-description part ('what is it like to be the noticer?') is important — it moves the practice from analysis to embodied experience.",
  contraindications: [
    "If user has 'depression-suspected' flag, do NOT use metaThought — meta questions can deepen depression. Use emotionAcceptance instead.",
    "If user has 'bypassing' active, do NOT use metaThought — bypassers use meta-questions as intellectual play. Use R-SS-033 (idealization) instead.",
  ],
  examples: [
    {
      user: "Band 5, 1+ observerPosition, 3+ witnessSeat",
      sessionShape: "[arrive] → [breathRhythm] → [witnessSeat 90 sec] → [metaThought] → [close]",
      outcome: "Meta-cognitive depth reached",
    },
  ],
  sources: ["Design decision", "Metacognitive depth research (third-order awareness)", "Landing page principle (It will shift as you practise)", "Ramana Maharshi (self-inquiry into the noticer)"],
  relatedRules: ["R-WS-026", "R-WS-028", "R-SS-035"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-028: Meta-widget — "Awareness texture at Band 4–6"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_028: Rule = {
  id: "R-WS-028",
  name: "Meta-widget — Awareness texture at Band 4–6",
  title: "Awareness Quality: awarenessTexture",
  domain: "widget-selection",
  bandRange: [4, 6],
  priority: "MEDIUM",
  tags: ["meta", "awareness", "texture", "quality", "awarenessTexture"],
  condition: and(
    inOp("band", [4, 5, 6]),
    gte("hasCompletedWidget.witnessSeat", 3),
    inOp("mood", ["curious", "open", "subtle"]),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "awarenessTexture",
    config: {
      prompt: "What does awareness feel like right now?",
      options: ["Clear", "Cloudy", "Vast", "Contracted", "Bright", "Dim"],
    },
    rationale: "awarenessTexture asks about the *quality* of awareness, not its location or content. This is a subtle practice — awareness has a texture (clear/cloudy, vast/contracted) that is observable. At Band 4-6, the user can hold this question without needing a conceptual answer. The 6 options are dyadic (clear/cloudy, vast/contracted, bright/dim) — these are the felt qualities of awareness.",
    mustNot: ["for Band 0-3", "for anxious users", "as only meta-observation widget", "for bypassing users"],
  },
  why: "awarenessTexture is the practice of sensing the *quality* of awareness. This is subtle — most users cannot answer this at Band 0-3 because they are still establishing witness. At Band 4-6, the user can sense 'awareness feels cloudy today' or 'awareness feels vast' — these are felt qualities, not concepts. The dyadic structure (clear/cloudy, vast/contracted, bright/dim) is calibrated because these are the three axes of awareness texture (clarity, expanse, luminosity).",
  contraindications: [
    "If user has 'bypassing' active, do NOT use awarenessTexture — 'vast' and 'bright' become spiritual identities. Use R-SS-033 (idealization) instead.",
    "If user has 'dissociation-suspected' flag, avoid 'contracted' and 'dim' — these can deepen dissociation. Use witnessMeter instead.",
  ],
  examples: [
    {
      user: "Band 5, 3+ witnessSeat",
      sessionShape: "[arrive] → [breathRhythm] → [witnessSeat 90 sec] → [awarenessTexture] → [close]",
      outcome: "Awareness quality sensed",
    },
  ],
  sources: ["Design decision", "Awareness research (phenomenology of attention — James)", "Landing page principle (It will shift as you practise)", "Nisargadatta (awareness has no form but can be sensed)"],
  relatedRules: ["R-WS-027", "R-WS-029", "R-SS-040"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-029: Meta-widget — "Awareness field at Band 5–6"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_029: Rule = {
  id: "R-WS-029",
  name: "Meta-widget — Awareness field at Band 5–6",
  title: "Awareness Expansion: awarenessField",
  domain: "widget-selection",
  bandRange: [5, 6],
  priority: "MEDIUM",
  tags: ["meta", "awareness", "field", "expansion", "awarenessField"],
  condition: and(
    inOp("band", [5, 6]),
    gte("hasCompletedWidget.awarenessTexture", 2),
    eq("hasCompletedWidget.awarenessField", 0),
    eq("sessionType", "meta-observation")
  ),
  action: {
    widget: "awarenessField",
    config: {
      prompt: "Expand awareness outward. Include the room, then the world.",
      seconds: { 5: 60, 6: 90 },
    },
    rationale: "awarenessField is the *expansion* practice — the user deliberately widens awareness. This is Band 5-6 only because expansion requires stable witness (without stability, expansion feels like dissolution). The prompt is progressive ('the room, then the world') — the user expands in stages. The duration grows with band (60-90 sec).",
    mustNot: ["before Band 5", "for anxious users", "as first meta-observation", "over 90 sec"],
  },
  why: "awarenessField is the first *expansive* meta-observation — the user deliberately widens awareness. This is a significant step because expansion without stable witness produces dissociation (the user 'loses themselves' in the field). At Band 5-6, the witness is stable enough to expand without dissolving. The progressive prompt ('the room, then the world') is critical — it gives the user a graduated expansion, not an abrupt one. The 60-90 sec duration is calibrated to capacity — at Band 7+, expansion can be longer (R-SS-084).",
  contraindications: [
    "If user has 'dissociation-suspected' flag, do NOT use awarenessField — expansion deepens dissociation. Use witnessSeat (contracted, not expansive) instead.",
    "If user has 'depression-suspected' flag, use 30 sec maximum — expansion in depression can deepen emptiness.",
  ],
  examples: [
    {
      user: "Band 5, 2+ awarenessTexture",
      sessionShape: "[arrive] → [breathRhythm] → [witnessSeat 90 sec] → [awarenessField 60 sec] → [close]",
      outcome: "Awareness expansion practiced",
    },
  ],
  sources: ["Design decision", "Awareness expansion research (Maharshi — the 'I am' expands to include all)", "Landing page principle (It will shift as you practise)", "Cautions from spiritual emergency research (Grof — expansion without ground = emergency)"],
  relatedRules: ["R-WS-028", "R-WS-030", "R-SS-075"],
};

// ─────────────────────────────────────────────────────────────────────
// R-WS-030: Meta-widget — "Witness meter vs witness seat — state-appropriate"
// ─────────────────────────────────────────────────────────────────────

export const R_WS_030: Rule = {
  id: "R-WS-030",
  name: "Meta-widget — Witness meter vs witness seat — state-appropriate",
  title: "Meta-Widget Selection: witnessMeter vs witnessSeat",
  domain: "widget-selection",
  bandRange: [2, 7],
  priority: "HIGH",
  tags: ["meta", "witness", "selection", "state-appropriate"],
  condition: and(
    eq("composingMetaObservationStep", true),
    or(eq("widgetChoice", "witnessMeter"), eq("widgetChoice", "witnessSeat"))
  ),
  action: {
    widget: "conditional",
    config: {
      witnessMeter: {
        when: [
          "active state (curious, exploring, engaged)",
          "Band 2-4",
          "inquiry-focused session",
          "brief meta-observation",
          "perfectionism active → AVOID",
        ],
      },
      witnessSeat: {
        when: [
          "calm state (settled, open, quiet)",
          "Band 3-7",
          "contemplative session",
          "main meta-observation practice",
          "anxiety active → use witnessMeter instead",
        ],
      },
    },
    mustNot: [
      "witnessSeat for Band 0-2",
      "witnessMeter for Band 6-7",
      "both in same session",
      "witnessMeter for perfectionism-active users",
    ],
  },
  why: "witnessMeter and witnessSeat are both meta-observation widgets, but they serve different purposes. witnessMeter is *assessment* — the user measures their witness capacity. witnessSeat is *abiding* — the user rests as the witness. The choice depends on state: active states benefit from measurement (measurement gives a task), calm states benefit from abiding (abiding gives rest). The rule 'not for perfectionism' is because perfectionism turns the meter into a score to maximize, which defeats the purpose. The rule 'meter for anxiety' is because anxiety benefits from having a task (measurement reduces activation), whereas witnessSeat (silence) can increase anxiety.",
  contraindications: [
    "If user has 'bypassing' active, do NOT use witnessSeat — bypassers use witness rest as escape. Use witnessMeter (with an honest prompt) instead.",
    "If user has 'depression-suspected' flag, use witnessMeter only (brief), not witnessSeat (sustained silence deepens depression).",
  ],
  examples: [
    {
      user: "Calm, Band 5, contemplative",
      sessionShape: "[arrive] → [breathRhythm] → [witnessSeat 90 sec] → [close]",
      outcome: "witnessSeat chosen for contemplative state",
    },
    {
      user: "Anxious, Band 3, inquiry",
      sessionShape: "[arrive] → [breathRhythm] → [witnessMeter] → [close]",
      outcome: "witnessMeter chosen for anxiety reduction",
    },
  ],
  sources: ["Design decision", "State-widget matching (the tool must match the state)", "Witness practice research (measurement versus abiding)", "Landing page principle (Meets you where you are)"],
  relatedRules: ["R-WS-024", "R-WS-025", "R-SS-035"],
};

// ─────────────────────────────────────────────────────────────────────
// EXPORT ALL WIDGET SELECTION RULES (Part 2)
// ─────────────────────────────────────────────────────────────────────

export const WIDGET_SELECTION_RULES_PART2: Rule[] = [
  R_WS_016, R_WS_017, R_WS_018, R_WS_019, R_WS_020,
  R_WS_021, R_WS_022, R_WS_023, R_WS_024, R_WS_025,
  R_WS_026, R_WS_027, R_WS_028, R_WS_029, R_WS_030,
];

// ─────────────────────────────────────────────────────────────────────
// COMBINED EXPORT
// ─────────────────────────────────────────────────────────────────────

export const ALL_WIDGET_SELECTION_RULES: Rule[] = [
  ...WIDGET_SELECTION_RULES_PART1,
  ...WIDGET_SELECTION_RULES_PART2,
];