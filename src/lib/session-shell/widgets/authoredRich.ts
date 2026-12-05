// ============================================================
// Authored widget overrides — the "world class" layer.
//
// `authoredCatalog.ts` holds 301 curated rows with curated copy. This file
// is where each row stops being a template and becomes a specific practice:
// engine, length, intensity, safety note, and a complete engine config.
//
// One override per widget id, merged over the pack defaults, so copy stays
// readable while behaviour becomes specific.
// ============================================================

import type { WidgetConfig, WidgetEngine } from "./types";

export interface WidgetOverride {
  /** Replace the pack engine when the practice needs a different interaction. */
  engine?: WidgetEngine;
  /** Practice length in seconds (overrides the pack length). */
  seconds?: number;
  intensity?: 1 | 2 | 3 | 4 | 5;
  /** Safety / consent line rendered under the widget. */
  note?: string;
  config?: WidgetConfig;
}

/* ── Wave 1 · Stillness · selection (arrival choices) ─────────────────────── */

const ARRIVAL: Record<string, WidgetOverride> = {
  arrival_room: {
    seconds: 60,
    config: {
      prompt: "Choose what you want to bring into the room first.",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "see", label: "One thing I see" },
        { id: "hear", label: "One sound I hear" },
        { id: "contact", label: "One point of contact" },
      ],
    },
  },
  arrival_posture: {
    config: {
      prompt: "How do you want to sit, stand, or lie down?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "seated", label: "Seated" },
        { id: "standing", label: "Standing" },
        { id: "lying", label: "Lying down" },
        { id: "moving", label: "Slow movement" },
      ],
    },
  },
  arrival_anchor: {
    config: {
      prompt: "Pick your home base for this sitting.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "breath", label: "Breath" },
        { id: "sound", label: "Sound" },
        { id: "touch", label: "Touch" },
        { id: "sight", label: "Sight" },
      ],
    },
  },
  arrival_eyes: {
    config: {
      prompt: "Choose where the eyes rest. It can change at any point.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "open", label: "Open" },
        { id: "soft", label: "Softly focused" },
        { id: "closed", label: "Closed" },
      ],
    },
  },
  arrival_pace: {
    config: {
      prompt: "How fast should this sitting go?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "slow", label: "Slow" },
        { id: "ordinary", label: "Ordinary" },
        { id: "brief", label: "Brief" },
      ],
    },
  },
  arrival_boundary: {
    config: {
      prompt: "Is there anything you want to keep out of today's practice?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "topic", label: "A topic to leave alone" },
        { id: "practice", label: "A practice to skip" },
        { id: "person", label: "A person I do not want to think about" },
        { id: "none", label: "Nothing today" },
      ],
    },
  },
  arrival_support: {
    config: {
      prompt: "What kind of support would make this easier?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "quiet", label: "Quiet" },
        { id: "timer", label: "A visible timer" },
        { id: "cue", label: "A written cue" },
        { id: "pause", label: "A pause between steps" },
      ],
    },
  },
  arrival_intention: {
    config: {
      prompt: "Choose one quality to bring to the next few minutes.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "rest", label: "Rest" },
        { id: "kindness", label: "Kindness" },
        { id: "curiosity", label: "Curiosity" },
        { id: "patience", label: "Patience" },
        { id: "steadiness", label: "Steadiness" },
      ],
    },
  },
  arrival_need: {
    config: {
      prompt: "What do you need from the next few minutes?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "rest", label: "Rest" },
        { id: "clarity", label: "Clarity" },
        { id: "expression", label: "Expression" },
        { id: "connection", label: "Connection" },
        { id: "movement", label: "Movement" },
        { id: "none", label: "No particular need" },
      ],
    },
  },
  arrival_readiness: {
    config: {
      prompt: "How ready do you feel right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "ready", label: "Ready" },
        { id: "unsure", label: "Unsure" },
        { id: "not_today", label: "Not today" },
      ],
    },
  },
  arrival_time: {
    seconds: 45,
    config: {
      prompt: "How much time can you comfortably give this?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "one", label: "About one minute" },
        { id: "three", label: "About three minutes" },
        { id: "five", label: "About five minutes" },
        { id: "ten", label: "About ten minutes" },
        { id: "longer", label: "Longer if it feels right" },
      ],
    },
  },
  arrival_energy: {
    config: {
      prompt: "What is your energy like right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "low", label: "Low" },
        { id: "medium", label: "Medium" },
        { id: "high", label: "High" },
        { id: "uneven", label: "Uneven" },
      ],
    },
  },
  arrival_emotion: {
    config: {
      prompt: "Choose one word for the emotional weather. No explanation needed.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "heavy", label: "Heavy" },
        { id: "tight", label: "Tight" },
        { id: "restless", label: "Restless" },
        { id: "numb", label: "Numb" },
        { id: "warm", label: "Warm" },
        { id: "unclear", label: "Unclear" },
      ],
    },
  },
  arrival_focus: {
    config: {
      prompt: "Pick one thing to notice rather than everything at once.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "breath", label: "Breath" },
        { id: "sound", label: "Sound" },
        { id: "body", label: "Body" },
        { id: "thoughts", label: "Thoughts" },
        { id: "whatever", label: "Whatever appears" },
      ],
    },
  },
  arrival_privacy: {
    config: {
      prompt: "What should happen to anything you write?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "save", label: "Save my response" },
        { id: "session", label: "Keep it in this session only" },
        { id: "skip", label: "Skip writing entirely" },
      ],
    },
  },
  arrival_sensory: {
    config: {
      prompt: "Which sense is easiest to notice right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "sight", label: "Sight" },
        { id: "sound", label: "Sound" },
        { id: "touch", label: "Touch" },
        { id: "smell", label: "Smell" },
        { id: "taste", label: "Taste" },
      ],
    },
  },
  arrival_comfort: {
    config: {
      prompt: "How is the body in this posture?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "comfortable", label: "Comfortable" },
        { id: "adjust", label: "I want to adjust" },
        { id: "stop", label: "Stop before starting" },
      ],
    },
  },
  arrival_language: {
    config: {
      prompt: "Choose the kind of words you want to hear.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "own", label: "My own words" },
        { id: "simple", label: "A simple phrase" },
        { id: "line", label: "A remembered line" },
        { id: "silence", label: "No words at all" },
      ],
    },
  },
  arrival_goal: {
    config: {
      prompt: "What is this sitting for?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "observe", label: "Observe" },
        { id: "settle", label: "Settle" },
        { id: "understand", label: "Understand" },
        { id: "express", label: "Express" },
        { id: "act", label: "One small action" },
      ],
    },
  },
  arrival_start: {
    config: {
      prompt: "How do you want to begin?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "one_breath", label: "One comfortable breath" },
        { id: "unchanged", label: "Begin without changing the breath" },
      ],
    },
  },
};

/* ── Wave 1 · Stillness · observation (noticing practices) ────────────────── */

const OBSERVATION: Record<string, WidgetOverride> = {
  open_observation_attention: {
    seconds: 180,
    intensity: 1,
    config: {
      focus: "open",
      allowLogging: true,
      showTimer: true,
      showCounter: true,
      categories: ["arose", "changed", "faded"],
    },
  },
  thought_label_thought: {
    seconds: 180,
    intensity: 2,
    config: {
      focus: "thoughts",
      allowLogging: true,
      showCounter: true,
      categories: ["planning", "memory", "worry", "judgment", "image", "other"],
    },
    note: "A label is a marker, not a verdict.",
  },
  observe_thought_speed: {
    seconds: 150,
    intensity: 1,
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["faster", "slower", "paused"] },
    note: "Do not force a pause. Only notice one if it arrives.",
  },
  observe_inner_voice: {
    seconds: 150,
    intensity: 1,
    config: { focus: "thoughts", allowLogging: true, showCounter: false, categories: ["urgent", "careful", "warm", "flat"] },
  },
  observe_repetition: {
    seconds: 180,
    intensity: 2,
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["first time", "a return", "third return"] },
  },
  observe_emotion_shift: {
    seconds: 180,
    intensity: 2,
    config: { focus: "emotions", allowLogging: true, showCounter: true, categories: ["stronger", "softer", "changed feeling"] },
  },
  observe_impulse: {
    seconds: 180,
    intensity: 2,
    config: { focus: "sensations", allowLogging: true, showCounter: true, categories: ["urge arrived", "after one breath", "let it pass"] },
    note: "One pause, then the choice is yours.",
  },
  observe_attention_pull: {
    seconds: 180,
    intensity: 2,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["what pulled", "what helped return"] },
  },
  observe_gap: {
    seconds: 180,
    intensity: 2,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["gap noticed", "no gap today"] },
    note: "If there is no gap, noticing that is the practice.",
  },
  observe_judgment: {
    seconds: 180,
    intensity: 2,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["judgment appeared", "what it judged", "returned"] },
  },
  observe_memory: {
    seconds: 180,
    intensity: 2,
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["image", "words", "feeling"] },
    note: "You are noticing a memory, not reliving it. Open your eyes if you need to.",
  },
  observe_future: {
    seconds: 150,
    intensity: 1,
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["future", "a present sensation"] },
  },
  observe_story: {
    seconds: 150,
    intensity: 1,
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["the story", "the event"] },
  },
  observe_uncertainty: {
    seconds: 180,
    intensity: 2,
    config: { focus: "emotions", allowLogging: true, showCounter: true, categories: ["not knowing", "noticing the not-knowing"] },
  },
  observe_reaction: {
    seconds: 180,
    intensity: 2,
    config: { focus: "sensations", allowLogging: true, showCounter: true, categories: ["first reaction", "body response", "later change"] },
  },
  observe_silence: {
    seconds: 240,
    intensity: 1,
    config: { focus: "sounds", allowLogging: true, showCounter: true, categories: ["sound", "the silence under it"] },
  },
  observe_seeing: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["color", "shape", "movement"] },
  },
  observe_breath_natural: {
    seconds: 180,
    intensity: 1,
    config: { focus: "breath", allowLogging: true, showCounter: false, categories: ["nostril", "chest", "belly"] },
  },
  observe_sensation_change: {
    seconds: 180,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: true, categories: ["stayed", "moved", "changed quality"] },
  },
  observe_return: {
    seconds: 120,
    intensity: 2,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["attention left", "attention returned"] },
    note: "Each return is a rep, not a failure.",
  },
};

/* ── Wave 1 · Breath (paced, observed, sounded, counted) ──────────────────── */

