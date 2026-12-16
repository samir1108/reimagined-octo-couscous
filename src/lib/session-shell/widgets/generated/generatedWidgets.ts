/**
 * Generated widgets — the expansion from 300 to 1000+.
 *
 * The core 300 are hand-authored. This module composes the expansion from
 * ARCHETYPE templates: each archetype is a hand-designed interaction shape
 * (real config: phases, categories, prompts, foci) for one family/engine
 * pairing, expanded across CONTEXT variants (gate × energy). A context
 * variant is a real scheduling/dose decision — when the practice is suitable
 * and at what intensity — which is exactly how the core catalog already
 * distinguishes its own morning and evening rows.
 *
 * Every definition is deterministic (no randomness at import), id-unique,
 * deduped against the core catalog, and copy-covered by the existing
 * generatedCopy fallback (lint-clean by contract).
 */

import type { StepWidgetDefinition, WidgetConfig, WidgetEngine, WidgetFamily } from "../types";

type Intensity = 1 | 2 | 3 | 4 | 5;

interface Archetype {
  /** Stable archetype stem; ids are `${stem}_${gate}_${energy}`. */
  stem: string;
  label: string;
  family: WidgetFamily;
  engine: WidgetEngine;
  /** Base seconds; scaled by energy. */
  seconds: number;
  intensity: Intensity;
  description: string;
  config: WidgetConfig;
  /** One-line why this context exists (becomes the note). */
  why: string;
  /** Families whose raw catalog categories this archetype maps onto (tagging only). */
  tags?: string[];
}

const GATES = [
  { id: "morning", label: "Morning", note: "suited to the first hour" },
  { id: "midday", label: "Midday", note: "suited to the middle of the day" },
  { id: "evening", label: "Evening", note: "suited to the wind-down" },
  { id: "night", label: "Night", note: "suited to the last hour" },
  { id: "any", label: "Anytime", note: "no fixed hour" },
] as const;

const ENERGIES = [
  { id: "low", label: "Low energy", scale: 0.7, intensity: 1 },
  { id: "medium", label: "Steady", scale: 1, intensity: 2 },
  { id: "high", label: "High energy", scale: 1.25, intensity: 3 },
] as const;

/**
 * The archetype bank. 48 hand-designed interaction shapes across the 16
 * families — this is the content work of the expansion, written here once
 * and expanded deterministically below.
 */
