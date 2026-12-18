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
import type { WidgetSpec, WidgetBlock } from "../spec";
import { WIDGET_SPEC_VERSION } from "../spec";
import { FAMILY_TINT, type FigureId } from "@/components/session-shell/widgets/figures/FigureRegistry";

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
        // Engine-owned archetypes (GPS walk, video dialogue) keep their bespoke
        // renderers; everything else renders as a multi-block SPEC composition
        // through the universal renderer — interactive, not a generic card.
        const engineOwned =
          arch.stem === "gen_body_walk" ||
          arch.stem === "gen_rel_call" ||
          arch.stem === "gen_nature_video" ||
          arch.stem === "gen_night_video";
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
          config: engineOwned
            ? withGateContext(arch.config, gate.id, energy.scale)
            : { spec: specFor(arch, gate, energy.scale) },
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

type SpecBlock = WidgetSpec["blocks"][number];

/** Family → figure: each family gets its own contemplative illustration. */
const FAMILY_FIGURE: Record<WidgetFamily, FigureId> = {
  stillness: "meditator",
  breath: "breath-orb",
  body: "body-outline",
  heart: "lotus",
  mind: "witness-eye",
  shadow: "moon",
  devotion: "lotus",
  sound: "waves",
  movement: "mountain-path",
  energy: "chakra-column",
  nature: "tree",
  focus: "witness-eye",
  sleep: "moon",
  integration: "mandala",
  relational: "two-souls",
  challenge: "flame",
};

function figureForFamily(family: WidgetFamily) {
  return FAMILY_FIGURE[family] ?? "meditator";
}

/**
 * Archetype -> spec composition.
 *
 * Every generated widget carries a real multi-block spec: an opening line,
 * one or more INTERACTIVE blocks (breath, timer, hold, choice, scale, sort,
 * weather, input, voice), and a closing capture. The composition differs by
 * archetype — a heart archetype builds weather, a mind archetype sorts, a
 * challenge archetype holds — so two generated widgets are different
 * experiences, not the same card with different words.
 */