const BREATH: Record<string, WidgetOverride> = {
  breath_natural: {
    engine: "observation",
    seconds: 180,
    intensity: 1,
    config: { focus: "breath", allowLogging: false, showCounter: false, showTimer: true },
    note: "Leave the breath exactly as it is.",
  },
  breath_nostril: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["left", "right", "both"] },
  },
  breath_belly: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["rise", "fall", "hardly moving"] },
    note: "Soften attention if the belly feels tender.",
  },
  breath_exhale: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "breath", allowLogging: true, showCounter: false, categories: ["exhale started", "exhale ended", "pause after"] },
  },
  breath_count_to_ten: {
    engine: "guided",
    seconds: 240,
    intensity: 2,
    config: {
      phases: [
        { label: "Count 1 to 10", seconds: 150, cue: "One breath, one count. Exhale: one. Exhale: two." },
        { label: "Begin again if you like", seconds: 90, cue: "Start over at one. Losing count is fine, resting is fine." },
      ],
    },
  },
  breath_sound: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "sounds", allowLogging: false, showCounter: false },
    note: "Listen to one breath, then the next. No need to involve the throat.",
  },
  breath_texture: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "breath", allowLogging: true, showCounter: false, categories: ["smooth", "uneven", "light", "unclear"] },
  },
  breath_body_map: {
    engine: "body_map",
    seconds: 180,
    intensity: 1,
    config: { showLabels: true, interactive: true },
  },
  breath_comfortable_pace: {
    engine: "breath",
    seconds: 180,
    intensity: 2,
    config: { pattern: "natural", inhaleSeconds: 4, holdSeconds: 0, exhaleSeconds: 6, showPhaseText: true, showOrb: true, soundEnabled: false },
    note: "Follow the pace only while it stays comfortable. Stop pacing whenever you want.",
  },
  breath_long_exhale: {
    engine: "breath",
    seconds: 180,
    intensity: 2,
    config: { pattern: "natural", inhaleSeconds: 4, holdSeconds: 0, exhaleSeconds: 8, showPhaseText: true, showOrb: true },
    note: "Slightly longer is enough. Return to natural breathing the moment it feels strained.",
  },
  breath_sigh: {
    engine: "breath_hold",
    seconds: 150,
    intensity: 1,
    config: { rounds: 4, inhaleSeconds: 3, holdSeconds: 1, exhaleSeconds: 8, restSeconds: 3 },
    note: "Stop if you feel light-headed. Two easy sighs are worth more than ten forced ones.",
  },
  breath_hum: {
    engine: "breath",
    seconds: 180,
    intensity: 1,
    config: { pattern: "natural", inhaleSeconds: 4, holdSeconds: 0, exhaleSeconds: 8, showPhaseText: true, showOrb: false, soundEnabled: true },
    note: "Hum as softly as a sigh. Silence is also a correct answer.",
  },
  breath_pause_noticing: {
    engine: "observation",
    seconds: 180,
    intensity: 1,
    config: { focus: "breath", allowLogging: true, showCounter: false, categories: ["natural pause", "no pause"] },
    note: "Notice a pause; do not manufacture one.",
  },
  breath_walking: {
    engine: "guided",
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Walk with the breath", seconds: 120, cue: "One step on the inhale, the next on the exhale, at an ordinary pace." },
        { label: "Stop walking, stay still", seconds: 60, cue: "Stand and let the breath continue on its own." },
      ],
    },
    note: "Stay aware of your surroundings; stop walking at any time.",
  },
  breath_anchor_switch: {
    engine: "guided",
    seconds: 240,
    intensity: 2,
    config: {
      phases: [
        { label: "Rest at the breath", seconds: 90, cue: "Let the breath be the only thing you are doing." },
        { label: "Let the room in", seconds: 90, cue: "Sounds are the anchor now; nothing to do about them." },
        { label: "Switch back", seconds: 60, cue: "Return to the breath at your own pace. Either choice is fine." },
      ],
    },
  },
  breath_three: {
    engine: "timer",
    seconds: 90,
    intensity: 1,
    config: { mode: "countdown", showOrb: false, gentleBell: true, showPhase: false },
    note: "Three breaths, however deep or shallow they arrive.",
  },
  breath_pattern_choice: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Choose how you want to breathe, if at all.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "natural", label: "Natural breathing" },
        { id: "even", label: "Gentle even pace" },
        { id: "long_exhale", label: "Slightly longer exhale" },
        { id: "none", label: "No pattern at all" },
      ],
    },
  },
  breath_uncontrolled: {
    engine: "timer",
    seconds: 180,
    intensity: 1,
    config: { mode: "countdown", showOrb: true, gentleBell: true, showPhase: false },
    note: "No pacing, no counting. Watch what the breath does by itself.",
  },
  breath_mantra: {
    engine: "jap",
    seconds: 180,
    intensity: 2,
    config: { targetCount: 27, mantra: "I am here", showMala: true, showProgress: true, soundEnabled: false },
    note: "No breath holds. Stop when the phrase stops helping.",
  },
  breath_check_out: {
    engine: "rating",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How comfortable is the breath now?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "Uncomfortable", 5: "Comfortable", 10: "Very comfortable" },
    },
  },
};

/* ── Wave 2 · Body (grounding, scanning, releasing) ────────────────────────── */

const BODY: Record<string, WidgetOverride> = {
  body_scan_sensation: {
    seconds: 300,
    intensity: 2,
    config: { showLabels: true, interactive: true },
    note: "Skip any region without telling yourself you should have stayed with it.",
  },
  body_contact_sensation: {
    engine: "observation",
    seconds: 180,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["left foot", "right foot", "both", "unclear"] },
  },
  body_hands: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["warm", "cool", "pressure", "no clear sensation"] },
    note: "If touch is unwelcome today, rest the hands on your lap and imagine the contact instead.",
  },
  body_seat: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How is the support behind you?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "steady", label: "Steady, no change" },
        { id: "adjust", label: "I want to adjust" },
        { id: "discomfort", label: "There is discomfort" },
      ],
    },
  },
  body_jaw: {
    engine: "guided",
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Forehead", seconds: 60, cue: "Notice the space between the brows. Do not smooth it, only notice it." },
        { label: "Eyes", seconds: 60, cue: "Let the eyes rest back into the sockets. Blink whenever you need to." },
        { label: "Jaw", seconds: 60, cue: "Part the teeth slightly. Let the tongue fall away from the roof of the mouth." },
      ],
    },
    note: "Soften only where it is welcome. A held jaw is sometimes holding you together.",
  },
  body_shoulders: {
    engine: "guided",
    seconds: 90,
    intensity: 1,
    config: {
      phases: [
        { label: "Lift", seconds: 45, cue: "Raise the shoulders toward the ears on the inhale." },
        { label: "Drop", seconds: 45, cue: "Let them fall further than they were. Keeping them where they are is also correct." },
      ],
    },
  },
  body_pressure: {
    engine: "observation",
    seconds: 180,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: true, categories: ["unchanged", "changed", "moved elsewhere"] },
  },
  body_temperature: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["warm", "cool", "neutral", "changing"] },
  },
  body_posture: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What does the posture want?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "keep", label: "Keep this posture" },
        { id: "small", label: "One small change" },
        { id: "bigger", label: "A bigger adjustment" },
      ],
    },
  },
  body_boundary: {
    engine: "checklist",
    seconds: 120,
    intensity: 1,
    config: { prompt: "Notice the edge of you against the room.", items: ["Clothing on the skin", "Air moving somewhere", "The surface beneath me", "None of it clearly"], minSelections: 1 },
  },
  body_palms: {
    engine: "guided",
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Rub the palms", seconds: 30, cue: "Rub until they feel warm. Skip this part if you prefer." },
        { label: "Rest them", seconds: 60, cue: "Place them wherever warmth would help, or on your lap." },
        { label: "Notice", seconds: 60, cue: "Let the heat arrive on its own. It may not." },
      ],
    },
  },
  body_tension: {
    engine: "rating",
    seconds: 120,
    intensity: 2,
    config: {
      prompt: "How much tension is in that region right now?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "None", 5: "Moderate", 10: "A great deal" },
    },
    note: "The number is a reading of one moment, not a grade. Rate again at the end if you want to compare.",
  },
  body_balance: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "How do you want to check balance?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "seated", label: "Seated sway" },
        { id: "standing", label: "Standing with a wall or chair to hold" },
        { id: "skip", label: "Skip standing today" },
      ],
    },
    note: "Hold on to something real. A balance check is not a test.",
  },
  body_stretch: {
    engine: "guided",
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Find the edge", seconds: 30, cue: "Move slowly until you first feel the beginning of a stretch." },
        { label: "Hold the comfortable part", seconds: 90, cue: "Stay inside the range that breathes easily. Back off a little." },
        { label: "Come back", seconds: 30, cue: "Return slowly and notice what changed." },
      ],
    },
    note: "Stop before strain or pain. A gentle stretch that ends early beats a deep one that hurts.",
  },
  body_needs: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What does the body want next?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "water", label: "Water" },
        { id: "warmth", label: "Warmth" },
        { id: "movement", label: "Movement" },
        { id: "rest", label: "Rest" },
        { id: "food", label: "Food" },
        { id: "nothing", label: "Nothing practical right now" },
      ],
    },
  },
  body_appreciation: {
    engine: "writing",
    seconds: 180,
    intensity: 1,
    config: { prompts: ["One ordinary thing my body helped me do today", "What it did without being asked"], minChars: 20, placeholder: "It carried me up the stairs, held my coffee, stayed awake through the meeting…" },
    note: "Ordinary only. The body does not need flattery to be thanked.",
  },
  body_orientation: {
    engine: "guided",
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "One contact point", seconds: 60, cue: "Let one clear point of contact be the whole practice." },
        { label: "Name one object", seconds: 30, cue: "Say or think the name of one thing you can see." },
        { label: "Say where you are", seconds: 30, cue: "Name the room, the floor, the time of day. Then continue or stop." },
      ],
    },
  },
  body_release: {
    engine: "selection",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "What would you like to do with that holding?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "keep", label: "Leave it exactly as it is" },
        { id: "soften", label: "Soften a little" },
        { id: "move", label: "Move and then come back" },
      ],
    },
    note: "Some holding is load-bearing. Leaving it alone is a complete choice.",
  },
  body_movement_contrast: {
    engine: "guided",
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "One gentle movement", seconds: 60, cue: "Roll the neck, open the hands, or sway once. Nothing that asks for effort." },
        { label: "Return to stillness", seconds: 90, cue: "Stop moving and notice what the movement left behind." },
      ],
    },
  },
  body_ground_close: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Feel the support under you, open your gaze, and choose.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "continue", label: "Continue" },
        { id: "stop", label: "Stop here for today" },
      ],
    },
  },
};