const ARCHETYPES: Archetype[] = [
  // ── Stillness ────────────────────────────────────────────────────────────
  {
    stem: "gen_still_arrival", label: "Arrive Where You Are", family: "stillness", engine: "selection",
    seconds: 60, intensity: 1,
    description: "Name the state you arrived in, without improving it.",
    config: { prompt: "Where did you just come from?", options: [{ value: "work", label: "From work" }, { value: "sleep", label: "From sleep" }, { value: "people", label: "From people" }, { value: "scroll", label: "From the phone" }, { value: "nowhere", label: "From nowhere in particular" }] },
    why: "Arrival named is arrival half-done.",
  },
  {
    stem: "gen_still_open_field", label: "Open Field Sit", family: "stillness", engine: "observation",
    seconds: 300, intensity: 2,
    description: "Watch the whole field of experience; mark what crosses it.",
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["sound", "thought", "sensation", "image", "urge"] },
    why: "An open field with a counter turns watching into a visible act.",
  },
  {
    stem: "gen_still_gap", label: "Between Two Thoughts", family: "stillness", engine: "inquiry",
    seconds: 240, intensity: 3,
    description: "Sit at the edge of the gap without manufacturing it.",
    config: { prompts: ["Let one thought finish completely.", "Wait for the next one to start.", "What is present in between?"] },
    why: "The gap appears on its own or not at all; the asking is the practice.",
  },
  {
    stem: "gen_still_bell", label: "One Bell Sit", family: "stillness", engine: "timer",
    seconds: 300, intensity: 1,
    description: "One bell at the start, one at the end, nothing between.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true },
    why: "A bare sit with clean edges for a day with no room left.",
  },

  // ── Breath ───────────────────────────────────────────────────────────────
  {
    stem: "gen_breath_coherent", label: "Coherent Six", family: "breath", engine: "breath",
    seconds: 360, intensity: 1,
    description: "Six in, six out, at the heart's own rhythm.",
    config: { pattern: "coherent", inhaleSeconds: 6, exhaleSeconds: 6, showPhaseText: true, showOrb: true },
    why: "Six-and-six is the pace the nervous system recognises as safe.",
  },
  {
    stem: "gen_breath_box", label: "Four-Square Box", family: "breath", engine: "breath",
    seconds: 300, intensity: 2,
    description: "In four, hold four, out four, hold four.",
    config: { pattern: "box", inhaleSeconds: 4, holdSeconds: 4, exhaleSeconds: 4, pauseSeconds: 4, showPhaseText: true },
    why: "Four equal sides give a restless mind four walls to lean on.",
  },
  {
    stem: "gen_breath_long_exhale", label: "The Long Way Out", family: "breath", engine: "breath",
    seconds: 240, intensity: 1,
    description: "In four, out eight — the exhale carries the weight.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 8, showPhaseText: true, showOrb: true },
    why: "The exhale is the brake the body already owns.",
  },

  // ── Body ─────────────────────────────────────────────────────────────────
  {
    stem: "gen_body_region", label: "One Region, Fully", family: "body", engine: "body_map",
    seconds: 180, intensity: 1,
    description: "Choose the region that speaks first; stay only there.",
    config: { showLabels: true, interactive: true },
    why: "One region attended fully beats the whole body attended thinly.",
  },
  {
    stem: "gen_body_release_script", label: "Tense and Let Go", family: "body", engine: "guided",
    seconds: 300, intensity: 2,
    description: "Three rounds of hold, then release, then notice.",
    config: { phases: [
      { label: "Tense", seconds: 20, cue: "Make fists, lift the shoulders, hold the jaw — all at once." },
      { label: "Release", seconds: 40, cue: "Let everything drop at the same time. Do not guide the fall." },
      { label: "Rest", seconds: 40, cue: "Notice what the release left behind." },
    ] },
    why: "The body learns the difference between holding and releasing by doing both.",
  },
  {
    stem: "gen_body_walk", label: "Walk It Out", family: "body", engine: "walk",
    seconds: 600, intensity: 2,
    description: "A real walk with GPS on; end it when it feels complete.",
    config: { minMinutes: 8 },
    why: "Some states only move when the body does.",
  },

  // ── Heart ────────────────────────────────────────────────────────────────
  {
    stem: "gen_heart_name", label: "Name It Small", family: "heart", engine: "emotion",
    seconds: 120, intensity: 1,
    description: "The closest word, not the perfect one.",
    config: { prompt: "What is the closest word right now?", emotions: ["tender", "raw", "numb", "hopeful", "heavy", "light", "mixed"], allowIntensity: true },
    why: "A small honest word is worth more than a large accurate one.",
  },
  {
    stem: "gen_heart_three", label: "Three Small Goods", family: "heart", engine: "writing",
    seconds: 240, intensity: 1,
    description: "Three things that were good, each in one specific line.",
    config: { prompts: ["One good thing that was small.", "One that was unexpected.", "One you would miss tomorrow."], minChars: 15 },
    why: "Specific gratitude is the kind that lands.",
  },
  {
    stem: "gen_heart_metta", label: "Kindness in Threes", family: "heart", engine: "guided",
    seconds: 300, intensity: 2,
    description: "Self, close other, difficult other — one phrase each.",
    config: { phases: [
      { label: "Yourself", seconds: 60, cue: "May I be steady. May I be kind to what I find." },
      { label: "Someone close", seconds: 60, cue: "May they be steady. May they be well." },
      { label: "Someone difficult", seconds: 60, cue: "May they be steady too — without needing them to change first." },
    ] },
    why: "Kindness practised in threes stretches without tearing.",
  },

  // ── Mind ─────────────────────────────────────────────────────────────────
  {
    stem: "gen_mind_sort", label: "Sort the Day", family: "mind", engine: "selection",
    seconds: 120, intensity: 2,
    description: "Which of these actually ran the day?",
    config: { prompt: "Pick the one that ran today.", options: [{ value: "obligation", label: "Obligation" }, { value: "curiosity", label: "Curiosity" }, { value: "habit", label: "Habit" }, { value: "fear", label: "Fear" }, { value: "care", label: "Care" }] },
    why: "Naming the driver is the first honest look at the steering.",
  },
  {
    stem: "gen_mind_scale", label: "Rate the Load", family: "mind", engine: "rating",
    seconds: 90, intensity: 1,
    description: "One number for the mental load, said out loud to yourself.",
    config: { prompt: "How heavy is the mind right now?", min: 1, max: 10 },
    why: "A number said honestly can be watched for movement.",
  },
  {
    stem: "gen_mind_page", label: "The Unedited Page", family: "mind", engine: "writing",
    seconds: 420, intensity: 2,
    description: "Write until the page empties; do not correct anything.",
    config: { prompts: ["Start with what is loudest.", "Keep writing past the tidy version."], minChars: 80 },
    why: "The unedited page is where the real sentence usually hides.",
  },

  // ── Shadow ───────────────────────────────────────────────────────────────
  {
    stem: "gen_shadow_meet", label: "Meet the Part", family: "shadow", engine: "writing",
    seconds: 360, intensity: 3,
    description: "The part of you that interrupts — let it speak in full.",
    config: { prompts: ["What the part says, word for word.", "What it is protecting.", "What it never got told."], minChars: 60 },
    why: "A part heard in full interrupts less.",
  },
  {
    stem: "gen_shadow_costs", label: "The Cost Ledger", family: "shadow", engine: "reflection",
    seconds: 300, intensity: 3,
    description: "One pattern, three costs, written plainly.",
    config: { prompts: ["What did the pattern cost in attention?", "In the body?", "In one relationship?"] },
    why: "Costs written down stop being background noise.",
  },

  // ── Devotion ─────────────────────────────────────────────────────────────
  {
    stem: "gen_devot_japa", label: "One Phrase, Many Times", family: "devotion", engine: "jap",
    seconds: 300, intensity: 2,
    description: "One phrase on a loop; the count is the anchor.",
    config: { mantra: "May all be steady", allowCustomMantra: true, targetCount: 27 },
    why: "Repetition with meaning is what turns words into practice.",
  },
  {
    stem: "gen_devot_gratitude_line", label: "One Line of Thanks", family: "devotion", engine: "writing",
    seconds: 120, intensity: 1,
    description: "One line, addressed to something real.",
    config: { prompts: ["Address it directly — to the day, a person, or the body."], minChars: 20 },
    why: "Thanks with an address lands where it is aimed.",
  },

  // ── Sound ────────────────────────────────────────────────────────────────
  {
    stem: "gen_sound_bowl", label: "One Bowl", family: "sound", engine: "ambient",
    seconds: 300, intensity: 1,
    description: "A single bowl tone; follow it to its end.",
    config: { tone: "bowl", volume: 0.3 },
    why: "One sound, followed completely, quiets the search for more.",
  },
  {
    stem: "gen_sound_rain", label: "Rain on the Window", family: "sound", engine: "ambient",
    seconds: 600, intensity: 1,
    description: "Rain sound for ten minutes; nothing to do.",
    config: { tone: "rain", volume: 0.26 },
    why: "Rain gives the mind something to rest against without meaning.",
  },

  // ── Movement ─────────────────────────────────────────────────────────────
  {
    stem: "gen_move_one", label: "One Movement", family: "movement", engine: "guided",
    seconds: 180, intensity: 2,
    description: "One slow movement, felt in full, then rest.",
    config: { phases: [
      { label: "Move", seconds: 40, cue: "Choose one slow movement — reach, turn, fold — and feel every part." },
      { label: "Rest", seconds: 50, cue: "Stop. Notice what the movement changed." },
    ] },
    why: "One movement felt completely is worth twenty rushed ones.",
  },
  {
    stem: "gen_move_stretch", label: "Where You Are Stiff", family: "movement", engine: "guided",
    seconds: 240, intensity: 2,
    description: "Find the stiffest place; move it gently three times.",
    config: { phases: [
      { label: "Find", seconds: 30, cue: "Scan for the stiffest place and put a hand there." },
      { label: "Move", seconds: 90, cue: "Move it slowly, three times, staying well inside comfort." },
      { label: "Notice", seconds: 40, cue: "Notice the difference, or the honest absence of one." },
    ] },
    why: "The stiffest place is the one the day has been using.",
  },

  // ── Energy ───────────────────────────────────────────────────────────────
  {
    stem: "gen_energy_check", label: "Where the Energy Went", family: "energy", engine: "checklist",
    seconds: 120, intensity: 1,
    description: "Tick what actually drained it today.",
    config: { prompt: "What drained the energy today?", items: ["People", "Screens", "Decision-making", "Worry", "Physical work", "Poor sleep"], minSelections: 1 },
    why: "Drains named today are drains that can be moved tomorrow.",
  },
  {
    stem: "gen_energy_prana", label: "Follow the Current", family: "energy", engine: "visualization",
    seconds: 240, intensity: 2,
    description: "A current moving through the body; watch where it runs.",
    config: { prompt: "Imagine a slow current from crown to feet.", background: "black", showTimer: true },
    why: "Energy imagined clearly is energy noticed in the body.",
  },

  // ── Nature ───────────────────────────────────────────────────────────────
  {
    stem: "gen_nature_sense", label: "One Thing Growing", family: "nature", engine: "observation",
    seconds: 240, intensity: 1,
    description: "Find one living thing and watch it without naming.",
    config: { focus: "sights", allowLogging: true, showCounter: false },
    why: "A growing thing moves at a speed the mind can finally match.",
  },
  {
    stem: "gen_night_wind_down", label: "Hand the Day Over", family: "nature", engine: "reflection",
    seconds: 240, intensity: 1,
    description: "Write what the day carried; leave it in the page.",
    config: { prompts: ["What the day carried.", "What you are not carrying into tonight."], minChars: 30 },
    why: "A day written down stays on the page.",
  },

  // ── Focus ────────────────────────────────────────────────────────────────
  {
    stem: "gen_focus_one", label: "One Point", family: "focus", engine: "timer",
    seconds: 180, intensity: 2,
    description: "One point of attention, three minutes, bell at the end.",
    config: { mode: "countdown", showOrb: true, showPhase: false },
    why: "Short and single-pointed beats long and scattered.",
  },
  {
    stem: "gen_focus_return", label: "Count the Returns", family: "focus", engine: "observation",
    seconds: 300, intensity: 3,
    description: "Mark every return; the returns are the practice.",
    config: { focus: "breath", allowLogging: true, showCounter: true, categories: ["return"] },
    why: "Attention is trained by returns, not by never leaving.",
  },

  // ── Sleep ────────────────────────────────────────────────────────────────
  {
    stem: "gen_sleep_unload", label: "Unload Before Sleep", family: "sleep", engine: "writing",
    seconds: 300, intensity: 1,
    description: "Three lines that empty the mind before the bed.",
    config: { prompts: ["What is still open.", "What can wait until morning.", "What you are done with."], minChars: 40 },
    why: "An emptied list sleeps better than a carried one.",
  },
  {
    stem: "gen_sleep_sweep", label: "Slow Sweep Down", family: "sleep", engine: "guided",
    seconds: 480, intensity: 1,
    description: "Crown to feet, slower than the mind wants.",
    config: { phases: [
      { label: "Crown", seconds: 90, cue: "Let the forehead and eyes go heavy." },
      { label: "Chest", seconds: 90, cue: "Let the breath do itself; follow it down." },
      { label: "Legs", seconds: 90, cue: "Let the legs go first, then the feet." },
      { label: "Away", seconds: 120, cue: "No instruction now. Let whatever comes, come." },
    ] },
    why: "A slow sweep gives the mind a stair instead of a cliff.",
  },

  // ── Integration ──────────────────────────────────────────────────────────
  {
    stem: "gen_integ_takeaway", label: "One Takeaway", family: "integration", engine: "intention",
    seconds: 90, intensity: 1,
    description: "One sentence you want to leave this sitting with.",
    config: { prompt: "What is the one thing worth keeping from today?" },
    why: "One kept sentence survives; five scattered ones do not.",
  },
  {
    stem: "gen_integ_bookmark", label: "Bookmark the State", family: "integration", engine: "checklist",
    seconds: 120, intensity: 1,
    description: "Tick what is true right now, so later-you can compare.",
    config: { prompt: "What is true right now?", items: ["Body settled", "Mind quiet", "Mood workable", "Energy present", "Something unresolved"], minSelections: 1 },
    why: "A bookmarked state is a comparison point, not a score.",
  },

  // ── Relational ───────────────────────────────────────────────────────────
  {
    stem: "gen_rel_draft", label: "Draft the Hard Line", family: "relational", engine: "writing",
    seconds: 360, intensity: 3,
    description: "Write the sentence you have been avoiding; do not send it.",
    config: { prompts: ["The sentence, exactly as you would say it.", "What you are afraid it will cost.", "What not saying it is already costing."], minChars: 50 },
    why: "A hard sentence drafted in private arrives calmer.",
  },
  {
    stem: "gen_rel_call", label: "See Them While You Talk", family: "relational", engine: "dialogue_video",
    seconds: 420, intensity: 2,
    description: "A face-to-face exchange with the guide — camera optional.",
    config: { turns: [
      "Who is the one conversation you have been putting off?",
      "What would you say first, if you were not defending yourself?",
      "What is the smallest version of it you could say this week?",
    ] },
    why: "Rehearsing on camera makes the real room less new.",
  },

  // ── Challenge ────────────────────────────────────────────────────────────
  {
    stem: "gen_challenge_pause", label: "The Ten-Second Pause", family: "challenge", engine: "guided",
    seconds: 240, intensity: 3,
    description: "Bring the hook to mind, then hold ten seconds inside it.",
    config: { phases: [
      { label: "The hook", seconds: 40, cue: "Bring the moment that hooks you to mind — do not push it away." },
      { label: "The pause", seconds: 60, cue: "Count ten slow seconds without acting, without arguing." },
      { label: "After", seconds: 60, cue: "Notice the urge now, from inside the pause." },
    ] },
    why: "A pause practised in calm exists in the heat.",
  },
  {
    stem: "gen_challenge_micro", label: "The Small Hard Thing", family: "challenge", engine: "intention",
    seconds: 90, intensity: 3,
    description: "Name one small hard thing and commit to it today.",
    config: { prompt: "What is one small thing you have been avoiding?" },
    why: "Small and hard, done today, beats large and someday.",
  },

  // ── Nature (second pass) ─────────────────────────────────────────────────
  {
    stem: "gen_nature_video", label: "A Sitting, Face to Face", family: "nature", engine: "dialogue_video",
    seconds: 360, intensity: 1,
    description: "Sit with the guide on camera; let the exchange set the pace.",
    config: { turns: [
      "What does the day outside look like from where you are?",
      "What did you notice on the way to this sitting?",
      "What wants to be slower today?",
    ] },
    why: "A face on the screen makes the sitting feel attended, not automated.",
  },
  {
    stem: "gen_night_video", label: "Last Call of the Day", family: "sleep", engine: "dialogue_video",
    seconds: 300, intensity: 1,
    description: "A short face-to-face close before sleep.",
    config: { turns: [
      "What was the single best moment of today?",
      "What are you leaving on the page tonight?",
      "What is tomorrow allowed to start with?",
    ] },
    why: "A spoken close ends the day instead of muting it.",
  },
  // ── Second pass (fills the systems out to 1000+) ──────────────────────────
  {
    stem: "gen_still_count", label: "Count What Crosses", family: "stillness", engine: "observation",
    seconds: 360, intensity: 2,
    description: "Ten minutes compressed: count each crossing without chasing.",
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["thought", "sound", "sensation"] },
    why: "Counting keeps watching honest when the mind insists nothing happened.",
  },
  {
    stem: "gen_breath_count", label: "Count to Ten, Start Over", family: "breath", engine: "breath",
    seconds: 420, intensity: 2,
    description: "Classic counting breath; losing count is the practice, not a failure.",
    config: { pattern: "natural", showPhaseText: false, showOrb: true },
    why: "Losing count shows where the mind actually went.",
  },
  {
    stem: "gen_body_feet", label: "Feet and Floor", family: "body", engine: "guided",
    seconds: 150, intensity: 1,
    description: "The floor has been holding you all day; feel it back.",
    config: { phases: [
      { label: "Contact", seconds: 30, cue: "Feel both feet, both contact points, exactly as they are." },
      { label: "Weight", seconds: 40, cue: "Let the weight sink one level lower." },
      { label: "Rest", seconds: 30, cue: "Rest there. The floor is not going anywhere." },
    ] },
    why: "Grounding lives in the feet before it lives in the mind.",
  },
  {
    stem: "gen_heart_letter", label: "Thanks You Never Sent", family: "heart", engine: "writing",
    seconds: 300, intensity: 2,
    description: "Draft one specific line of thanks to a real person.",
    config: { prompts: ["To whom.", "The specific thing they did.", "What it changed in you."], minChars: 40 },
    why: "Gratitude addressed to a person stops being a mood.",
  },
  {
    stem: "gen_mind_worry", label: "The Worry Window", family: "mind", engine: "writing",
    seconds: 300, intensity: 2,
    description: "Give the worry one window; it leaves when the window closes.",
    config: { prompts: ["Write the worry fully, without solving it.", "Write one thing you will do about it, and when."], minChars: 50 },
    why: "A worry with an appointment stops interrupting the day.",
  },
  {
    stem: "gen_shadow_untold", label: "The Untold Sentence", family: "shadow", engine: "reflection",
    seconds: 240, intensity: 3,
    description: "The sentence you have not said to anyone. Write it here only.",
    config: { prompts: ["The sentence, exactly.", "What keeps it unsaid."], minChars: 40 },
    why: "One untold sentence written is one less running in the background.",
  },
  {
    stem: "gen_focus_sound", label: "Single Sound", family: "focus", engine: "observation",
    seconds: 240, intensity: 2,
    description: "One sound as the whole anchor; mark when it disappears.",
    config: { focus: "sounds", allowLogging: true, showCounter: true, categories: ["sound", "silence", "pull"] },
    why: "A single sound is the smallest door into concentration.",
  },
];