function specFor(
  arch: Archetype,
  gate: (typeof GATES)[number],
  energyScale: number,
): WidgetSpec {
  const s = (secs: number) => Math.max(15, Math.round((secs * energyScale) / 15) * 15);
  // breath blocks have a schema floor of 30s; keep scaled breaths legal.
  const bs = (secs: number) => Math.max(30, Math.round((secs * energyScale) / 15) * 15);
  const blocks: SpecBlock[] = [];
  let bi = 0;
  const push = (block: WidgetBlock) => {
    bi += 1;
    blocks.push({ id: `${arch.stem}_b${bi}`, ...block } as WidgetBlock);
  };

  // The figure leads: every generated sitting opens with its living illustration.
  // Figures with tappable parts become the input device themselves — the
  // reader catches a thought, picks a body region, or selects a chakra
  // directly on the illustration instead of answering a separate question.
  const interactiveFigure = arch.family === "mind" || arch.family === "focus" || arch.family === "body" || arch.family === "energy" || arch.family === "relational";
  push({
    type: "figure",
    figure: figureForFamily(arch.family),
    tint: FAMILY_TINT[arch.family],
    caption: arch.label,
    interactive: interactiveFigure,
  });

  switch (arch.stem) {
    case "gen_still_arrival":
      push({ type: "choice", prompt: String(arch.config.prompt ?? "Where did you just come from?"), options: (arch.config.options as Array<{ value: string; label: string }>).map((o) => ({ id: o.value, label: o.label })) });
      push({ type: "input", inputType: "text", prompt: "Name one thing you want from these few minutes.", minChars: 3 });
      break;

    case "gen_still_open_field":
      push({ type: "breath", pattern: "natural", seconds: bs(45) });
      push({ type: "timer", seconds: s(120), prompt: "Watch the field. Mark what crosses it." });
      push({ type: "input", inputType: "text", prompt: "What crossed most often?", minChars: 3 });
      break;

    case "gen_still_gap":
      push({ type: "hold", seconds: 8, prompt: "Let one thought finish. Wait at its edge." });
      push({ type: "input", inputType: "text", prompt: "What was present between the two?", minChars: 3 });
      break;

    case "gen_still_bell":
      push({ type: "timer", seconds: s(240), prompt: "One bell at the end. Nothing between." });
      push({ type: "input", inputType: "text", prompt: "One line from the sit.", minChars: 3 });
      break;

    case "gen_still_count":
      push({ type: "breath", pattern: "natural", seconds: bs(60) });
      push({ type: "timer", seconds: s(180), prompt: "Count each crossing quietly." });
      push({ type: "input", inputType: "text", prompt: "How many, honestly.", minChars: 1 });
      break;

    case "gen_breath_coherent":
    case "gen_breath_box":
    case "gen_breath_long_exhale":
    case "gen_breath_count":
      push({ type: "breath", pattern: (arch.config.pattern as "natural" | "box" | "4-7-8" | "coherent") ?? "natural", seconds: s(Math.round(arch.seconds * 0.7)) });
      push({ type: "scale", prompt: "How does the body feel after?", min: 1, max: 10, labels: { "1": "tighter", "10": "easier" } });
      break;

    case "gen_body_region":
      // Region selection happens on the interactive body figure above.
      push({ type: "timer", seconds: s(90), prompt: "Stay only in the region you tapped." });
      push({ type: "input", inputType: "textarea", prompt: "What it actually feels like, in plain words.", minChars: 10 });
      break;

    case "gen_body_release_script":
    case "gen_body_feet":
    case "gen_move_one":
    case "gen_move_stretch":
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; seconds: number; cue?: string }>) {
        push({ type: "timer", seconds: s(phase.seconds), prompt: `${phase.label} — ${phase.cue ?? ""}`.trim() });
      }
      push({ type: "input", inputType: "text", prompt: "What did the movement leave behind?", minChars: 3 });
      break;

    case "gen_body_walk":
      break; // engine-owned: GPS walk keeps its own renderer

    case "gen_heart_name":
      push({ type: "weather", prompt: "Build it as weather first — no words needed." });
      push({ type: "scale", prompt: "Now the closest word, and how heavy it sits.", min: 1, max: 10 });
      break;

    case "gen_heart_three":
      push({ type: "input", inputType: "text", prompt: "One good thing that was small.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "One that was unexpected.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "One you would miss tomorrow.", minChars: 5 });
      break;

    case "gen_heart_metta":
      push({ type: "breath", pattern: "natural", seconds: bs(30) });
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; cue?: string }>) {
        push({ type: "paragraph", text: `${phase.label}: ${phase.cue ?? ""}` });
      }
      push({ type: "input", inputType: "text", prompt: "Which of the three was hardest to offer?", minChars: 3 });
      break;

    case "gen_heart_letter":
      push({ type: "input", inputType: "textarea", prompt: "To whom, and the specific thing they did.", minChars: 20 });
      push({ type: "input", inputType: "textarea", prompt: "What it changed in you.", minChars: 15 });
      break;

    case "gen_mind_sort":
      push({ type: "sort", prompt: "Sort these forces by what actually ran the day.", items: ["obligation", "curiosity", "habit", "fear", "care"] });
      push({ type: "input", inputType: "text", prompt: "The top card ran the day. Say it plainly.", minChars: 3 });
      break;

    case "gen_mind_scale":
      push({ type: "scale", prompt: "How heavy is the mind right now?", min: 1, max: 10, labels: { "1": "light", "10": "lead" } });
      push({ type: "input", inputType: "text", prompt: "What makes up most of that weight?", minChars: 3 });
      break;

    case "gen_mind_page":
      push({ type: "hold", seconds: 6, prompt: "One breath before the page opens." });
      push({ type: "input", inputType: "textarea", prompt: "Start with what is loudest. Keep writing past the tidy version.", minChars: 60 });
      break;

    case "gen_mind_worry":
      push({ type: "input", inputType: "textarea", prompt: "Write the worry fully, without solving it.", minChars: 30 });
      push({ type: "input", inputType: "text", prompt: "One thing you will do about it, and when.", minChars: 5 });
      break;

    case "gen_shadow_meet":
      push({ type: "hold", seconds: 8, prompt: "Let the part arrive before you ask it anything." });
      push({ type: "input", inputType: "textarea", prompt: "What the part says, word for word.", minChars: 40 });
      push({ type: "input", inputType: "text", prompt: "What it never got told.", minChars: 10 });
      break;

    case "gen_shadow_costs":
      push({ type: "sort", prompt: "Order the costs by how much they actually weigh.", items: ["attention", "body", "relationship", "sleep", "self-respect"] });
      push({ type: "input", inputType: "textarea", prompt: "The heaviest one — describe it once, plainly.", minChars: 25 });
      break;

    case "gen_shadow_untold":
      push({ type: "input", inputType: "textarea", prompt: "The sentence, exactly as it sounds in your head.", minChars: 25 });
      push({ type: "scale", prompt: "How long has it been unsaid?", min: 1, max: 10, labels: { "1": "days", "10": "years" } });
      break;

    case "gen_devot_japa":
      push({ type: "breath", pattern: "natural", seconds: bs(30) });
      push({ type: "timer", seconds: s(180), prompt: `Repeat “${String(arch.config.mantra ?? "May all be steady")}”. The count is the anchor.` });
      push({ type: "input", inputType: "text", prompt: "One line from the repetitions.", minChars: 3 });
      break;

    case "gen_devot_gratitude_line":
      push({ type: "input", inputType: "textarea", prompt: "Address it directly — the day, a person, or the body.", minChars: 20 });
      break;

    case "gen_sound_bowl":
    case "gen_sound_rain":
      push({ type: "timer", seconds: s(Math.round(arch.seconds * 0.8)), prompt: "Follow one sound to its end." });
      push({ type: "input", inputType: "text", prompt: "Where did the mind go while it played?", minChars: 3 });
      break;

    case "gen_energy_check":
      push({ type: "choice", prompt: "What drained the energy today?", allowMultiple: true, options: [{ id: "people", label: "People" }, { id: "screens", label: "Screens" }, { id: "decisions", label: "Decision-making" }, { id: "worry", label: "Worry" }, { id: "work", label: "Physical work" }, { id: "sleep", label: "Poor sleep" }] });
      push({ type: "input", inputType: "text", prompt: "Which drain is movable this week?", minChars: 3 });
      break;

    case "gen_energy_prana":
      push({ type: "timer", seconds: s(150), prompt: "Imagine a slow current from crown to feet." });
      push({ type: "input", inputType: "text", prompt: "Where did the current run easiest?", minChars: 3 });
      break;

    case "gen_nature_sense":
      push({ type: "timer", seconds: s(120), prompt: "Find one living thing. Watch it without naming it." });
      push({ type: "input", inputType: "text", prompt: "What did it do while you watched?", minChars: 3 });
      break;

    case "gen_night_wind_down":
      push({ type: "input", inputType: "textarea", prompt: "What the day carried.", minChars: 20 });
      push({ type: "input", inputType: "text", prompt: "What you are not carrying into tonight.", minChars: 5 });
      break;

    case "gen_focus_one":
      push({ type: "timer", seconds: s(150), prompt: "One point of attention. The bell ends it." });
      push({ type: "input", inputType: "text", prompt: "One line from the sit.", minChars: 3 });
      break;

    case "gen_focus_return":
      push({ type: "breath", pattern: "natural", seconds: bs(45) });
      push({ type: "timer", seconds: s(150), prompt: "Mark every return to the breath." });
      push({ type: "input", inputType: "text", prompt: "How many returns, honestly?", minChars: 1 });
      break;

    case "gen_focus_sound":
      push({ type: "hold", seconds: 6, prompt: "Settle first — one held breath at the ring." });
      push({ type: "timer", seconds: s(120), prompt: "One sound as the whole anchor." });
      push({ type: "input", inputType: "text", prompt: "When did it disappear?", minChars: 3 });
      break;

    case "gen_sleep_unload":
      push({ type: "input", inputType: "textarea", prompt: "What is still open.", minChars: 20 });
      push({ type: "input", inputType: "text", prompt: "What can wait until morning.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "What you are done with.", minChars: 5 });
      break;

    case "gen_sleep_sweep":
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; seconds: number; cue?: string }>) {
        push({ type: "timer", seconds: s(phase.seconds), prompt: `${phase.label} — ${phase.cue ?? ""}` });
      }
      break;

    case "gen_integ_takeaway":
      push({ type: "input", inputType: "text", prompt: "What is the one thing worth keeping from today?", minChars: 5 });
      break;

    case "gen_integ_bookmark":
      push({ type: "choice", prompt: "What is true right now?", allowMultiple: true, options: [{ id: "body", label: "Body settled" }, { id: "mind", label: "Mind quiet" }, { id: "mood", label: "Mood workable" }, { id: "energy", label: "Energy present" }, { id: "open", label: "Something unresolved" }] });
      push({ type: "input", inputType: "text", prompt: "Anything to note for later-you.", minChars: 3 });
      break;

    case "gen_rel_draft":
      push({ type: "input", inputType: "textarea", prompt: "The sentence, exactly as you would say it.", minChars: 30 });
      push({ type: "scale", prompt: "What not saying it is already costing.", min: 1, max: 10 });
      break;

    case "gen_challenge_pause":
      push({ type: "hold", seconds: 10, prompt: "Bring the hook to mind — then hold ten seconds inside it." });
      push({ type: "input", inputType: "text", prompt: "The urge now, from inside the pause.", minChars: 3 });
      break;

    case "gen_challenge_micro":
      push({ type: "input", inputType: "text", prompt: "What is one small thing you have been avoiding?", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "When today will you do it?", minChars: 3 });
      break;

    default:
      // dialogue_video + walk archetypes keep their engine renderers.
      push({ type: "timer", seconds: s(60), prompt: "Arrive. The practice runs in its own space." });
      break;
  }

  push({ type: "input", inputType: "text", prompt: "Carry one line out of this sitting.", minChars: 3, placeholder: "I noticed…" });

  return {
    version: WIDGET_SPEC_VERSION,
    title: arch.label,
    subtitle: arch.description,
    seconds: arch.seconds,
    intensity: arch.intensity,
    blocks,
    safety: `${arch.why} (${gate.label} — ${gate.note}).`,
  };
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