/* ── Wave 2 · Heart (meeting, allowing, thanking) ──────────────────────────── */

const HEART: Record<string, WidgetOverride> = {
  emotion_noticing_emotion: {
    engine: "emotion",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "Which feeling is closest right now?",
      emotions: ["warm", "flat", "tense", "open", "tired", "numb", "unsure"],
      allowIntensity: true,
    },
    note: "Unsure is a complete answer. Nobody needs to produce a feeling for this.",
  },
  emotion_intensity: {
    engine: "rating",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "How strong is this feeling now?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "Barely present", 5: "Moderate", 10: "Taking over the room" },
    },
    note: "The number describes the feeling, not you.",
  },
  emotion_need: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "What might this feeling be asking for?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "rest", label: "Rest" },
        { id: "safety", label: "Safety" },
        { id: "company", label: "Company" },
        { id: "heard", label: "To be heard" },
        { id: "space", label: "Space" },
        { id: "unknown", label: "I do not know yet" },
      ],
    },
    note: "A guess is allowed. Leaving it unresolved is also allowed.",
  },
  emotion_allow: {
    engine: "timer",
    seconds: 120,
    intensity: 2,
    config: { mode: "countdown", showOrb: true, gentleBell: true, showPhase: false },
    note: "Giving something room is not agreeing with it.",
  },
  emotion_compassion: {
    engine: "writing",
    seconds: 150,
    intensity: 1,
    config: { prompts: ["One kind sentence I can believe today"], minChars: 10, placeholder: "I am doing something hard, and I am allowed to do it slowly." },
    note: "Believable beats beautiful. A sentence you can say is worth ten you cannot.",
  },
  emotion_common: {
    engine: "reflection",
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "What part of this difficulty is simply part of being alive?",
      guidedQuestions: ["What would you say to a friend in this exact place?", "What does this share with other people's hard days?"],
    },
    note: "Common humanity is not comparison. Your share of it is yours.",
  },
  emotion_self_metta: {
    engine: "guided",
    seconds: 300,
    intensity: 1,
    config: {
      phases: [
        { label: "Settle", seconds: 60, cue: "Feel the chest rise and fall once." },
        { label: "Offer the phrases", seconds: 180, cue: "May I be safe. May I be well. May I be at ease with whatever happens." },
        { label: "Rest", seconds: 60, cue: "Let the phrases fall away and sit without a practice." },
      ],
    },
    note: "Nothing needs to feel warm. Offering the phrase is the whole practice.",
  },
  emotion_friend_metta: {
    engine: "guided",
    seconds: 240,
    intensity: 1,
    config: {
      phases: [
        { label: "Bring one friend to mind", seconds: 60, cue: "See a face, a voice, a way they laugh." },
        { label: "Offer the wish", seconds: 120, cue: "May you be safe. May you be well. May you be at ease." },
        { label: "Rest", seconds: 60, cue: "Let the image dissolve and rest in whatever remains." },
      ],
    },
    note: "Keep the wish respectful. You are not deciding anything for them.",
  },
  emotion_stranger_metta: {
    engine: "guided",
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Bring one stranger to mind", seconds: 60, cue: "Someone you saw today and will not see again." },
        { label: "Offer a simple wish", seconds: 90, cue: "May you have an easy day." },
        { label: "Rest", seconds: 30, cue: "Sit with the ordinary size of the wish." },
      ],
    },
  },
  gratitude_detail_effort: {
    engine: "writing",
    seconds: 180,
    intensity: 1,
    config: { prompts: ["One small thing I appreciate", "The concrete detail of it", "Why it matters, plainly"], minChars: 30, placeholder: "The coffee was still warm when I got to it, which meant they had just made it." },
    note: "The detail is the practice. A general thank-you does almost no work.",
  },
  emotion_anger_pause: {
    engine: "guided",
    seconds: 180,
    intensity: 3,
    config: {
      phases: [
        { label: "Notice the heat", seconds: 60, cue: "Find where anger lives: jaw, chest, hands, behind the eyes." },
        { label: "One safe next action", seconds: 120, cue: "Choose one safe action or the pause itself. Nothing that needs an apology later." },
      ],
    },
    note: "If you are in the situation, leave it first if you can. Anger does not have to be spent here.",
  },
  emotion_sadness_support: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "What kind of support would fit this sadness?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "company", label: "Company" },
        { id: "rest", label: "Rest" },
        { id: "expression", label: "Expression" },
        { id: "grounding", label: "Grounding" },
        { id: "solitude", label: "Solitude" },
        { id: "unsure", label: "Unsure" },
      ],
    },
    note: "You are choosing a form of support, not promising it will fix anything.",
  },
  emotion_fear_care: {
    engine: "guided",
    seconds: 180,
    intensity: 2,
    config: {
      phases: [
        { label: "Name the protection", seconds: 90, cue: "What is this fear trying to keep safe, and from what?" },
        { label: "One gentle next step", seconds: 90, cue: "Choose one small step, or no step today. Both are answers." },
      ],
    },
  },
  emotion_grief_space: {
    engine: "selection",
    seconds: 120,
    intensity: 4,
    config: {
      prompt: "How do you want to hold this now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "sit", label: "Sit with it quietly" },
        { id: "write", label: "Write about it" },
        { id: "ground", label: "Ground through the body" },
        { id: "stop", label: "Stop here for now" },
      ],
    },
    note: "Grief has no required outcome. Stopping early is not failing.",
  },
  emotion_self_forgiveness: {
    engine: "writing",
    seconds: 240,
    intensity: 3,
    config: { prompts: ["What I regret", "What I was trying to protect at the time", "What I can do now"], minChars: 40 },
    note: "Self-forgiveness is not required by the end of this. Seeing the whole picture is enough.",
  },
  emotion_release_boundary: {
    engine: "selection",
    seconds: 90,
    intensity: 3,
    config: {
      prompt: "What is right for now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "release", label: "Release it" },
        { id: "distance", label: "Some distance" },
        { id: "repair", label: "Repair, when I am ready" },
        { id: "no_decision", label: "No decision today" },
      ],
    },
    note: "Release is not reconciliation. You can set something down without going back.",
  },
  emotion_wave: {
    engine: "rating",
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "How strong is this feeling right now?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "Hardly there", 5: "Moderate", 10: "Very strong" },
    },
    note: "Rate again at the end if you like. The change, or the absence of it, is information either way.",
  },
  emotion_body_link: {
    engine: "body_map",
    seconds: 180,
    intensity: 2,
    config: { showLabels: true, interactive: true },
    note: "Choose where the feeling is most noticeable, and only if that is comfortable to explore.",
  },
  emotion_name_allow: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "Now that it is named, what would you like to do?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "stay", label: "Stay with it" },
        { id: "write", label: "Write about it" },
        { id: "ground", label: "Ground through the body" },
        { id: "stop", label: "Stop here" },
      ],
    },
  },
  emotion_close: {
    engine: "selection",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "What would help right after this step?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "continue", label: "Continue as planned" },
        { id: "water", label: "Some water" },
        { id: "quiet", label: "A few minutes of quiet" },
        { id: "end", label: "End the session here" },
      ],
    },
  },
};

/* ── Wave 3 · Mind · inquiry (questions held, not solved) ──────────────────── */

const MIND_INQUIRY: Record<string, WidgetOverride> = {
  self_inquiry_thought: {
    seconds: 240,
    intensity: 3,
    config: {
      question: "When a thought appears, what do you directly notice before you answer?",
      contemplationSeconds: 120,
      allowReflection: true,
      reflectionPrompt: "What did you notice before the answer arrived?",
    },
  },
  neti_neti_attention: {
    engine: "guided",
    seconds: 300,
    intensity: 3,
    config: {
      phases: [
        { label: "Not the body", seconds: 60, cue: "Name something you took to be you: a sensation, a posture. Set it aside." },
        { label: "Not the thought", seconds: 60, cue: "Take one thought. Ask: can it be noticed without being owned?" },
        { label: "Not the feeling", seconds: 60, cue: "Take one feeling. Is it an object you notice, or the whole of you?" },
        { label: "Not the roles", seconds: 60, cue: "Drop name, work, family. What is left that remains when you stop claiming them?" },
        { label: "What remains", seconds: 60, cue: "Do not answer this one. Rest with whatever is left when the list is gone." },
      ],
    },
    note: "This is a question about identification, not a denial that anything exists.",
  },
  inquiry_body_sensation: {
    seconds: 180,
    intensity: 2,
    config: {
      question: "Can a body sensation be present without becoming the whole of your identity?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "What changed when the sensation stayed but the claim did not?",
    },
  },
  inquiry_thought_owner: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "How does the sense that this is my thought appear right now?",
      contemplationSeconds: 90,
      allowReflection: true,
      reflectionPrompt: "Where is that sense located, if anywhere?",
    },
  },
  inquiry_emotion_owner: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "Can this emotion be present without defining everything you are?",
      contemplationSeconds: 90,
      allowReflection: true,
      reflectionPrompt: "Which part is the feeling, and which part is the label I?",
    },
  },
  inquiry_watcher: {
    seconds: 240,
    intensity: 3,
    config: {
      question: "What is the difference between a changing experience and the noticing that it changes?",
      contemplationSeconds: 120,
      allowReflection: true,
      reflectionPrompt: "Can the noticing itself be seen changing?",
    },
  },
  inquiry_name: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "What is present before you describe yourself by name or role?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "What appears first, before the words?",
    },
  },
  inquiry_role: {
    seconds: 180,
    intensity: 2,
    config: {
      question: "Which role is active right now, and what remains outside it?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Name the role in one word, then say what is left when it is off duty.",
    },
  },
  inquiry_control: {
    seconds: 180,
    intensity: 2,
    config: {
      question: "What part of this moment can you influence, and what part cannot be controlled?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Name one thing on each side, without forcing a third.",
    },
  },
  inquiry_choice: {
    seconds: 180,
    intensity: 2,
    config: {
      question: "Can you notice the options, the body response, and the moment a choice becomes clear?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Which option did the body refuse before the mind agreed?",
    },
  },
  inquiry_desire: {
    seconds: 180,
    intensity: 2,
    config: {
      question: "What does this desire promise, and what need might sit underneath it?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Is there a need that does not require the promised thing?",
    },
  },
  inquiry_fear: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "What is this fear protecting, and what is it asking you to do?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Would you do what the fear asks if it were calm?",
    },
    note: "If this unsettles you, return to the floor beneath you and open your eyes.",
  },
  inquiry_attention_source: {
    seconds: 150,
    intensity: 2,
    config: {
      question: "Can attention be seen moving, without deciding it moved incorrectly?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Where did attention go, and what noticed it?",
    },
  },
  inquiry_label: {
    seconds: 150,
    intensity: 2,
    config: {
      question: "What can you notice about this experience before you name it?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "How much of it survived translation into words?",
    },
  },
  inquiry_memory_self: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "Which part is the remembered event, and which part is the meaning added today?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Which meaning did you add on purpose, and which arrived with the memory?",
    },
    note: "A memory noticed is not a memory relived. Open your eyes any time.",
  },
  inquiry_awareness_boundary: {
    seconds: 150,
    intensity: 3,
    config: {
      question: "What feels inside attention, what feels outside, and how certain is that line?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Is the boundary a fact or a guess?",
    },
  },
  inquiry_silence: {
    engine: "timer",
    seconds: 240,
    intensity: 2,
    config: { mode: "countdown", showOrb: true, gentleBell: true, intervalSeconds: 120, showPhase: false },
    note: "If a pause is here, notice it. If not, notice whatever is here instead.",
  },
  inquiry_observer_location: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "Where does observing seem to be located right now?",
      contemplationSeconds: 90,
      allowReflection: true,
      reflectionPrompt: "Did the answer settle anywhere, or stay open?",
    },
    note: "I do not know is a complete answer here.",
  },
  inquiry_belief: {
    seconds: 180,
    intensity: 3,
    config: {
      question: "What evidence supports this belief, and what evidence complicates it?",
      contemplationSeconds: 60,
      allowReflection: true,
      reflectionPrompt: "Name one piece on each side, without keeping score.",
    },
  },
  inquiry_uncertainty: {
    seconds: 150,
    intensity: 2,
    config: {
      question: "What changes when this question is allowed to stay unanswered?",
      contemplationSeconds: 90,
      allowReflection: true,
      reflectionPrompt: "What became possible by not knowing yet?",
    },
  },
};