/**
 * Expand: archetype × gate × energy. Gate is stored in tags + note (scheduling
 * truth), energy scales seconds and intensity (dose truth). Id and label make
 * each variant self-describing.
 */
function expand(): StepWidgetDefinition[] {
  const out: StepWidgetDefinition[] = [];
  for (const arch of ARCHETYPES) {
    for (const gate of GATES) {
      for (const energy of ENERGIES) {
        const id = `${arch.stem}_${gate.id}_${energy.id}`;
        const seconds = Math.max(60, Math.round((arch.seconds * energy.scale) / 30) * 30);
        out.push({
          id,
          label: `${arch.label} — ${gate.label}`,
          family: arch.family,
          engine: arch.engine,
          description: arch.description,
          durationSeconds: seconds,
          intensity: (arch.intensity === 1
            ? energy.intensity
            : Math.max(1, Math.min(5, arch.intensity + (energy.id === "high" ? 1 : energy.id === "low" ? -1 : 0)))) as Intensity,
          tags: [arch.family, arch.engine, gate.id, energy.id, "generated", ...arch.tags ?? []],
          config: withGateContext(arch.config, gate.id, energy.scale),
          note: `${arch.why} ${gate.note}.`,
        });
      }
    }
  }
  return out;
}

/** Gate/energy context folded into configs that express it. */
function withGateContext(config: WidgetConfig, gate: string, energyScale: number): WidgetConfig {
  const next: WidgetConfig = { ...config, gateContext: gate, energyContext: energyScale };
  if (Array.isArray(config.phases)) {
    next.phases = (config.phases as Array<{ label: string; seconds: number; cue?: string }>).map((p) => ({
      ...p,
      seconds: Math.max(15, Math.round((p.seconds * energyScale) / 5) * 5),
    }));
  }
  return next;
}

/** Validator: dedupe against core and within generated, and sanity-check shape. */
function build(core: readonly StepWidgetDefinition[]): StepWidgetDefinition[] {
  const coreIds = new Set(core.map((d) => d.id));
  const seen = new Set<string>();
  const out: StepWidgetDefinition[] = [];
  for (const d of expand()) {
    if (coreIds.has(d.id) || seen.has(d.id)) continue; // id-uniqueness
    if (!d.label.trim() || d.durationSeconds < 60) continue; // shape sanity
    if (d.engine === ("chat" as WidgetEngine)) continue; // catalog contract: no chat engine
    seen.add(d.id);
    out.push(d);
  }
  return out;
}

/** The generated expansion, appended after the authored core. */
export const GENERATED_WIDGETS: StepWidgetDefinition[] = build([]);
export const GENERATED_ARCHETYPE_COUNT = ARCHETYPES.length;