/* ── Wave 3 · Mind · reflection (cognitive untangling) ─────────────────────── */

const MIND_REFLECTION: Record<string, WidgetOverride> = {
  mind_fact_story: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Separate what happened from what you made it mean.",
      guidedQuestions: ["What would a camera have recorded?", "What did I add afterwards?"],
    },
  },
  mind_evidence: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Test one belief against the record.",
      guidedQuestions: ["What is one piece of evidence for it?", "What is one piece that complicates it?"],
      integrationPrompt: "The belief does not have to fall. It only has to be seen.",
    },
  },
  mind_alternative: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Find one other explanation that also fits.",
      guidedQuestions: ["What explanation would a careful stranger give?", "What would it take for that one to be true?"],
    },
  },
  mind_prediction: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Record one prediction and when you will review it.",
      guidedQuestions: ["What do I expect to happen, exactly?", "When will I check, and what would count as a check?"],
      integrationPrompt: "Set the review date now, while you are honest about it.",
    },
  },
  mind_control: {
    engine: "checklist",
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Sort the issue into three columns.",
      items: ["Something I control", "Something I can influence", "Something I do not control"],
      minSelections: 1,
    },
    note: "Influence is not control. Put things where they actually sit.",
  },
  mind_assumption: {
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "Name an assumption and one respectful way to check it.",
      guidedQuestions: ["What am I assuming without checking?", "What is one question that would respectfully check it?"],
    },
  },
  mind_critic: {
    seconds: 180,
    intensity: 3,
    config: {
      prompt: "Translate the critic into a concern.",
      guidedQuestions: ["What is the critic saying, in its own words?", "What worry is it trying to warn me about?", "What would the caring version of that sentence sound like?"],
    },
    note: "A critic translated is still allowed to be wrong. The point is that you wrote the translation.",
  },
  mind_extremes: {
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "Find the all-or-nothing wording and balance it.",
      guidedQuestions: ["Which word is absolute: always, never, everything, nothing?", "What is a version of this that is still true?"],
    },
  },
  mind_should_choice: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Turn one should into a decision.",
      guidedQuestions: ["Whose voice is this should, originally?", "Do I want to do this, ask for it, or release it?"],
    },
  },
  mind_perspective: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Describe the situation from one other plausible viewpoint.",
      guidedQuestions: ["How would the other person describe the same events?", "What did they need that I did not see?"],
      note: "A viewpoint considered is not a viewpoint endorsed.",
    },
  },
  mind_cost: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Notice what following this thought actually costs.",
      guidedQuestions: ["What happens to my attention when I follow it?", "What does it do to my body?", "What is the next action it produces, if any?"],
    },
  },
  mind_decision: {
    engine: "writing",
    seconds: 240,
    intensity: 2,
    config: {
      prompts: ["Option A and what it costs", "Option B and what it costs", "What remains uncertain either way"],
      minChars: 40,
    },
  },
  mind_problem_steps: {
    seconds: 180,
    intensity: 2,
    config: {
      prompt: "Define, obstacle, test.",
      guidedQuestions: ["What is the problem in one line?", "What is the main obstacle, concretely?", "What is the smallest test that would teach you something?"],
    },
  },
  mind_loop_map: {
    engine: "checklist",
    seconds: 180,
    intensity: 3,
    config: {
      prompt: "Map the loop, starting with the trigger.",
      items: ["The trigger", "The repeated thought", "Where it lives in the body", "One possible interruption"],
      minSelections: 2,
    },
  },
  mind_certainty: {
    engine: "rating",
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "How confident are you in this belief right now?",
      min: 0,
      max: 100,
      step: 10,
      labels: { 0: "No basis", 50: "Reasonable guess", 100: "Certain" },
    },
    note: "Certainty is a reading of your evidence, not of the world.",
  },
  mind_delay_action: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "Before responding, choose.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "act", label: "Act now" },
        { id: "wait", label: "Wait" },
        { id: "ask", label: "Ask one question" },
        { id: "gather", label: "Gather more information" },
        { id: "later", label: "Answer later" },
      ],
    },
  },
  mind_worry_window: {
    engine: "writing",
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["The worry, in one line", "The part of it I can actually touch", "When I will revisit it"],
      minChars: 30,
    },
    note: "The worry is not being dismissed; it is being scheduled.",
  },
  mind_question: {
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "Question the question.",
      guidedQuestions: ["What is the worry really asking?", "What would a single honest answer change?"],
    },
  },
  mind_focus: {
    seconds: 150,
    intensity: 1,
    config: {
      prompt: "Debrief the attention.",
      guidedQuestions: ["What was the strongest pull?", "Was it a thought or a feeling?", "What helped it come back?"],
    },
  },
  mind_unknown: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "Choose one uncertainty you can let stay open for now.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "one", label: "One thing, and that is enough" },
        { id: "none", label: "Nothing needs holding open today" },
      ],
    },
  },
};

/* ── Wave 3 · Mind · writing (one page, one truth) ─────────────────────────── */

const MIND_WRITING: Record<string, WidgetOverride> = {
  write_one_line: {
    seconds: 120,
    intensity: 1,
    config: { prompts: ["One sentence you can stand behind today"], minChars: 10, placeholder: "It does not have to be true tomorrow." },
  },
  write_free_page: {
    seconds: 300,
    intensity: 1,
    config: { prompts: ["Keep the page moving until it empties"], minChars: 0, maxChars: 4000, placeholder: "No editing. No stopping. Nothing here is being graded." },
  },
  write_three_beats: {
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["What happened", "What you felt", "What you need next"],
      minChars: 40,
      placeholder: "One honest line each. The need can be a question.",
    },
  },
  write_unsent_letter: {
    seconds: 300,
    intensity: 3,
    config: {
      prompts: ["What I want you to know", "What I am not asking for"],
      minChars: 40,
      placeholder: "This is not being sent. Say the thing you would edit out.",
    },
    note: "You can discard this when you are done. Keeping it private is the whole design.",
  },
  write_voice_note: {
    seconds: 180,
    intensity: 1,
    config: { prompts: ["What you would say out loud"], minChars: 0, placeholder: "Write what you want to say, then decide whether to say it." },
    note: "Speaking it aloud afterwards is optional. So is saving anything.",
  },
  write_image: {
    seconds: 150,
    intensity: 1,
    config: { prompts: ["Describe the image without interpreting it"], minChars: 20, placeholder: "Colour, weight, temperature, distance. No meaning yet." },
  },
  write_dream: {
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["The images I still remember", "Words, sounds, or feelings attached to them"],
      minChars: 15,
      placeholder: "Capture it before it fades. Fragments are fine.",
    },
    note: "No dream has a required meaning. The detail is the practice.",
  },
  write_small_win: {
    seconds: 150,
    intensity: 1,
    config: { prompts: ["One thing I handled", "The action that actually made the difference"], minChars: 20 },
  },
  write_lesson: {
    seconds: 150,
    intensity: 2,
    config: { prompts: ["One thing the difficult moment taught me"], minChars: 20, placeholder: "Write it without saying the difficulty was worth it." },
    note: "Learning is allowed without gratitude. The difficulty can stay a difficulty.",
  },
  write_question: {
    seconds: 150,
    intensity: 2,
    config: { prompts: ["One question I actually care about", "Why it matters now"], minChars: 20 },
  },
  write_future_self: {
    seconds: 150,
    intensity: 1,
    config: { prompts: ["One realistic sentence for your future self"], minChars: 10, placeholder: "Believable beats inspiring." },
  },
  write_memory: {
    seconds: 150,
    intensity: 2,
    config: { prompts: ["One sensory detail from a memory", "Where I am as I write this"], minChars: 20 },
    note: "Come back to the room on purpose before you finish.",
  },
  write_metaphor: {
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["My state, as a metaphor", "Where the metaphor stops fitting"],
      minChars: 30,
      placeholder: "Weather, machine, animal, room. Then say what it gets wrong.",
    },
  },
  write_values: {
    seconds: 180,
    intensity: 2,
    config: { prompts: ["A moment that matched a value", "A moment that conflicted with one"], minChars: 30 },
  },
  write_thanks: {
    seconds: 240,
    intensity: 1,
    config: {
      prompts: ["What you did, specifically", "What it changed in me", "What I never said at the time"],
      minChars: 40,
      placeholder: "Name the act, not the person in general.",
    },
    note: "You can send this or not. Drafting it is the practice either way.",
  },
  write_boundary: {
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["What I can or cannot do", "The sentence I would actually say"],
      minChars: 20,
      placeholder: "One sentence. No explanation of why.",
    },
    note: "A boundary does not owe anyone a reason. Write the sentence without the defence.",
  },
  write_need: {
    seconds: 150,
    intensity: 2,
    config: {
      prompts: ["The feeling", "One possible need"],
      minChars: 20,
      placeholder: "Treat the need as a guess, not a diagnosis.",
    },
  },
  write_highlight: {
    seconds: 120,
    intensity: 1,
    config: { prompts: ["One moment from this session worth keeping", "In my own words"], minChars: 15 },
  },
  write_uncertainty: {
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["What is known", "What is unknown", "The next check I can make"],
      minChars: 30,
      placeholder: "The next check can be a date, or a question, or a conversation.",
    },
  },
  write_close: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What happens to what you wrote?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "save", label: "Save it" },
        { id: "discard", label: "Discard it" },
        { id: "revisit", label: "Keep it and revisit later" },
      ],
    },
    note: "Your writing stays private unless you choose otherwise.",
  },
};

/* ── Wave 4 · Devotion (japa: counts, phrases, mala) ───────────────────────── */

const DEVOTION: Record<string, WidgetOverride> = {
  japa_count_effort: {
    seconds: 120,
    intensity: 1,
    config: { targetCount: 27, mantra: "I am here", showMala: true, showProgress: true, soundEnabled: false },
    note: "Tap once per repetition at whatever pace keeps the phrase real.",
  },
  japa_27: {
    seconds: 120,
    intensity: 1,
    config: { targetCount: 27, mantra: "ॐ", showMala: false, showProgress: true, soundEnabled: false },
  },
  japa_half_mala: {
    seconds: 240,
    intensity: 1,
    config: { targetCount: 54, mantra: "Om shanti", showMala: true, showProgress: true, soundEnabled: false },
    note: "A half cycle is a complete practice. Pause when your hand asks to.",
  },
  japa_full_mala: {
    seconds: 420,
    intensity: 2,
    config: { targetCount: 108, mantra: "ॐ", showMala: true, showProgress: true, soundEnabled: true },
    note: "108 is traditional, not required. Finish at any count that respects the practice.",
  },
  japa_silent: {
    seconds: 180,
    intensity: 2,
    config: { targetCount: 27, mantra: "Peace", showMala: false, showProgress: true, soundEnabled: false },
    note: "Tap only when one silent repetition is complete. Losing the count is ordinary.",
  },
  japa_spoken: {
    seconds: 180,
    intensity: 2,
    config: { targetCount: 27, mantra: "I am here", showMala: true, showProgress: true, soundEnabled: false },
    note: "Softer than comfortable is better than louder. Silence is also spoken japa.",
  },
  japa_listening: {
    engine: "audio",
    seconds: 180,
    intensity: 1,
    config: { tone: "bowl", volume: 0.3 },
    note: "Hear one sound finish before the next begins. No need to repeat anything.",
  },
  japa_breath: {
    engine: "guided",
    seconds: 240,
    intensity: 2,
    config: {
      phases: [
        { label: "Phrase on the inhale", seconds: 90, cue: "Say the phrase silently as air enters. Do not lengthen the breath for it." },
        { label: "Phrase on the exhale", seconds: 90, cue: "Let the same phrase leave as air leaves. Then neither." },
        { label: "Natural breathing", seconds: 60, cue: "Stop pairing. Let the breath be as it is." },
      ],
    },
    note: "No breath holds. If the pairing forces the breath, drop the phrase.",
  },
  japa_soham: {
    seconds: 180,
    intensity: 2,
    config: { targetCount: 27, mantra: "So'ham", showMala: true, showProgress: true, soundEnabled: false },
    note: "Switch to your own phrase at any time. The phrase is a vehicle, not a rule.",
  },
  japa_om: {
    seconds: 180,
    intensity: 1,
    config: { targetCount: 21, mantra: "ॐ", showMala: false, showProgress: true, soundEnabled: false },
    note: "Use this only if it is meaningful to you. A phrase of your choice is equally complete.",
  },
  japa_gratitude: {
    seconds: 180,
    intensity: 1,
    config: { targetCount: 21, mantra: "Thank you", showMala: false, showProgress: true, soundEnabled: false },
    note: "Pick a phrase that is true today rather than forced.",
  },
  japa_sankalpa: {
    seconds: 180,
    intensity: 2,
    config: { targetCount: 27, mantra: "I am steady today", showMala: true, showProgress: true, soundEnabled: false },
    note: "One realistic intention in the present tense, not a wish for a different self.",
  },
  japa_walking: {
    engine: "guided",
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Walk and repeat", seconds: 120, cue: "One phrase per two steps. Keep the walking ordinary." },
        { label: "Stand still", seconds: 60, cue: "Stop walking and let the phrase continue without the steps." },
      ],
    },
    note: "If attention needs to go to the road, the path, or people, drop the phrase and walk safely.",
  },
  japa_bead: {
    seconds: 300,
    intensity: 2,
    config: { targetCount: 108, mantra: "ॐ", showMala: true, showProgress: true, soundEnabled: false },
    note: "The marker is a place to pause, not a target to beat.",
  },
  japa_call_response: {
    engine: "audio",
    seconds: 180,
    intensity: 2,
    config: { tone: "drone", volume: 0.25 },
    note: "Listen, repeat once if you want to, then notice the silence after. Repeating is optional.",
  },
  japa_pause: {
    engine: "observation",
    seconds: 180,
    intensity: 3,
    config: { focus: "open", allowLogging: false, showCounter: false, showTimer: true },
    note: "Notice the pause after the phrase. Do not lengthen it, do not chase the next one.",
  },
  japa_21: {
    seconds: 90,
    intensity: 1,
    config: { targetCount: 21, mantra: "I am here", showMala: false, showProgress: true, soundEnabled: false },
  },
  japa_custom: {
    seconds: 180,
    intensity: 2,
    config: {
      targetCount: 27,
      mantra: "",
      allowCustomMantra: true,
      showMala: true,
      showProgress: true,
      soundEnabled: false,
    },
    note: "Write a phrase that is personal, respectful, and comfortable to repeat.",
  },
  japa_compassion: {
    seconds: 180,
    intensity: 1,
    config: { targetCount: 27, mantra: "May I be well", showMala: true, showProgress: true, soundEnabled: false },
    note: "No feeling is required. Saying it is the whole practice.",
  },
  japa_close: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Finish this repetition, pause, and choose what to carry forward.",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "steady", label: "Steadiness" },
        { id: "kindness", label: "Kindness" },
        { id: "patience", label: "Patience" },
        { id: "nothing", label: "Nothing in particular" },
      ],
    },
  },
};

/* ── Wave 4 · Sound and sense (listening, looking, touching) ───────────────── */

const SOUND: Record<string, WidgetOverride> = {
  sound_observation_sound: {
    seconds: 180,
    intensity: 1,
    config: { focus: "sounds", allowLogging: true, showCounter: true, categories: ["nearest", "middle", "farthest"] },
  },
  sound_fade: {
    seconds: 180,
    intensity: 1,
    config: { focus: "sounds", allowLogging: true, showCounter: false, categories: ["arrived", "faded", "returned"] },
    note: "Choose one sound and stay with it. If it fades, noticing that is the notice.",
  },
  sense_color: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["shade", "edge", "surrounding space"] },
  },
  sense_soft_gaze: {
    seconds: 180,
    intensity: 1,
    config: { focus: "open", allowLogging: false, showCounter: false },
    note: "Keep the eyes open and the stare soft. Close them if that becomes easier.",
  },
  sense_object: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["shape", "colour", "before the name"] },
    note: "Notice the shape and colour before you say what the object is for.",
  },
  sense_peripheral: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["left edge", "right edge", "above", "below"] },
  },
  sense_texture: {
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["rough", "smooth", "warm", "cool", "no clear texture"] },
    note: "Touch only an object you already know is safe to touch, or observe it visually.",
  },
  sense_scent: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["a scent", "none noticed"] },
    note: "None noticed is a complete answer.",
  },
  sense_taste: {
    seconds: 150,
    intensity: 1,
    config: { focus: "sensations", allowLogging: true, showCounter: false, categories: ["first sip", "after one minute"] },
    note: "Stop if paying attention to taste becomes uncomfortable. This is optional.",
  },
  sense_light_shadow: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["light", "shadow", "the edge between them"] },
  },
  sense_nature: {
    seconds: 180,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: false, categories: ["one detail", "its texture", "its surroundings"] },
    note: "A photograph or a plant counts. Interpretation is not needed.",
  },
  sense_imagery_place: {
    engine: "visualization",
    seconds: 180,
    intensity: 1,
    config: { prompt: "Let a familiar comfortable place come to mind.", background: "gradient", showTimer: true, script: [
      { text: "Choose a place you know well and find restful.", durationSeconds: 45 },
      { text: "Notice one detail you can see there.", durationSeconds: 45 },
      { text: "Notice one sound, real or remembered.", durationSeconds: 45 },
      { text: "Or open your eyes and name the room you are actually in.", durationSeconds: 45 },
    ] },
    note: "Room orientation is an equally correct choice if imagery feels unsafe.",
  },
  sense_future_rehearsal: {
    engine: "visualization",
    seconds: 180,
    intensity: 2,
    config: { prompt: "Rehearse the first practical step, not the outcome.", background: "black", showTimer: true, script: [
      { text: "Name the very first action, the smallest one.", durationSeconds: 45 },
      { text: "See yourself doing only that first action.", durationSeconds: 45 },
      { text: "Notice where your body resists, if it does.", durationSeconds: 45 },
      { text: "Stop. Do not rehearse the result.", durationSeconds: 45 },
    ] },
  },
  sense_obstacle_preview: {
    engine: "writing",
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["One likely obstacle", "One small, safe response to it"],
      minChars: 20,
      placeholder: "Small and safe. Not the heroic version.",
    },
    note: "Previewing an obstacle is planning, not expecting failure.",
  },
  sense_memory_place: {
    engine: "reflection",
    seconds: 180,
    intensity: 3,
    config: {
      prompt: "Recall one supportive sensory detail, only if that is comfortable today.",
      guidedQuestions: ["What detail came back?", "Where does it live in the body?"],
    },
    note: "Stop if the memory stops being supportive. This is optional at every point.",
  },
  sense_sound_silence: {
    seconds: 180,
    intensity: 2,
    config: { focus: "sounds", allowLogging: true, showCounter: false, categories: ["the sound", "the space after it"] },
    note: "Do not wait for silence. The space after a sound is already there.",
  },
  sense_visual_switch: {
    seconds: 150,
    intensity: 1,
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["near", "far"] },
  },
  sense_anchor_choice: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Which sense is least distracting right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "sight", label: "Sight" },
        { id: "sound", label: "Sound" },
        { id: "touch", label: "Touch" },
        { id: "breath", label: "Breath" },
      ],
    },
  },
  sense_stop_imagery: {
    engine: "timer",
    seconds: 90,
    intensity: 1,
    config: { mode: "countdown", showOrb: false, gentleBell: true, showPhase: false },
    note: "The practice ends by naming three things in this room, out loud if you can.",
  },
  sense_check_out: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Which sense felt most grounding?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "sight", label: "Sight" },
        { id: "sound", label: "Sound" },
        { id: "touch", label: "Touch" },
        { id: "none", label: "None in particular" },
      ],
    },
  },
};

/* ── Wave 5 · Movement (small, safe, body-led) ─────────────────────────────── */

const MOVEMENT: Record<string, WidgetOverride> = {
  move_shoulder_roll: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Roll forward", seconds: 45, cue: "Lift the shoulders and roll them forward, three or four times, slowly." },
        { label: "Roll back", seconds: 45, cue: "Reverse the direction. Stay inside the range that breathes easily." },
        { label: "Pause and notice", seconds: 60, cue: "Stop moving. Notice what the shoulders do now, without changing them." },
      ],
    },
  },
  move_hand_stretch: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Open the hands", seconds: 45, cue: "Spread the fingers as far as is comfortable, not as far as possible." },
        { label: "Close gently", seconds: 45, cue: "Let them close without making a fist that asks for effort." },
        { label: "Rest", seconds: 60, cue: "Place the hands and notice warmth, weight, or nothing at all." },
      ],
    },
    note: "Stop before discomfort. An early ending is a complete practice.",
  },
  move_neck_check: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Ear toward shoulder", seconds: 45, cue: "Only as far as there is no pull. Skipping is a correct choice." },
        { label: "Half turn", seconds: 45, cue: "Turn the head gently, eyes leading a slow half-turn." },
        { label: "Return", seconds: 60, cue: "Bring the head level and notice where tension stayed or left." },
      ],
    },
    note: "Small and pain-free only. Skipping movement entirely is always available.",
  },
  move_weight_shift: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Shift right", seconds: 60, cue: "Let the weight move into the right hip and foot." },
        { label: "Shift left", seconds: 60, cue: "Now the left. Small is enough to notice." },
        { label: "Settle centre", seconds: 30, cue: "Find whatever centre is comfortable, including the uneven one." },
      ],
    },
  },
  move_mindful_walk: {
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "A few safe steps", seconds: 120, cue: "Walk slowly where you know the floor. Notice heel, then toe, then lift." },
        { label: "Stand still", seconds: 60, cue: "Stop walking and let the feet register the floor." },
      ],
    },
    note: "Attention to the path comes first. Drop the practice the moment walking needs it.",
  },
  move_slow_turn: {
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "Turn gently", seconds: 60, cue: "Turn the upper body within comfort, letting the eyes come along." },
        { label: "Notice the room change", seconds: 60, cue: "Stop. What is different now that you face the other way?" },
      ],
    },
  },
  move_reach_return: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Reach", seconds: 45, cue: "Reach in one comfortable direction, breathing out as you go." },
        { label: "Return", seconds: 45, cue: "Come back to rest slowly, without dropping the last inch." },
        { label: "Notice", seconds: 60, cue: "Compare the two sides without ranking them." },
      ],
    },
  },
  move_side_stretch: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "One side", seconds: 75, cue: "Reach overhead and lean a little to one side, or keep neutral." },
        { label: "The other side", seconds: 75, cue: "Only if it feels welcome. Equal length is not required." },
      ],
    },
  },
  move_shake_settle: {
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "Shake lightly", seconds: 30, cue: "Shake the hands, or whole arms, roughly. Skip this part freely." },
        { label: "Settle", seconds: 90, cue: "Stop completely and notice what the shaking left behind." },
      ],
    },
  },
  move_follow_impulse: {
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "One small movement", seconds: 60, cue: "Do one movement the body is already asking for." },
        { label: "Stop and notice", seconds: 60, cue: "End whenever you choose. Nothing needs completing." },
      ],
    },
  },
  move_chair_press: {
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "Press", seconds: 45, cue: "Press the hands into thighs or armrests at maybe a quarter effort." },
        { label: "Release", seconds: 75, cue: "Let go completely and feel what returns to the palms." },
      ],
    },
  },
  move_foot_roll: {
    seconds: 120,
    intensity: 1,
    config: {
      phases: [
        { label: "Pressure to the heels", seconds: 45, cue: "Shift pressure back across the soles while seated." },
        { label: "Pressure to the toes", seconds: 45, cue: "Shift forward. Neither end is better." },
        { label: "Release", seconds: 30, cue: "Stop and let the feet find their own distribution." },
      ],
    },
  },
  move_posture_change: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What does the posture want?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "sit", label: "Sit down" },
        { id: "stand", label: "Stand up" },
        { id: "adjust", label: "A small adjustment" },
        { id: "stay", label: "Stay exactly as I am" },
      ],
    },
  },
  move_tai_chi_shift: {
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Shift right", seconds: 60, cue: "Move the weight slowly onto one leg, knee soft." },
        { label: "Hold", seconds: 30, cue: "Pause at the edge of the shift, not past it." },
        { label: "Shift left", seconds: 60, cue: "Transfer slowly to the other side." },
        { label: "Rest", seconds: 30, cue: "Stand evenly and feel the floor hold all of it." },
      ],
    },
    note: "Hold a chair or wall. Balance is never being tested here.",
  },
  move_balance_option: {
    engine: "selection",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "How do you want to check balance?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "seated", label: "Seated sway" },
        { id: "standing", label: "Standing, holding a chair or wall" },
        { id: "skip", label: "Skip standing today" },
      ],
    },
    note: "Hold on to something real. A balance option is never a test.",
  },
  move_stretch_picker: {
    engine: "selection",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "Which area wants a gentle stretch?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "neck", label: "Neck" },
        { id: "shoulders", label: "Shoulders" },
        { id: "back", label: "Back" },
        { id: "hands", label: "Hands and wrists" },
        { id: "legs", label: "Legs" },
        { id: "none", label: "Nothing today" },
      ],
    },
  },
  move_contrast: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Move gently", seconds: 60, cue: "One ordinary movement, done slowly." },
        { label: "Pause", seconds: 90, cue: "Stop and compare. No judging which state is better." },
      ],
    },
  },
  move_walk_sound: {
    seconds: 180,
    intensity: 2,
    config: {
      phases: [
        { label: "Foot contact", seconds: 60, cue: "Let the sound of the step be the practice." },
        { label: "Room sounds", seconds: 60, cue: "Let the surroundings be the practice." },
        { label: "Both", seconds: 60, cue: "Hold both at once, or let one go. Either is fine." },
      ],
    },
    note: "Walking safety comes first. Stop if the floor, path, or people need attention.",
  },
  move_body_led: {
    engine: "timer",
    seconds: 90,
    intensity: 1,
    config: { mode: "countdown", showOrb: true, gentleBell: true, showPhase: false },
    note: "Nothing needs to be added. Notice what the movement left behind.",
  },
  move_check_out: {
    engine: "rating",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How comfortable is the body now?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "Uncomfortable", 5: "Comfortable", 10: "Very comfortable" },
    },
    note: "Then choose rest, one more movement, or completion. All three are valid.",
  },
};

/* ── Wave 5 · Sleep and rest (unloading, settling, ending) ─────────────────── */

const SLEEP: Record<string, WidgetOverride> = {
  rest_day_unload: {
    engine: "writing",
    seconds: 180,
    intensity: 1,
    config: {
      prompts: ["What can wait until tomorrow", "One item I am setting aside tonight"],
      minChars: 20,
      placeholder: "The list is being parked, not solved.",
    },
    note: "You are not dismissing tomorrow. You are giving tonight back to sleep.",
  },
  rest_day_three_lines: {
    engine: "writing",
    seconds: 150,
    intensity: 1,
    config: {
      prompts: ["One event from today", "One feeling from today", "One thing I can leave for tomorrow"],
      minChars: 30,
      placeholder: "One honest line each. The feeling can be a single word.",
    },
  },
  rest_body_release: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Head and shoulders", seconds: 60, cue: "Notice, then choose to soften, adjust, or leave it exactly as it is." },
        { label: "Back and belly", seconds: 50, cue: "Let the surface take a little more of the weight." },
        { label: "Legs and feet", seconds: 40, cue: "Let them point wherever is easiest. No effort needed." },
      ],
    },
    note: "Leaving a tension alone is a complete choice. Some of it is load-bearing.",
  },
  rest_breath: {
    engine: "observation",
    seconds: 150,
    intensity: 1,
    config: { focus: "breath", allowLogging: false, showCounter: false, showTimer: true },
    note: "No pacing, no counting, no holds. Watch only.",
  },
  rest_sound: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What kind of sound supports rest right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "room", label: "Room tone as it is" },
        { id: "gentle", label: "One gentle sound" },
        { id: "silence", label: "Silence" },
      ],
    },
    note: "Keep the volume comfortable. You can stop the sound at any point.",
  },
  rest_light: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Which screen-free transition feels practical tonight?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "dim", label: "Dim the lights now" },
        { id: "device", label: "Put the device down" },
        { id: "move", label: "Move to another room slowly" },
        { id: "none", label: "None of these is realistic" },
      ],
    },
  },
  rest_thought_parking: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["One thought for tomorrow", "When you will pick it up"],
      minChars: 20,
      placeholder: "Give the thought a time so it can stop crowding the night.",
    },
    note: "You are not dismissing tomorrow. You are giving tonight back to sleep.",
  },
  rest_sankalpa: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "One gentle sentence for the night.",
      placeholder: "May tonight be gentle.",
      maxLength: 180,
    },
    note: "Skip affirmations that feel false. A sentence you half-believe is enough.",
  },
  rest_gratitude: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["One small thing I appreciated today"],
      minChars: 10,
      placeholder: "Small. Ordinary. Not forced into being uplifting.",
    },
  },
  rest_relaxation: {
    seconds: 180,
    intensity: 1,
    config: {
      phases: [
        { label: "Tense lightly", seconds: 60, cue: "Hold one comfortable region at a quarter effort, no more." },
        { label: "Release", seconds: 120, cue: "Let go and give it twice as long. Or skip the tensing and simply rest." },
      ],
    },
    note: "Tensing is optional. Resting the region without tensing is equally complete.",
  },
  rest_nidra_setup: {
    engine: "checklist",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "Set the practice up so it can end on your terms.",
      items: ["A posture I can hold", "Eyes open or closed, decided", "A clear way to stop", "A position I can fall asleep in if sleep comes"],
      minSelections: 1,
    },
    note: "Falling asleep during a rest practice is not failure. Plan for it.",
  },
  rest_restlessness: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What would restlessness most want right now?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "move", label: "Gentle movement" },
        { id: "ground", label: "Grounding through the body" },
        { id: "sound", label: "A sound" },
        { id: "end", label: "End the practice here" },
      ],
    },
  },
  rest_comfort: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How is the body in this position?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "comfortable", label: "Comfortable" },
        { id: "adjust", label: "I want to adjust" },
        { id: "stop", label: "Stop and orient to the room" },
      ],
    },
  },
  rest_worry_plan: {
    engine: "writing",
    seconds: 120,
    intensity: 2,
    config: {
      prompts: ["One worry", "A reasonable time to review it"],
      minChars: 20,
      placeholder: "The worry is not being argued with. It is being scheduled.",
    },
  },
  rest_screen_exit: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "When can the device realistically go down?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "now", label: "Now" },
        { id: "after", label: "After this session" },
        { id: "ten", label: "In ten minutes" },
        { id: "unsure", label: "I do not know yet" },
      ],
    },
  },
  rest_stop: {
    engine: "timer",
    seconds: 60,
    intensity: 1,
    config: { mode: "countdown", showOrb: false, gentleBell: true, showPhase: false },
    note: "End the practice by naming three things in the room, out loud if you can.",
  },
  rest_count: {
    engine: "timer",
    seconds: 150,
    intensity: 1,
    config: { mode: "countdown", showOrb: false, gentleBell: false, showPhase: false },
    note: "Count gently backward from whatever number you like. Finishing is optional.",
  },
  rest_tension_choice: {
    seconds: 150,
    intensity: 1,
    config: {
      phases: [
        { label: "Rest it", seconds: 50, cue: "Let one region rest without any instruction to release." },
        { label: "Adjust it", seconds: 50, cue: "Make one small adjustment, or decide not to." },
        { label: "Leave it", seconds: 50, cue: "Leave it unchanged. That is a complete choice." },
      ],
    },
  },
  rest_environment: {
    engine: "checklist",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "Choose one practical adjustment that would support rest.",
      items: ["Dim or block the light", "Adjust warmth or covering", "Reduce a sound", "Move a device away", "Nothing needs changing"],
      minSelections: 1,
    },
  },
  rest_check_out: {
    engine: "writing",
    seconds: 60,
    intensity: 1,
    config: {
      prompts: ["One thing that might make rest easier tonight"],
      minChars: 10,
      placeholder: "One thing. Small enough to actually do.",
    },
  },
};

/* ── Wave 6 · Integration · action (carrying it out of the room) ───────────── */

const INTEGRATION_ACTION: Record<string, WidgetOverride> = {
  action_two_minutes: {
    engine: "intention",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "What could you begin in two minutes and be finished with?",
      placeholder: "Send one message, put one thing away, open one file.",
      maxLength: 180,
    },
  },
  action_if_then: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["If this obstacle happens…", "Then I will…"],
      minChars: 20,
      placeholder: "Make the response small enough that a tired version of you would still do it.",
    },
  },
  action_next_step: {
    engine: "intention",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "What is the next visible action, before the whole task?",
      placeholder: "The very next thing I can see myself doing is…",
      maxLength: 180,
    },
    note: "Not the plan for the task. Only the next visible piece.",
  },
  action_value: {
    engine: "intention",
    seconds: 120,
    intensity: 2,
    config: {
      prompt: "Which value, and what behaviour would show it today?",
      placeholder: "Care about X, so today I will…",
      maxLength: 180,
    },
  },
  action_habit_cue: {
    engine: "intention",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "Choose one cue and the small response that follows it.",
      placeholder: "After I ___, I will ___.",
      maxLength: 180,
    },
  },
  action_environment: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Which change would lower the friction?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "move", label: "Move the thing closer" },
        { id: "visible", label: "Make it visible" },
        { id: "one_step", label: "Remove one step" },
        { id: "other", label: "Something else, I will name it" },
        { id: "nothing", label: "Nothing needs changing" },
      ],
    },
  },
  action_rehearsal: {
    engine: "intention",
    seconds: 120,
    intensity: 2,
    config: {
      prompt: "Say what you will do, and when you will begin.",
      placeholder: "I will ___ at ___.",
      maxLength: 180,
    },
    note: "A vague start time cancels most good intentions.",
  },
  action_choice: {
    engine: "selection",
    seconds: 60,
    intensity: 2,
    config: {
      prompt: "What is the realistic next move?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "act", label: "Act now" },
        { id: "schedule", label: "Schedule it" },
        { id: "ask", label: "Ask someone" },
        { id: "decline", label: "Decline or stop" },
      ],
    },
    note: "Any of these is a decision. Leaving it vague is the only one that costs you.",
  },
  action_micro_act: {
    engine: "guided",
    seconds: 120,
    intensity: 2,
    config: {
      phases: [
        { label: "Do the thing", seconds: 90, cue: "One safe action, started now, no warm-up." },
        { label: "Stop at the limit", seconds: 30, cue: "Stop at the time you agreed to. Stopping is part of the practice." },
      ],
    },
    note: "Stop at the agreed short time limit even if it is going well.",
  },
  action_focus_sprint: {
    engine: "guided",
    seconds: 300,
    intensity: 2,
    config: {
      phases: [
        { label: "Choose the task and the interval", seconds: 30, cue: "One task, one realistic interval. Write down where you will stop." },
        { label: "Focus", seconds: 240, cue: "Stay with it. If you leave, come back once without commentary." },
        { label: "Stop", seconds: 30, cue: "Stop at the interval even mid-sentence. The limit is what makes the next one possible." },
      ],
    },
    note: "The interval is a promise to stop, not a quota to beat.",
  },
  action_distraction: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["The distraction", "When I will let myself have it back"],
      minChars: 15,
      placeholder: "Park it with a time so it stops interrupting.",
    },
  },
  action_boundary: {
    engine: "writing",
    seconds: 120,
    intensity: 3,
    config: {
      prompts: ["The limit", "The sentence I would actually say"],
      minChars: 20,
      placeholder: "One sentence. No explanation of why.",
    },
    note: "A boundary does not owe anyone a reason.",
  },
  action_repair: {
    engine: "writing",
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["What I am responsible for", "The impact I can see", "The repair I could offer"],
      minChars: 40,
    },
    note: "Plan the repair; do not require a particular response. Repair is yours to offer.",
  },
  action_kindness: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "One freely chosen act of kindness for today.",
      placeholder: "Something small, for no return.",
      maxLength: 120,
    },
  },
  action_appreciation: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "One specific way to express appreciation today.",
      placeholder: "Tell ___ that ___.",
      maxLength: 120,
    },
  },
  action_rest: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "One deliberate rest action, and when you will take it.",
      placeholder: "I will rest by ___ at ___.",
      maxLength: 120,
    },
  },
  action_deadline: {
    engine: "intention",
    seconds: 90,
    intensity: 2,
    config: {
      prompt: "When will you revisit this decision?",
      placeholder: "I will decide again on ___ at ___.",
      maxLength: 120,
    },
    note: "A decision with a review time stops hunting for more certainty.",
  },
  action_evidence: {
    engine: "writing",
    seconds: 90,
    intensity: 1,
    config: {
      prompts: ["One observable sign the small step happened"],
      minChars: 15,
      placeholder: "Something a camera could see: a sent message, a filled glass.",
    },
  },
  action_follow_up: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "When will you check what happened?",
      placeholder: "I will check on ___ at ___.",
      maxLength: 120,
    },
  },
  action_close: {
    engine: "intention",
    seconds: 120,
    intensity: 1,
    config: {
      prompt: "One realistic intention to carry beyond this session.",
      placeholder: "Something you would still keep on an ordinary day.",
      maxLength: 180,
    },
    note: "Realistic beats ambitious. One line is enough.",
  },
};

/* ── Wave 6 · Integration · reflection (closing the session) ───────────────── */

const INTEGRATION_REFLECTION: Record<string, WidgetOverride> = {
  session_reflection_choice: {
    seconds: 150,
    intensity: 1,
    config: {
      prompt: "Which moment of this session mattered most?",
      guidedQuestions: ["What made it matter?", "What would you want to remember about it?"],
    },
  },
  integration_before_after: {
    seconds: 150,
    intensity: 1,
    config: {
      prompt: "Compare how you arrived with how you are now.",
      guidedQuestions: ["What was true when you started?", "What is true now, even if the answer is the same?"],
      integrationPrompt: "The same is a legitimate ending. Not every session has to move.",
    },
  },
  integration_insight_action: {
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "Connect one observation to one practical action.",
      guidedQuestions: ["What did you notice that stayed?", "What is the smallest action it points to?", "What would no action look like today?"],
      integrationPrompt: "No action is a choice you are allowed to make.",
    },
  },
  integration_phrase: {
    engine: "intention",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "One short phrase from this session, in your own words.",
      placeholder: "Your words, not the practice's words.",
      maxLength: 120,
    },
  },
  integration_usefulness: {
    engine: "rating",
    seconds: 90,
    intensity: 1,
    config: {
      prompt: "How useful was this practice?",
      min: 0,
      max: 10,
      step: 1,
      labels: { 0: "Not useful", 5: "Somewhat", 10: "Very useful" },
    },
    note: "Comfort is a separate question. It can be useful and unpleasant, or the reverse.",
  },
  integration_skip_reason: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "Why was a step skipped, if you want to say?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "irrelevant", label: "It did not fit" },
        { id: "unsafe", label: "It did not feel safe" },
        { id: "time", label: "No time" },
        { id: "body", label: "My body said no" },
        { id: "private", label: "I would rather not say" },
      ],
    },
    note: "No explanation is required. This answer only shapes what is offered next time.",
  },
  integration_next_practice: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What comes next?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "repeat", label: "Repeat this one" },
        { id: "simplify", label: "Simplify it" },
        { id: "deepen", label: "Deepen it" },
        { id: "change", label: "Change to something else" },
      ],
    },
  },
  integration_preference: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What should change about this practice?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "more", label: "More of this" },
        { id: "less", label: "Less of this" },
        { id: "easier", label: "Make it easier" },
        { id: "harder", label: "Make it harder" },
        { id: "keep", label: "Keep it as it is" },
      ],
    },
  },
  integration_bookmark: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: { prompts: ["One moment I may want to revisit"], minChars: 15, placeholder: "Mark it now so you can find it later." },
  },
  integration_pattern: {
    seconds: 150,
    intensity: 2,
    config: {
      prompt: "Connect today's observation to something earlier.",
      guidedQuestions: ["What did you notice today?", "Does it resemble anything from before?", "If nothing comes to mind, what would that mean?"],
    },
    note: "If there is no earlier note, there is no earlier note. Today's entry is the first.",
  },
  integration_milestone: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["A change that feels meaningful, however small"],
      minChars: 15,
      placeholder: "Yours to define. Nobody is scoring the size of it.",
    },
  },
  integration_small_win: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["One thing you handled", "The action that made it possible"],
      minChars: 20,
      placeholder: "The action, not the outcome. The outcome was not only yours.",
    },
  },
  integration_question: {
    engine: "writing",
    seconds: 120,
    intensity: 2,
    config: {
      prompts: ["One question you want to keep open"],
      minChars: 10,
      placeholder: "Write it so you can stop solving it tonight.",
    },
    note: "An open question is a state you can live inside for a while.",
  },
  integration_next_seed: {
    engine: "writing",
    seconds: 90,
    intensity: 1,
    config: {
      prompts: ["One topic you may want to explore next time"],
      minChars: 10,
      placeholder: "A seed, not a commitment.",
    },
  },
  integration_streak: {
    seconds: 150,
    intensity: 1,
    config: {
      prompt: "Notice your practice pattern without scoring it.",
      guidedQuestions: ["What did you actually do, without a number?", "What would you say to a friend who did exactly this?", "What does the pattern need, not deserve?"],
    },
    note: "Consistency is information, not virtue. A missed day is data, not a debt.",
  },
  integration_feedback: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How should the next session change?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "more", label: "More like this" },
        { id: "less", label: "Less like this" },
        { id: "difficulty", label: "Adjust the difficulty" },
        { id: "topic", label: "Change the topic" },
        { id: "keep", label: "Keep it as it is" },
      ],
    },
  },
  integration_privacy: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What should be saved from this session?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "all", label: "Save everything" },
        { id: "summary", label: "Save a summary only" },
        { id: "half", label: "Save everything except the writing" },
        { id: "nothing", label: "Save nothing" },
      ],
    },
    note: "You can change this later. Nothing is saved behind your back.",
  },
  integration_ritual: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How do you want to close?",
      allowMultiple: true,
      showAsCards: true,
      options: [
        { id: "breath", label: "One closing breath" },
        { id: "phrase", label: "A phrase" },
        { id: "stretch", label: "A stretch" },
        { id: "bell", label: "A bell" },
        { id: "none", label: "Nothing at all" },
      ],
    },
  },
  integration_room: {
    engine: "writing",
    seconds: 90,
    intensity: 1,
    config: {
      prompts: ["Where I am", "What I will do first when I stand up"],
      minChars: 15,
      placeholder: "The very next thing, concretely.",
    },
  },
  integration_close: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "How do you want to end?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "complete", label: "Mark it complete" },
        { id: "save", label: "Save and close" },
        { id: "leave", label: "Leave it as it is" },
      ],
    },
    note: "The session ends on your terms, including leaving it unfinished.",
  },
};

/* ── Wave 6 · Relational (listening, requesting, repairing) ────────────────── */

const RELATIONAL: Record<string, WidgetOverride> = {
  conversation_listen: {
    engine: "writing",
    seconds: 180,
    intensity: 1,
    config: {
      prompts: ["One conversation where I will listen first", "What I will stop planning while they speak"],
      minChars: 20,
    },
    note: "Listening is not agreeing. It is refusing to rehearse over them.",
  },
  conversation_reflect_back: {
    engine: "writing",
    seconds: 180,
    intensity: 1,
    config: {
      prompts: ["What I heard, in one sentence", "What I will say before adding my view"],
      minChars: 20,
      placeholder: "Paraphrase first, then disagree. The order is the practice.",
    },
  },
  conversation_request: {
    engine: "writing",
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["What I need", "The exact request I could make"],
      minChars: 20,
      placeholder: "Specific enough that yes and no are both possible.",
    },
    note: "A request leaves room for an answer. A demand does not.",
  },
  conversation_boundary: {
    engine: "writing",
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["The limit", "The sentence, without the defence"],
      minChars: 15,
      placeholder: "No insult, no long explanation. One sentence.",
    },
    note: "You do not need to explain a limit for it to be valid.",
  },
  conversation_repair: {
    engine: "writing",
    seconds: 240,
    intensity: 3,
    config: {
      prompts: ["What happened", "My part in it", "The impact I can see", "One possible repair"],
      minChars: 60,
    },
    note: "No particular response is required. Repair is what you owe, not what you are owed.",
  },
  conversation_perspective: {
    engine: "writing",
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["My view", "One plausible view they may hold"],
      minChars: 30,
      placeholder: "A view they could defend if asked, not a straw version.",
    },
    note: "Considering a view is not endorsing it.",
  },
  conversation_thanks: {
    engine: "writing",
    seconds: 150,
    intensity: 1,
    config: {
      prompts: ["What they did", "Why it mattered to me"],
      minChars: 20,
      placeholder: "Name the action, not the person in general.",
    },
  },
  conversation_support: {
    engine: "writing",
    seconds: 180,
    intensity: 2,
    config: {
      prompts: ["Who", "One concrete request for support"],
      minChars: 20,
      placeholder: "Concrete enough that it is easy to say yes to.",
    },
  },
  conversation_pause: {
    engine: "writing",
    seconds: 120,
    intensity: 2,
    config: {
      prompts: ["A phrase I can say before this escalates", "The moment I will use it"],
      minChars: 10,
      placeholder: "Can we come back to this in an hour? I am not going anywhere.",
    },
    note: "A pause is not a withdrawal. Say where you will be.",
  },
  conversation_intention: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What is this conversation for?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "listen", label: "Listening" },
        { id: "clarity", label: "Clarity" },
        { id: "repair", label: "Repair" },
        { id: "boundary", label: "A boundary" },
        { id: "unsure", label: "I am not sure yet" },
      ],
    },
  },
  conversation_consent: {
    engine: "selection",
    seconds: 60,
    intensity: 2,
    config: {
      prompt: "What do you want to practise asking first?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "advice", label: "Do you want advice, or just to think out loud?" },
        { id: "help", label: "Would it help if I did something, or just stayed?" },
        { id: "either", label: "I will ask, and mean whichever they choose" },
      ],
    },
    note: "Ask, because they get to decide what kind of response helps.",
  },
  conversation_unsent: {
    engine: "writing",
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["The reaction, unfiltered", "What I will do first"],
      minChars: 30,
      placeholder: "Write it at full heat. Nobody receives this.",
    },
    note: "Wait, then reread it before deciding whether to send anything.",
  },
  conversation_curiosity: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["One open question that invites their view"],
      minChars: 10,
      placeholder: "Open questions do not have the answer folded into them.",
    },
  },
  conversation_assumption: {
    engine: "writing",
    seconds: 120,
    intensity: 2,
    config: {
      prompts: ["The guess I am making about them", "The respectful question I could ask instead"],
      minChars: 20,
    },
    note: "A guess checked beats a guess kept.",
  },
  conversation_shared_goal: {
    engine: "writing",
    seconds: 120,
    intensity: 2,
    config: {
      prompts: ["One outcome we might both care about"],
      minChars: 15,
      placeholder: "Even a small shared thing changes the shape of the argument.",
    },
  },
  conversation_apology: {
    engine: "writing",
    seconds: 240,
    intensity: 3,
    config: {
      prompts: ["What I did", "The impact it had", "What I am responsible for", "The repair I am offering"],
      minChars: 60,
    },
    note: "No but, no because. The apology is a description, not a negotiation.",
  },
  conversation_release: {
    engine: "writing",
    seconds: 180,
    intensity: 3,
    config: {
      prompts: ["What release would mean for me", "What I do not need from them"],
      minChars: 20,
    },
    note: "Release does not require renewed contact. You can set it down alone.",
  },
  conversation_energy: {
    engine: "selection",
    seconds: 60,
    intensity: 1,
    config: {
      prompt: "What does the social battery want?",
      allowMultiple: false,
      showAsCards: true,
      options: [
        { id: "connection", label: "Real connection" },
        { id: "smaller", label: "A smaller interaction" },
        { id: "quiet", label: "Quiet time" },
        { id: "unsure", label: "I do not know" },
      ],
    },
  },
  conversation_quality: {
    engine: "writing",
    seconds: 120,
    intensity: 1,
    config: {
      prompts: ["One action or quality I value in someone", "Whether I have ever said so"],
      minChars: 15,
    },
  },
  conversation_debrief: {
    engine: "writing",
    seconds: 150,
    intensity: 1,
    config: {
      prompts: ["What went well", "One thing to try next time"],
      minChars: 20,
      placeholder: "One improvement only. A list of failures is a different exercise.",
    },
  },
};

/** Registry of overrides, keyed by widget id. */
export const WIDGET_OVERRIDES: Record<string, WidgetOverride> = {
  ...ARRIVAL,
  ...OBSERVATION,
  ...BREATH,
  ...BODY,
  ...HEART,
  ...MIND_INQUIRY,
  ...MIND_REFLECTION,
  ...MIND_WRITING,
  ...DEVOTION,
  ...SOUND,
  ...MOVEMENT,
  ...SLEEP,
  ...INTEGRATION_ACTION,
  ...INTEGRATION_REFLECTION,
  ...RELATIONAL,
};